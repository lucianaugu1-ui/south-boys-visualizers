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

  // Una sola montaña baja y opaca al lado izquierdo, sin tapar el sol
  const singleMountainPeaks = [
    {x: width * 0.0, y: horizonPx - 42},
    {x: width * 0.09, y: horizonPx - 68},
    {x: width * 0.18, y: horizonPx - 48},
    {x: width * 0.25, y: horizonPx - 26},
    {x: width * 0.30, y: horizonPx + 2},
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

        {/* Montaña única, baja, opaca y a un lado, sin tapar el sol */}
        <path
          d={buildMountainPath(singleMountainPeaks, horizonPx + 2)}
          fill={palette.silhouette}
          opacity={1}
          filter="url(#flaka-mountain-brush)"
        />
      </svg>
    </AbsoluteFill>
  );
};
