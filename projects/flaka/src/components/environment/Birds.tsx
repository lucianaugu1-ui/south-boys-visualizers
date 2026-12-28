import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';

interface BirdsProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
}

interface BirdSpec {
  baseX: number;
  baseY: number;
  scale: number;
  speed: number;
  flapRate: number;
  phase: number;
}

const BIRDS: BirdSpec[] = [
  {baseX: 0.71, baseY: 0.265, scale: 1.0, speed: 0.018, flapRate: 3.1, phase: 0.4},
  {baseX: 0.765, baseY: 0.292, scale: 0.76, speed: 0.016, flapRate: 3.6, phase: 1.7},
  {baseX: 0.66, baseY: 0.305, scale: 0.62, speed: 0.019, flapRate: 2.9, phase: 2.9},
  {baseX: 0.30, baseY: 0.365, scale: 0.54, speed: 0.015, flapRate: 3.4, phase: 0.9},
];

/**
 * Capa 04 — Aves: pequeñas siluetas distantes que cruzan suavemente el cielo.
 */
export const Birds: React.FC<BirdsProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
}) => {
  const {width, height} = layout;
  const opacity = Math.max(0, 0.85 * (1 - palette.starsOpacity * 0.75));
  if (opacity < 0.05) return null;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <g opacity={opacity} fill="none" stroke={palette.silhouette} strokeLinecap="round">
          {BIRDS.map((b, i) => {
            const xNorm = ambientEnabled
              ? ((b.baseX - sec * b.speed) % 1.24 + 1.24) % 1.24 - 0.12
              : b.baseX;
            const yNorm = ambientEnabled
              ? b.baseY + Math.sin(sec * 0.8 + b.phase) * 0.008
              : b.baseY;
            const flap = ambientEnabled ? Math.sin(sec * b.flapRate + b.phase) * 6 : -2;
            const x = xNorm * width;
            const y = yNorm * height;
            const s = b.scale * (layout.format === 'vertical' ? 1 : 0.92);

            return (
              <path
                key={i}
                d={`M ${x - 16 * s} ${y + flap * s} Q ${x - 7 * s} ${y - 9 * s} ${x} ${y} Q ${x + 7 * s} ${y - 9 * s} ${x + 16 * s} ${y + flap * s}`}
                strokeWidth={Math.max(2, 2.7 * s)}
              />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
