#!/usr/bin/env node
/**
 * Vision AI Live — mini proxy para las APIs de NVIDIA (build.nvidia.com)
 *
 * Necesario porque la API de NVIDIA no permite llamadas directas desde el
 * navegador (CORS). Sirve la app estática y reenvía las peticiones a NVIDIA
 * añadiendo la API key.
 *
 * Uso:
 *   NVIDIA_API_KEY=nvapi-...  node server.mjs        (key por variable de entorno)
 *   node server.mjs                                   (key pegada en la interfaz)
 *
 * Luego abre  http://localhost:8787
 *
 * Requiere Node 18+ (fetch nativo). Sin dependencias.
 */
"use strict";

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = process.env.PORT || 8787;
const ROOT = path.dirname(fileURLToPath(import.meta.url));

const GDINO_URL = "https://ai.api.nvidia.com/v1/cv/nvidia/nv-grounding-dino";
const VLM_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
// Se prueba en orden hasta que uno responda (el catálogo de NVIDIA cambia).
const VLM_MODELS = [
  "nvidia/cosmos-reason2-8b",
  "nvidia/cosmos-reason1-7b",
  "nvidia/nemotron-nano-12b-v2-vl",
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".md": "text/plain; charset=utf-8",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "content-type, x-nvidia-key",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    ...headers,
  });
  res.end(body);
}
function sendJson(res, status, obj) {
  send(res, status, JSON.stringify(obj), { "Content-Type": "application/json" });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > 15 * 1024 * 1024) { reject(new Error("body demasiado grande")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function apiKey(req) {
  return req.headers["x-nvidia-key"] || process.env.NVIDIA_API_KEY || "";
}

async function nvidiaFetch(url, key, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: res.status, data };
}

async function handleGdino(req, res) {
  const key = apiKey(req);
  if (!key) return sendJson(res, 401, { error: "Falta la API key de NVIDIA (pégala en la interfaz o usa NVIDIA_API_KEY)." });
  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch { return sendJson(res, 400, { error: "JSON inválido" }); }
  const { imageB64, prompt, threshold } = body;
  if (!imageB64 || !prompt) return sendJson(res, 400, { error: "Faltan imageB64 o prompt" });

  const payload = {
    model: "Grounding-Dino",
    messages: [{
      role: "user",
      content: [
        { type: "text", text: prompt },
        { type: "media_url", media_url: { url: `data:image/jpeg;base64,${imageB64}` } },
      ],
    }],
    threshold: typeof threshold === "number" ? threshold : 0.3,
  };
  try {
    const { status, data } = await nvidiaFetch(GDINO_URL, key, payload);
    sendJson(res, status, data);
  } catch (err) {
    sendJson(res, 502, { error: "Error contactando con NVIDIA: " + err.message });
  }
}

async function handleVlm(req, res) {
  const key = apiKey(req);
  if (!key) return sendJson(res, 401, { error: "Falta la API key de NVIDIA (pégala en la interfaz o usa NVIDIA_API_KEY)." });
  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch { return sendJson(res, 400, { error: "JSON inválido" }); }
  const { imageB64, prompt, model } = body;
  if (!imageB64 || !prompt) return sendJson(res, 400, { error: "Faltan imageB64 o prompt" });

  const models = model ? [model, ...VLM_MODELS.filter((m) => m !== model)] : VLM_MODELS;
  let last = { status: 500, data: { error: "sin respuesta" } };
  for (const m of models) {
    const payload = {
      model: m,
      max_tokens: 512,
      messages: [{
        role: "user",
        content: [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageB64}` } },
        ],
      }],
    };
    try {
      last = await nvidiaFetch(VLM_URL, key, payload);
      // 404 = modelo no disponible en el catálogo → probar el siguiente
      if (last.status !== 404) { last.data.__model = m; return sendJson(res, last.status, last.data); }
    } catch (err) {
      last = { status: 502, data: { error: "Error contactando con NVIDIA: " + err.message } };
    }
  }
  sendJson(res, last.status, last.data);
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (urlPath === "/") urlPath = "/index.html";
  const filePath = path.join(ROOT, path.normalize(urlPath));
  if (!filePath.startsWith(ROOT)) return send(res, 403, "forbidden");
  fs.readFile(filePath, (err, data) => {
    if (err) return send(res, 404, "not found");
    send(res, 200, data, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
  });
}

http.createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") return send(res, 204, "");
    if (req.url === "/api/health") {
      return sendJson(res, 200, { ok: true, hasEnvKey: !!process.env.NVIDIA_API_KEY });
    }
    if (req.method === "POST" && req.url === "/api/gdino") return await handleGdino(req, res);
    if (req.method === "POST" && req.url === "/api/vlm") return await handleVlm(req, res);
    if (req.method === "GET") return serveStatic(req, res);
    send(res, 405, "method not allowed");
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
}).listen(PORT, () => {
  console.log(`\n👁️  Vision AI Live`);
  console.log(`   Abre  →  http://localhost:${PORT}`);
  console.log(`   Key NVIDIA: ${process.env.NVIDIA_API_KEY ? "desde entorno ✓" : "pégala en la interfaz (o exporta NVIDIA_API_KEY)"}\n`);
});
