import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Atmosphere} from '../../../shared/components/Atmosphere';
import {FilmGrain} from '../../../shared/components/FilmGrain';
import type {AspectFormat} from '../../../shared/types';
import {easeInOutCubic, smoothstep, windowEnvelope, windowProgress} from '../../../shared/utils/math';
import {
  evaluateCameraAtTime,
  evaluatePaletteAtTime,
} from '../../../shared/utils/timelineEngine';
import {
  LAYOUT_HORIZONTAL,
  LAYOUT_VERTICAL,
  PALETTE_PHASES,
} from './config/theme';
import {FLAKA_TIMELINE} from './config/timeline';
import {Protagonist} from './components/character/Protagonist';
import {Beach} from './components/environment/Beach';
import {Birds} from './components/environment/Birds';
import {Ocean} from './components/environment/Ocean';
import {PalmTree} from './components/environment/PalmTree';
import {Sky} from './components/environment/Sky';
import {Sun} from './components/environment/Sun';
import {BrandOutro} from './components/lyrics/BrandOutro';
import {LyricLayer} from './components/lyrics/LyricLayer';
import {BeerBottle} from './components/objects/BeerBottle';
import {Phone} from './components/objects/Phone';
import {SandWindCanvas} from './components/effects/SandWindCanvas';
import {SmokeCanvas} from './components/effects/SmokeCanvas';
import {Boat} from './components/environment/Boat';
import {Mountains} from './components/environment/Mountains';
import {Rocks} from './components/environment/Rocks';

export type FlakaVisualizerProps = {
  format?: AspectFormat;
  /** 'cover' congela la composición estática de portada para control artístico (Fase 2) */
  mode?: 'cover' | 'visualizer';
};

/**
 * Orquestador principal de las 10 capas de FLAKA — South Boys.
 * Orden estricto 2.5D para oclusión realista entre horizonte, palmera,
 * protagonista, tipografía y post-procesado analógico.
 */
export const FlakaVisualizer: React.FC<FlakaVisualizerProps> = ({
  format = 'vertical',
  mode = 'visualizer',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const isCover = mode === 'cover';
  const sec = isCover ? 0 : frame / fps;
  // Cadencia de 12 fps para humo, olas y hojas
  const sec12 = isCover ? 0 : Math.floor(sec * 12) / 12;
  const ambientEnabled = !isCover;

  const layout = format === 'horizontal' ? LAYOUT_HORIZONTAL : LAYOUT_VERTICAL;
  const timeline = FLAKA_TIMELINE;
  const palette = isCover
    ? PALETTE_PHASES.golden
    : evaluatePaletteAtTime(timeline, PALETTE_PHASES, sec);
  const camera = isCover
    ? {zoom: 1, panX: 0, panY: 0}
    : evaluateCameraAtTime(timeline, sec);

  // Envolventes deterministas para los momentos protagonistas (20 %)
  const palmBoostEnv = isCover
    ? 0
    : windowEnvelope(
        sec,
        timeline.events.palmSwayBoost.startSec,
        timeline.events.palmSwayBoost.endSec,
        1.1,
        1.2,
      );
  const swayBoost = 1 + palmBoostEnv * (timeline.events.palmSwayBoost.intensity - 1);

  const beerReveal = isCover
    ? 0.08
    : easeInOutCubic(
        windowProgress(
          sec,
          timeline.events.beerReveal.startSec,
          timeline.events.beerReveal.endSec,
        ),
      );
  const gustIntensity = isCover
    ? 0
    : windowEnvelope(
        sec,
        timeline.events.beerReveal.startSec - 0.15,
        timeline.events.beerReveal.endSec + 0.35,
        0.35,
        0.75,
      ) * timeline.events.beerReveal.gustStrength;

  const sunDrop = isCover
    ? 0
    : easeInOutCubic(
        windowProgress(
          sec,
          timeline.events.sunsetDrop.startSec,
          timeline.events.sunsetDrop.endSec,
        ),
      );

  const phoneCall = isCover
    ? 0
    : windowEnvelope(
        sec,
        timeline.events.phoneCall.startSec,
        timeline.events.phoneCall.endSec,
        0.55,
        0.9,
      );

  const headTurnEnv = isCover
    ? 0
    : windowEnvelope(
        sec,
        timeline.events.headTurn.startSec,
        timeline.events.headTurn.endSec,
        0.9,
        1.1,
      );
  const headTurnDeg = headTurnEnv * timeline.events.headTurn.angleDeg;

  const outroProgress = isCover
    ? 0
    : windowProgress(
        sec,
        timeline.events.outroReveal.startSec,
        timeline.events.outroReveal.startSec + 1.4,
      );

  // Overlay de transición entre escenas — fade negro de 0.4s en cada corte
  const SCENE_TRANSITION_DUR = 0.4;
  const sceneTransitionOpacity = isCover
    ? 0
    : (() => {
        let maxOpacity = 0;
        for (const scene of timeline.scenes) {
          // Fade out al final de cada escena
          if (sec > scene.endSec - SCENE_TRANSITION_DUR && sec <= scene.endSec) {
            const t = smoothstep(scene.endSec - SCENE_TRANSITION_DUR, scene.endSec, sec);
            maxOpacity = Math.max(maxOpacity, t * 0.55);
          }
          // Fade in al inicio de cada escena (excepto la primera)
          if (scene.startSec > 0 && sec >= scene.startSec && sec < scene.startSec + SCENE_TRANSITION_DUR) {
            const t = 1 - smoothstep(scene.startSec, scene.startSec + SCENE_TRANSITION_DUR, sec);
            maxOpacity = Math.max(maxOpacity, t * 0.55);
          }
        }
        return maxOpacity;
      })();

  return (
    <AbsoluteFill style={{backgroundColor: '#121014', overflow: 'hidden'}}>
      {/* Audio definitivo (se activa cuando timeline.meta.audioFile no sea null) */}
      {!isCover && timeline.meta.audioFile && (
        <Audio src={staticFile(timeline.meta.audioFile)} />
      )}

      {/* Cámara cinematográfica prácticamente fija con deriva mínima */}
      <AbsoluteFill
        style={{
          transform: `translate(${camera.panX.toFixed(2)}px, ${camera.panY.toFixed(2)}px) scale(${camera.zoom.toFixed(4)})`,
          transformOrigin: '50% 52%',
          translate: '-3.7px -12px',
          color: '#1f2428'
        }}
      >
        {/* Capa 01 — Cielo, nubes y estrellas */}
        <Sky
          layout={layout}
          palette={palette}
          sec={sec}
          ambientEnabled={ambientEnabled}
        />

        {/* Capa 02 — Sol y halo atmosférico */}
        <Sun layout={layout} palette={palette} dropProgress={sunDrop} />

        {/* Capa 02-B — Montañas de fondo estilo Camaná */}
        <Mountains layout={layout} palette={palette} />

        {/* Capa 09-A — Tipografía en horizonte (CAMANÁ, MAR, SOL, NOCHE, LLAMA) */}
        <LyricLayer
          timeline={timeline}
          layout={layout}
          palette={palette}
          sec={sec}
          depth="horizon"
          isCoverMode={isCover}
        />

        {/* Capa 04 — Aves cruzando el cielo */}
        <Birds
          layout={layout}
          palette={palette}
          sec={sec}
          ambientEnabled={ambientEnabled}
        />

        {/* Capa 03-B — Bote de pesca en el horizonte */}
        <Boat
          layout={layout}
          palette={palette}
          sec={sec}
          ambientEnabled={ambientEnabled}
        />

        {/* Capa 03 — Océano, olas y reflejos solares en pinceladas (12 fps) */}
        <Ocean
          layout={layout}
          palette={palette}
          sec={sec12}
          ambientEnabled={ambientEnabled}
        />

        {/* Capa 05 — Playa, duna, arena húmeda y sombras */}
        <Beach
          layout={layout}
          palette={palette}
          sec={sec}
          ambientEnabled={ambientEnabled}
        />

        {/* Capa 05-B — Rocas y troncos en la orilla derecha */}
        <Rocks layout={layout} palette={palette} />

        {/* Capa 06-B — Tronco y frondas traseras de la palmera (12 fps) */}
        <PalmTree
          layout={layout}
          palette={palette}
          sec={sec12}
          ambientEnabled={ambientEnabled}
          swayBoost={swayBoost}
          layer="back"
        />

        {/* Capa 09-B — Tipografía intercalada entre ramas (PALMERAS, CADERAS) */}
        <LyricLayer
          timeline={timeline}
          layout={layout}
          palette={palette}
          sec={sec}
          depth="palm"
          isCoverMode={isCover}
        />

        {/* Capa 06-F — Frondas frontales (oclusión real sobre las letras) */}
        <PalmTree
          layout={layout}
          palette={palette}
          sec={sec12}
          ambientEnabled={ambientEnabled}
          swayBoost={swayBoost}
          layer="front"
        />

        {/* Capa 07 — Protagonista (polo, short, bucket hat, cigarrillo) */}
        <Protagonist
          layout={layout}
          palette={palette}
          sec={sec}
          ambientEnabled={ambientEnabled}
          headTurnDeg={headTurnDeg}
        />

        {/* Capa 08 — Objetos (botella Corona parcialmente enterrada + celular) */}
        <BeerBottle
          layout={layout}
          palette={palette}
          revealProgress={beerReveal}
          variant={timeline.meta.bottleLabelVariant}
        />
        <Phone
          layout={layout}
          palette={palette}
          sec={sec}
          callIntensity={phoneCall}
        />

        {/* Capa 09-C — Tipografía frontal (CERVECITA) */}
        <LyricLayer
          timeline={timeline}
          layout={layout}
          palette={palette}
          sec={sec}
          depth="foreground"
          isCoverMode={isCover}
        />

        {/* Cabecera editorial (portada) o cierre oficial (Escena 06) */}
        {isCover ? (
          <BrandOutro
            layout={layout}
            palette={palette}
            progress={1}
            title={timeline.meta.title}
            artist={timeline.meta.artist}
            locationLabel={timeline.meta.locationLabel}
            variant="cover-header"
          />
        ) : (
          <BrandOutro
            layout={layout}
            palette={palette}
            progress={outroProgress}
            title={timeline.meta.title}
            artist={timeline.meta.artist}
            locationLabel={timeline.meta.locationLabel}
            variant="outro"
          />
        )}

        {/* Capa 10 — Humo (12 fps), partículas de arena y grano de papel */}
        <SmokeCanvas
          layout={layout}
          palette={palette}
          sec={sec12}
          ambientEnabled={ambientEnabled}
        />
        <SandWindCanvas
          layout={layout}
          palette={palette}
          sec={sec}
          ambientEnabled={ambientEnabled}
          gustIntensity={gustIntensity}
        />
        <Atmosphere
          glowColor={palette.skyGlow}
          vignetteColor={palette.silhouette}
          horizonY={layout.horizonY}
          sunX={layout.sunCenter.x}
          warmHazeOpacity={0}
          vignetteOpacity={0}
        />
        <FilmGrain
          frame={frame}
          width={layout.width}
          height={layout.height}
          opacity={0.11}
        />

        {/* Overlay de transición entre escenas */}
        {sceneTransitionOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              backgroundColor: '#121014',
              opacity: sceneTransitionOpacity,
              pointerEvents: 'none',
            }}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
