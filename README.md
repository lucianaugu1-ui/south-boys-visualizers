# South Boys — Visualizers Platform

Plataforma modular de visualizers cinematográficos 2.5D construida con **React, TypeScript, Remotion, SVG y Canvas 2D**, diseñada para escalar a futuras canciones de **South Boys** (Arequipa, Perú).

## Estructura

- `shared/` — Motor común reutilizable (matemática determinista, color, layout, tipos y post-procesado `FilmGrain` + `Atmosphere`).
- `projects/flaka/` — Proyecto oficial de **FLAKA** (atardecer en Camaná):
  - `assets/audio/` — Coloca aquí el fragmento MP3 recortado de la canción.
  - `assets/images/` — Slots opcionales (logo oficial South Boys, etiqueta personalizada).
  - `assets/fonts/` — Fuentes locales adicionales si en el futuro se incorporan fuentes propias.
  - `renders/` — Exportaciones MP4 y capturas de control de calidad.
  - `src/config/theme.ts` — Paleta oficial (`#FFC857`, `#FF9429`, `#E85D24`, `#59304F`, `#121014`), transiciones día→noche y presets `9:16` / `16:9`.
  - `src/config/timeline.ts` — Línea de tiempo editable (`provisional: true` hasta sincronizar con el audio real).

## Comandos principales

```bash
# Vista previa interactiva
npm run studio:flaka

# Verificar tipos TypeScript
npm run typecheck

# Exportar portada estática (Fase 2 — QA artístico)
npm run still:flaka:cover

# Render final vertical 9:16 (MP4 H.264)
npm run render:flaka:vertical

# Render final horizontal 16:9 (MP4 H.264)
npm run render:flaka:horizontal
```

## Cómo conectar el audio definitivo

1. Recorta el fragmento deseado de tu MP3 (con `ffmpeg` o tu DAW) y guárdalo en `projects/flaka/assets/audio/flaka-clip.mp3`.
2. En `projects/flaka/src/config/timeline.ts`, actualiza:
   - `audioFile: 'audio/flaka-clip.mp3'`
   - `durationSec` y `bpm`
   - `provisional: false`
   - Los tiempos exactos (`startSec` / `endSec`) de cada escena, palabra y efecto.
