import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {clamp} from '../../../../../shared/utils/math';

interface PhoneProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  /** 0 = reposo apagado en la arena, 1 = llamada entrante iluminada */
  callIntensity: number;
}

/**
 * Capa 08 — Objeto: teléfono celular descansando en la arena junto al protagonista.
 * En la Escena 06 se ilumina con una llamada entrante y proyecta luz sobre la arena.
 */
export const Phone: React.FC<PhoneProps> = ({
  layout,
  palette,
  sec,
  callIntensity,
}) => {
  const {width, height, phoneAnchor} = layout;
  const x = phoneAnchor.x * width;
  const y = phoneAnchor.y * height;
  const s = phoneAnchor.scale * (layout.format === 'vertical' ? 1.0 : 0.92);
  const k = clamp(callIntensity, 0, 1);
  const pulse = k > 0.01 ? 0.72 + 0.28 * Math.sin(sec * 7.5) : 0;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id="flaka-phone-bounce" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE1A3" stopOpacity={0.62 * k * pulse} />
            <stop offset="45%" stopColor="#FFC857" stopOpacity={0.22 * k * pulse} />
            <stop offset="100%" stopColor="#59304F" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={`translate(${x} ${y}) scale(${s})`}>
          {/* Halo de luz proyectado sobre la arena al sonar la llamada */}
          {k > 0.01 && (
            <ellipse cx={0} cy={2} rx={125} ry={34} fill="url(#flaka-phone-bounce)" />
          )}

          {/* Cuerpo del teléfono apoyado en perspectiva sobre la arena */}
          <polygon
            points="-36,-6 32,-12 44,6 -24,14"
            fill="#17141A"
            stroke={k > 0.05 ? '#FFD479' : palette.rimLight}
            strokeOpacity={k > 0.05 ? 0.85 : 0.24}
            strokeWidth={1.6}
          />

          {/* Pantalla iluminada */}
          <polygon
            points="-30,-4 27,-9 37,4 -21,11"
            fill={k > 0.02 ? '#FFF3D4' : '#251F2B'}
            opacity={k > 0.02 ? 0.45 + 0.55 * k * pulse : 0.55}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
