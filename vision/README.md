# 👁️ Vision AI Live

**Análisis de personas y actividad en tiempo real, 100% en el navegador** — con un
motor local (MediaPipe, gratis, sin servidor) y análisis contextual profundo
opcional con la **API de Claude**.

Un solo archivo (`index.html`). Sin instalación, sin backend, sin base de datos.

## ✨ Qué hace

### En tiempo real (local, ~15-30 FPS, gratis)
- 🧍 **Detección y seguimiento de personas** (hasta 4) con ID estable, caja y esqueleto de 33 puntos
- 🧘 **Postura**: de pie / sentada, inclinación, brazos cruzados / levantados / una mano alzada
- 🙂 **Estado de ánimo** por expresión facial (blendshapes): sonriendo, riendo, sorprendida, enfadada, concentrada, seria, ojos cerrados…
- 🏃 **Actividad inferida**: hablando (por movimiento de boca), usando el móvil, bebiendo, leyendo, frente al ordenador, mano en la cara, saludando, en movimiento, quieta…
- 📏 **Datos extra por persona**: distancia aproximada, orientación (de frente / girada / de espaldas), nivel de movimiento
- 📦 **Objetos** (80 clases COCO, en español) con **filtro anti-falsos-positivos**: un objeto solo se confirma si se ve varias pasadas seguidas con confianza alta; clases problemáticas (corbata, frisbee, esquís…) exigen aún más evidencia

### Registro completo de sesión
- 🕒 **Línea de tiempo de eventos**: entra/sale una persona, cambia de ánimo, cambia de postura, cambia de actividad, aparece/desaparece un objeto (con antirrebote: los cambios deben sostenerse ~2 s para registrarse)
- 📊 **Estadísticas en vivo**: duración, personas vistas, % de tiempo por estado de ánimo, por postura y por actividad
- 💾 **Exportación** de toda la sesión a **JSON** o **CSV** con un clic

### Análisis profundo (opcional, API de Claude)
- 🧠 Envía un frame + el contexto del detector local a Claude, que describe qué está
  pasando realmente, las interacciones, y corrige lo que el detector local haya
  malinterpretado. Manual o automático cada 15/30/60 s.

## 🚀 Uso

1. Abre `index.html` en Chrome/Edge/Firefox (doble clic, o `npx serve .`).
   La primera vez necesita internet para descargar los modelos de MediaPipe.
2. Pulsa **▶ Iniciar sesión** y acepta el permiso de cámara.
3. (Opcional) Pega tu API key de Anthropic para el análisis profundo —
   se guarda solo en tu navegador ([consíguela aquí](https://platform.claude.com)).
4. Al terminar, exporta la sesión a JSON/CSV desde la línea de tiempo.

## 🏗️ Arquitectura

```
Cámara ──▶ MediaPipe (local, GPU)
             ├─ Pose Landmarker ──▶ postura, movimiento, esqueleto
             ├─ Face Landmarker ──▶ mood (blendshapes), habla
             └─ Object Detector ──▶ objetos (con suavizado temporal)
                        │
                        ▼
             Tracker de personas (IDs estables)
             + inferencia de actividad (pose × objetos × habla)
                        │
                        ├──▶ Overlay en vivo + paneles
                        ├──▶ Registro de eventos + estadísticas + export
                        └──▶ (opcional) Claude API: análisis contextual profundo
```

## 🔒 Privacidad y uso responsable

- La detección en tiempo real corre **100% en tu equipo** — ningún frame sale del navegador.
- Solo el «Análisis profundo» envía un frame a la API de Anthropic.
- **No hay reconocimiento facial**: nada identifica quién es una persona.
- El estado de ánimo es una estimación por expresión visible, no una lectura real de emociones.
- Úsalo solo con **consentimiento** de las personas grabadas y nunca para vigilancia encubierta.

## 🗺️ Ideas de evolución

- Alertas configurables (p. ej. «avísame si alguien se cae» vía análisis de Claude)
- Historial persistente entre sesiones (IndexedDB) y gráficas temporales
- Modo multi-cámara y vista de sala
- Detección de caídas y posturas de riesgo (ergonomía en el trabajo)
- Resumen automático de la sesión generado por Claude a partir del CSV de eventos
