import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {
  LayoutPreset,
  PalettePhase,
  TimelineConfig,
} from '../../../../../shared/types';
import {KineticWord} from './KineticWord';

interface LyricLayerProps {
  timeline: TimelineConfig;
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  depth: 'horizon' | 'palm' | 'foreground';
  /** En modo portada estática mostramos únicamente la hero word CAMANÁ en horizonte */
  isCoverMode?: boolean;
}

/**
 * Capa 09 — Tipografía dividida por planos de profundidad para lograr
 * oclusión real detrás de las hojas de la palmera y del protagonista.
 */
export const LyricLayer: React.FC<LyricLayerProps> = ({
  timeline,
  layout,
  palette,
  sec,
  depth,
  isCoverMode = false,
}) => {
  // En modo portada estática, el centro protagonista lo ocupa FLAKA de South Boys (BrandOutro)
  if (isCoverMode) {
    return null;
  }

  const activeWords = timeline.scenes.flatMap((scene) =>
    scene.words.filter((word) => word.layer === depth),
  );

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {activeWords.map((cue, idx) => (
        <KineticWord
          key={`${cue.text}-${cue.startSec}-${idx}`}
          cue={cue}
          layout={layout}
          palette={palette}
          sec={sec}
          bpm={timeline.meta.bpm}
          waveAmplitudePx={timeline.events.caderasWave.amplitudePx}
        />
      ))}
    </AbsoluteFill>
  );
};
