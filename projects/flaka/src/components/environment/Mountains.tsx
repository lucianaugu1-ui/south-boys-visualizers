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
          <filter id="flaka-mountain-brush" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.05" numOctaves="3" seed="23" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        {/* Capa lejana — franja plana naranja-ladrillo con borde de pincel */}
        <path
          d={buildMountainPath(farPeaks, horizonPx + 2)}
          fill={palette.cloudShadow}
          opacity={0.42}
          filter="url(#flaka-mountain-brush)"
        />

        {/* Capa intermedia — franja plana rojo ladrillo */}
        <path
          d={buildMountainPath(midPeaks, horizonPx + 2)}
          fill={palette.oceanFar}
          opacity={0.62}
          filter="url(#flaka-mountain-brush)"
        />

        {/* Capa frontal — silueta marrón oscuro con borde de pincel */}
        <path
          d={buildMountainPath(nearPeaks, horizonPx + 2)}
          fill={palette.silhouette}
          opacity={0.78}
          filter="url(#flaka-mountain-brush)"
        />
      </svg>
    </AbsoluteFill>
  );
};
