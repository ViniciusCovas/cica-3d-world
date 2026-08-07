# 👁️ Visión IA en Tiempo Real — Personas, Objetos, Posturas y Mood

Aplicación web autocontenida (un solo archivo HTML) con **detección en tiempo real
en el navegador** (~15-30 FPS, sin coste por frame) y un **análisis profundo
opcional con la API de Claude**.

## Dos motores

| Motor | Qué hace | Dónde corre | Coste |
|---|---|---|---|
| **Tiempo real** (MediaPipe) | Personas con esqueleto, postura (de pie/sentada, brazos cruzados/levantados, inclinación), estado de ánimo por expresión facial, y ~80 tipos de objetos con cajas en vivo | 100% local, en tu navegador (GPU) | Gratis |
| **Análisis profundo** (Claude) | Descripción rica del contexto: qué está pasando, interacciones, actividades | API de Anthropic | Tokens por frame |

## Cómo usarla

1. Abre `vision/index.html` en Chrome/Edge/Firefox (doble clic o `npx serve vision`).
   Hace falta internet la primera vez para descargar los modelos de MediaPipe (CDN).
2. Pulsa **▶ Iniciar tiempo real** y acepta el permiso de cámara. Verás cajas,
   esqueleto, postura y mood actualizándose en vivo, sin API key.
3. (Opcional) Pega tu API key de Anthropic y pulsa **🧠 Análisis profundo** —
   o actívalo automático cada 15/30/60 s — para que Claude describa la escena.

## Qué detecta en tiempo real

- 🧍 **Personas** (hasta 4) con caja y esqueleto de 33 puntos
- 🧘 **Postura**: de pie / sentada, inclinación, brazos cruzados / levantados / una mano alzada
- 🙂 **Mood** por expresión facial (blendshapes): sonriendo, riendo, sorprendida,
  enfadada, ceño fruncido, seria, ojos cerrados/cansancio, neutral…
- 📦 **Objetos**: 80 clases COCO (móvil, portátil, taza, botella, silla, libro, mascotas…)
  traducidas al español

## Límites y uso responsable

- La detección en tiempo real es **100% local** — ningún frame sale de tu equipo.
  Solo el «Análisis profundo» envía un frame a la API de Anthropic.
- No hay reconocimiento facial: nada identifica **quién** es una persona.
- El mood es una estimación por expresión visible, no una lectura real de emociones.
- Usa la herramienta solo con consentimiento de las personas grabadas y nunca
  para vigilancia encubierta (política de uso de Anthropic).
