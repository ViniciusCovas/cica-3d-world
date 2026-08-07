# 👁️ Visión IA — Detección de personas, objetos, posturas y estado de ánimo

Aplicación web autocontenida (un solo archivo HTML) que usa la **API de Claude** para
analizar frames de tu cámara o imágenes subidas y detectar:

- 🧍 **Personas** — con caja delimitadora aproximada sobre el vídeo
- 🧘 **Postura corporal** — de pie, sentada, brazos cruzados, inclinada…
- 🙂 **Estado de ánimo aparente** — por expresión y lenguaje corporal
- 🏃 **Actividad** — qué está haciendo cada persona
- 📦 **Objetos** — qué hay en la escena, cuántos y dónde

## Cómo usarla

1. Abre `vision/index.html` en tu navegador (doble clic, o sírvelo con
   `npx serve vision` / `python3 -m http.server`). Para que funcione la cámara
   necesitas abrirlo desde `http://localhost` o `file://` en Chrome/Edge/Firefox.
2. Pega tu **API key de Anthropic** en Configuración (se guarda solo en tu
   navegador). Consíguela en [platform.claude.com](https://platform.claude.com).
3. Pulsa **Activar cámara** (o **Subir imagen…**).
4. Pulsa **Analizar ahora**, o activa el análisis automático cada 3–30 segundos.

## Modelos disponibles

| Modelo | Cuándo usarlo |
|---|---|
| Claude Opus 5 (por defecto) | Mejor equilibrio calidad/precio para visión |
| Claude Fable 5 | Máxima capacidad (más caro; puede rechazar algún frame por sus clasificadores de seguridad) |
| Claude Sonnet 5 | Más rápido y barato, muy buena visión |
| Claude Haiku 4.5 | El más económico para análisis frecuente |

## Límites y uso responsable

- La IA **no identifica quién es una persona** (no hace reconocimiento facial);
  describe posturas, actividades y estados de ánimo aparentes.
- El estado de ánimo es una **estimación** basada en lo visible — no es un
  diagnóstico ni una lectura fiable de emociones internas.
- Usa la herramienta solo con **consentimiento** de las personas grabadas y
  nunca para vigilancia encubierta (política de uso de Anthropic).
- Cada análisis envía un frame a la API y consume tokens (el contador acumulado
  aparece en el panel Registro). Para análisis continuo en tiempo real,
  combina con un detector local (YOLO/MediaPipe) y usa Claude solo para el contexto.
