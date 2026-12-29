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

          <filter id="flaka-sun-brush" x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.025 0.06" numOctaves="3" seed="9" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        <g clipPath="url(#flaka-sun-horizon-clip)" opacity={Math.max(0.08, palette.sunVisibility)}>
          {/* Disco solar plano en color crema con borde de pincel, sin halos difusos */}
          <g filter="url(#flaka-sun-brush)">
            <circle cx={cx} cy={cy} r={radius} fill={palette.sunCore} />

            {/* Pinceladas horizontales naranjas cruzando la base del sol */}
            <rect
              x={cx - radius * 1.1}
              y={cy + radius * 0.28}
              width={radius * 1.45}
              height={radius * 0.045}
              rx={3}
              fill={palette.skyHorizon}
            />
            <rect
              x={cx - radius * 0.35}
              y={cy + radius * 0.56}
              width={radius * 1.5}
              height={radius * 0.038}
              rx={3}
              fill={palette.skyMid}
            />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
