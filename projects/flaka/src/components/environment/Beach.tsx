import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';

interface BeachProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
}

/**
 * Capa 05 — Playa: orilla húmeda con leve reflejo, duna suave en primer plano,
 * texturas sutiles y sombras proyectadas de la palmera y del protagonista.
 */
export const Beach: React.FC<BeachProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
}) => {
  const {width, height, shoreY, protagonistBase, palmBase, sunCenter} = layout;
  const sY = shoreY * height;
  const tideOffset = ambientEnabled ? Math.sin(sec * 0.85) * 6 : 0;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <filter id="flaka-beach-brush" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.025 0.08" numOctaves="3" seed="11" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        {/* Franja de espuma pintada en naranja/ladrillo */}
        <path
          d={`M 0 ${sY - 10 + tideOffset}
              C ${width * 0.28} ${sY - 26 + tideOffset},
                ${width * 0.62} ${sY + 14 + tideOffset},
                ${width} ${sY - 6 + tideOffset}
              L ${width} ${height} L 0 ${height} Z`}
          fill={palette.foam}
          opacity={0.72 * Math.max(0.25, palette.sunVisibility + 0.15)}
          filter="url(#flaka-beach-brush)"
        />

        {/* Franja superior de orilla (rojo ladrillo plano) */}
        <path
          d={`M 0 ${sY + 2 + tideOffset * 0.4}
              C ${width * 0.26} ${sY - 16 + tideOffset * 0.4},
                ${width * 0.58} ${sY + 24},
                ${width} ${sY + 10}
              L ${width} ${height} L 0 ${height} Z`}
          fill={palette.sandLight}
          filter="url(#flaka-beach-brush)"
        />

        {/* Franja media de arena en marrón oscuro */}
        <path
          d={`M 0 ${sY + height * 0.032}
              Q ${width * 0.28} ${sY + height * 0.015},
                ${width * 0.54} ${sY + height * 0.095}
              Q ${width * 0.8} ${sY + height * 0.145},
                ${width} ${sY + height * 0.088}
              L ${width} ${height} L 0 ${height} Z`}
          fill={palette.sandMid}
          filter="url(#flaka-beach-brush)"
        />

        {/* Primer plano inferior en marrón oscuro profundo */}
        <path
          d={`M 0 ${sY + height * 0.09}
              Q ${width * 0.35} ${sY + height * 0.075},
                ${width * 0.72} ${sY + height * 0.125}
              L ${width} ${sY + height * 0.11}
              L ${width} ${height} L 0 ${height} Z`}
          fill={palette.sandShadow}
          filter="url(#flaka-beach-brush)"
        />

        {/* Trazos de hierba/pasto costero pintados en el primer plano derecho */}
        <g stroke={palette.silhouette} strokeWidth={3.2} strokeLinecap="round" fill="none" filter="url(#flaka-beach-brush)">
          {Array.from({length: 22}).map((_, idx) => {
            const gx = width * (0.58 + idx * 0.019);
            const gy = sY + height * (0.09 + (idx % 3) * 0.008);
            const h = 24 + (idx % 4) * 14;
            const lean = 8 + (idx % 5) * 4;
            return (
              <path
                key={idx}
                d={`M ${gx.toFixed(1)} ${gy.toFixed(1)} Q ${(gx + lean * 0.4).toFixed(1)} ${(gy - h * 0.55).toFixed(1)} ${(gx + lean).toFixed(1)} ${(gy - h).toFixed(1)}`}
              />
            );
          })}
        </g>

        {/* Pinceladas planas de reflejo en la arena sin gradientes */}
        <g fill={palette.rimLight} opacity={0.28}>
          <rect x={width * 0.42} y={sY + height * 0.068} width={width * 0.24} height={4} rx={2} />
          <rect x={width * 0.14} y={sY + height * 0.125} width={width * 0.20} height={3.5} rx={2} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
