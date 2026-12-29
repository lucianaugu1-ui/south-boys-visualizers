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

        {/* Pinceladas planas de reflejo en la arena sin gradientes */}
        <g fill={palette.rimLight} opacity={0.28}>
          <rect x={width * 0.42} y={sY + height * 0.068} width={width * 0.24} height={4} rx={2} />
          <rect x={width * 0.14} y={sY + height * 0.125} width={width * 0.20} height={3.5} rx={2} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
