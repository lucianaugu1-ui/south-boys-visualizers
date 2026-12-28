import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {minDim} from '../../../../../shared/utils/layout';

interface SunProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  /** 0 = posición de atardecer, 1 = completamente oculto tras el horizonte */
  dropProgress: number;
}

/**
 * Capa 02 — Sol: gran disco solar cálido con halos concéntricos suaves,
 * recortado limpiamente por la línea del horizonte oceánico.
 */
export const Sun: React.FC<SunProps> = ({layout, palette, dropProgress}) => {
  const {width, height, horizonY, sunCenter} = layout;
  const horizonPx = horizonY * height;
  const radius = minDim(layout) * sunCenter.radiusRatio;
  const cx = sunCenter.x * width;
  const baseCy = sunCenter.y * height;
  // Desciende gradualmente hasta hundirse bajo el horizonte
  const cy = baseCy + dropProgress * radius * 2.15;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <clipPath id="flaka-sun-horizon-clip">
            <rect x={0} y={0} width={width} height={horizonPx + 2} />
          </clipPath>

          <radialGradient id="flaka-sun-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.sunCore} stopOpacity="0.62" />
            <stop offset="32%" stopColor={palette.skyHorizon} stopOpacity="0.34" />
            <stop offset="68%" stopColor={palette.sunOuter} stopOpacity="0.12" />
            <stop offset="100%" stopColor={palette.sunOuter} stopOpacity="0" />
          </radialGradient>

          <linearGradient id="flaka-sun-disk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.sunCore} />
            <stop offset="56%" stopColor={palette.skyHorizon} />
            <stop offset="100%" stopColor={palette.sunOuter} />
          </linearGradient>
        </defs>

        <g clipPath="url(#flaka-sun-horizon-clip)" opacity={Math.max(0.08, palette.sunVisibility)}>
          {/* Halo atmosférico amplio */}
          <circle cx={cx} cy={cy} r={radius * 2.55} fill="url(#flaka-sun-halo)" />

          {/* Disco solar nítido con estética de portada analógica */}
          <circle cx={cx} cy={cy} r={radius} fill="url(#flaka-sun-disk)" />

          {/* Sutiles bandas retro de neblina atmosférica cruzando la base del sol */}
          <g opacity={0.16}>
            <rect
              x={cx - radius * 1.15}
              y={cy + radius * 0.42}
              width={radius * 2.3}
              height={radius * 0.055}
              rx={radius * 0.03}
              fill={palette.skyMid}
            />
            <rect
              x={cx - radius * 1.05}
              y={cy + radius * 0.62}
              width={radius * 2.1}
              height={radius * 0.04}
              rx={radius * 0.02}
              fill={palette.skyMid}
            />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
