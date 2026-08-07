# 👁️ Vision AI Live

**Análisis de personas y actividad en tiempo real** — motor local (MediaPipe, 30 FPS,
gratis), **objetos de precisión con NVIDIA Grounding DINO**, y análisis contextual
profundo con **Claude** o **NVIDIA Cosmos Reason**.

## ✨ Qué hace

### En tiempo real (local, ~15-30 FPS, gratis, sin API key)
- 🧍 **Detección y seguimiento de personas** (hasta 4) con ID estable, caja y esqueleto de 33 puntos
- 🧘 **Postura**: de pie / sentada, inclinación, brazos cruzados / levantados / una mano alzada
- 🙂 **Estado de ánimo** por expresión facial (blendshapes)
- 🏃 **Actividad inferida**: hablando, usando el móvil, bebiendo, leyendo, frente al ordenador, mano en la cara, saludando, en movimiento…
- 📏 Distancia aproximada, orientación y nivel de movimiento por persona
- 📦 Objetos (80 clases COCO) con filtro anti-falsos-positivos

### ⚡ NVIDIA Vision (opcional, créditos gratis en build.nvidia.com)
- 🎯 **Grounding DINO** como detector de objetos de precisión: **vocabulario abierto** —
  escribe en texto qué quieres detectar («cell phone . cup . guitar . red box») y
  devuelve cajas solo de eso. Elimina el límite de 80 clases y los falsos positivos.
- 🧠 **Cosmos Reason** como motor alternativo de análisis profundo, especializado en
  razonamiento del mundo físico sobre imágenes.

### Registro completo de sesión
- 🕒 Línea de tiempo de eventos con antirrebote (entradas/salidas, cambios de ánimo/postura/actividad, objetos)
- 📊 Estadísticas en vivo: % de tiempo por mood, postura y actividad
- 💾 Exportación a JSON o CSV con un clic

### Análisis profundo (opcional)
- 🧠 Envía un frame + el contexto del detector local a **Claude** (API de Anthropic) o
  **Cosmos Reason** (NVIDIA), que describen qué está pasando y corrigen al detector local.

## 🚀 Uso

### Modo simple (sin NVIDIA)
Abre `index.html` en Chrome/Edge/Firefox. Todo lo local y el motor Claude funcionan.

### Modo completo (con NVIDIA)
Las APIs de NVIDIA no aceptan llamadas directas desde el navegador (CORS), así que
se incluye un mini-proxy sin dependencias (Node 18+):

```bash
cd vision
node server.mjs                      # o: NVIDIA_API_KEY=nvapi-... node server.mjs
# abre http://localhost:8787
```

1. Consigue tu API key gratis en [build.nvidia.com](https://build.nvidia.com)
   (regístrate → te dan ~1.000 créditos de peticiones; empieza con `nvapi-`).
2. Pégala en la tarjeta «NVIDIA Vision» (o expórtala como `NVIDIA_API_KEY`).
3. Cambia «Detector de objetos» a **NVIDIA Grounding DINO** y edita las frases de
   lo que quieras detectar.
4. En «Análisis profundo», elige motor **Claude** o **Cosmos Reason (NVIDIA)**.

Si NVIDIA falla 3 veces seguidas (sin créditos, sin red…), la app vuelve sola al
detector local.

## 🏗️ Arquitectura

```
Cámara ──▶ MediaPipe (local, GPU, 30 FPS)
             ├─ Pose Landmarker ──▶ postura, movimiento, esqueleto
             ├─ Face Landmarker ──▶ mood (blendshapes), habla
             └─ Object Detector ──▶ objetos (fallback local)
                        │
Cámara ──▶ server.mjs ──▶ NVIDIA Grounding DINO (cada 2-5 s) ──▶ objetos de precisión
                        │
                        ▼
             Tracker de personas (IDs estables)
             + inferencia de actividad (pose × objetos × habla)
                        │
                        ├──▶ Overlay en vivo + paneles
                        ├──▶ Registro de eventos + estadísticas + export JSON/CSV
                        └──▶ Análisis profundo: Claude API ó NVIDIA Cosmos Reason
```

| Capa | Motor | Frecuencia | Coste |
|---|---|---|---|
| Pose + mood + esqueleto | MediaPipe (local) | 30 FPS | Gratis |
| Objetos precisos | NVIDIA Grounding DINO | cada 2-5 s | Créditos gratis |
| Contexto («qué pasa») | Claude ó Cosmos Reason | manual / 15-60 s | Tokens / créditos |

## 🔒 Privacidad y uso responsable

- La detección local corre 100% en tu equipo; los frames solo salen hacia NVIDIA o
  Anthropic si activas esas funciones.
- **No hay reconocimiento facial**: nada identifica quién es una persona.
- El mood es una estimación por expresión visible, no una lectura real de emociones.
- Úsalo solo con **consentimiento** de las personas grabadas y nunca para vigilancia encubierta.

## 🗺️ Ideas de evolución

- Alertas configurables («avísame si alguien se cae»)
- Historial persistente entre sesiones (IndexedDB) y gráficas temporales
- Detección de caídas y ergonomía en el trabajo
- Resumen automático de la sesión generado por Claude a partir del CSV de eventos
