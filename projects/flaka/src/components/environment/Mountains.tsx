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

  // Pendiente costera suave y natural hasta el mar, al lado izquierdo, sin tapar el sol
  const smoothSlopePath = `
    M -10 ${horizonPx + 2}
    L -10 ${horizonPx - 46}
    C ${width * 0.07} ${horizonPx - 52},
      ${width * 0.14} ${horizonPx - 40},
      ${width * 0.21} ${horizonPx - 18}
    C ${width * 0.25} ${horizonPx - 6},
      ${width * 0.28} ${horizonPx + 1},
      ${width * 0.305} ${horizonPx + 2}
    Z
  `;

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
            <feTurbulence type="fractalNoise" baseFrequency="0.015 0.04" numOctaves="3" seed="23" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        {/* Montaña suave con pendiente natural hasta el mar */}
        <path
          d={smoothSlopePath}
          fill={palette.silhouette}
          opacity={1}
          filter="url(#flaka-mountain-brush)"
        />
      </svg>
    </AbsoluteFill>
  );
};
