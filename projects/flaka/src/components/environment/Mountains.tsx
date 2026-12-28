import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';

interface MountainsProps {
  layout: LayoutPreset;
  palette: PalettePhase;
}

/**
 * Capa 02-B — Colinas y montañas difusas en el horizonte.
 * Siluetas estratificadas con perspectiva atmosférica que recrean
 * el paisaje costero de Camaná, Arequipa.
 */
export const Mountains: React.FC<MountainsProps> = ({layout, palette}) => {
  const {width, height, horizonY} = layout;
  const horizonPx = horizonY * height;

  // Tres capas de montañas con diferentes profundidades
  const buildMountainPath = (
    peaks: Array<{x: number; y: number}>,
    baseY: number,
  ): string => {
    if (peaks.length === 0) return '';
    let d = `M 0 ${baseY}`;
    peaks.forEach((p) => {
      d += ` L ${p.x} ${p.y}`;
    });
    d += ` L ${width} ${baseY} Z`;
    return d;
  };

  // Capa más lejana — montañas muy difusas y bajas
  const farPeaks = [
    {x: width * 0.0, y: horizonPx - 15},
    {x: width * 0.22, y: horizonPx - 42},
    {x: width * 0.38, y: horizonPx - 28},
    {x: width * 0.58, y: horizonPx - 55},
    {x: width * 0.72, y: horizonPx - 38},
    {x: width * 0.88, y: horizonPx - 48},
    {x: width * 1.0, y: horizonPx - 22},
  ];

  // Capa intermedia — colinas más cercanas
  const midPeaks = [
    {x: width * 0.0, y: horizonPx - 8},
    {x: width * 0.18, y: horizonPx - 72},
    {x: width * 0.35, y: horizonPx - 45},
    {x: width * 0.52, y: horizonPx - 88},
    {x: width * 0.68, y: horizonPx - 62},
    {x: width * 0.82, y: horizonPx - 78},
    {x: width * 1.0, y: horizonPx - 35},
  ];

  // Capa frontal — cerros más cercanos y definidos
  const nearPeaks = [
    {x: width * 0.0, y: horizonPx + 5},
    {x: width * 0.12, y: horizonPx - 95},
    {x: width * 0.28, y: horizonPx - 62},
    {x: width * 0.42, y: horizonPx - 115},
    {x: width * 0.58, y: horizonPx - 72},
    {x: width * 0.75, y: horizonPx - 102},
    {x: width * 0.92, y: horizonPx - 55},
    {x: width * 1.0, y: horizonPx + 5},
  ];

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <filter id="flaka-mountain-blur-far" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter id="flaka-mountain-blur-mid" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <filter id="flaka-mountain-blur-near" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>

        {/* Capa lejana — muy difusa, casi se funde con el cielo */}
        <path
          d={buildMountainPath(farPeaks, horizonPx + 2)}
          fill={hexWithAlpha(palette.skyHorizon, 0.28)}
          filter="url(#flaka-mountain-blur-far)"
        />

        {/* Capa intermedia */}
        <path
          d={buildMountainPath(midPeaks, horizonPx + 2)}
          fill={hexWithAlpha(palette.cloudShadow, 0.45)}
          filter="url(#flaka-mountain-blur-mid)"
        />

        {/* Capa frontal — más definida */}
        <path
          d={buildMountainPath(nearPeaks, horizonPx + 2)}
          fill={hexWithAlpha(palette.silhouette, 0.62)}
          filter="url(#flaka-mountain-blur-near)"
        />

        {/* Borde superior de las montañas con luz de contorno muy sutil */}
        <path
          d={buildMountainPath(nearPeaks, horizonPx + 2).split('Z')[0]}
          fill="none"
          stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.18)}
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </AbsoluteFill>
  );
};
