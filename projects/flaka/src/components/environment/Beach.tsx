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
          <linearGradient id="flaka-sand-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.sandLight} />
            <stop offset="28%" stopColor={palette.sandMid} />
            <stop offset="82%" stopColor={palette.sandShadow} />
            <stop offset="100%" stopColor="#0C0A0E" />
          </linearGradient>

          <radialGradient
            id="flaka-wet-reflection"
            cx={`${sunCenter.x * 100}%`}
            cy="12%"
            r="52%"
          >
            <stop
              offset="0%"
              stopColor={palette.oceanHighlight}
              stopOpacity={0.28 * Math.max(0.1, palette.sunVisibility)}
            />
            <stop offset="100%" stopColor={palette.sandMid} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Borde de espuma suave en la orilla */}
        <path
          d={`M 0 ${sY - 10 + tideOffset}
              C ${width * 0.28} ${sY - 26 + tideOffset},
                ${width * 0.62} ${sY + 14 + tideOffset},
                ${width} ${sY - 6 + tideOffset}
              L ${width} ${height} L 0 ${height} Z`}
          fill={hexWithAlpha(palette.foam, 0.36 * Math.max(0.25, palette.sunVisibility + 0.15))}
        />

        {/* Duna principal de arena con caída orgánica hacia la derecha */}
        <path
          d={`M 0 ${sY + 2 + tideOffset * 0.4}
              C ${width * 0.26} ${sY - 16 + tideOffset * 0.4},
                ${width * 0.58} ${sY + 24},
                ${width} ${sY + 10}
              L ${width} ${height} L 0 ${height} Z`}
          fill="url(#flaka-sand-grad)"
        />

        {/* Reflejo cálido sutil sobre la franja de arena húmeda */}
        <path
          d={`M 0 ${sY + 2}
              C ${width * 0.26} ${sY - 16},
                ${width * 0.58} ${sY + 24},
                ${width} ${sY + 10}
              L ${width} ${sY + 115} L 0 ${sY + 115} Z`}
          fill="url(#flaka-wet-reflection)"
        />

        {/* Elevación suave en primer plano izquierdo (base de la palmera y asiento) */}
        <path
          d={`M 0 ${sY + height * 0.032}
              Q ${width * 0.28} ${sY + height * 0.015},
                ${width * 0.54} ${sY + height * 0.095}
              Q ${width * 0.8} ${sY + height * 0.145},
                ${width} ${sY + height * 0.088}
              L ${width} ${height} L 0 ${height} Z`}
          fill={palette.sandMid}
          opacity={0.62}
        />

        {/* Sombra alargada proyectada por el protagonista sobre la arena */}
        <ellipse
          cx={protagonistBase.x * width - 58}
          cy={protagonistBase.y * height + 16}
          rx={165 * protagonistBase.scale}
          ry={24 * protagonistBase.scale}
          fill="#09070B"
          opacity={0.55}
        />

        {/* Sombra base del tronco */}
        <ellipse
          cx={palmBase.x * width - 10}
          cy={height * 0.96}
          rx={180}
          ry={34}
          fill="#09070B"
          opacity={0.62}
        />

        {/* Sutiles ondas de arena en contraluz */}
        <g stroke={hexWithAlpha(palette.rimLight, 0.16 * palette.rimOpacity)} fill="none" strokeWidth={2}>
          <path
            d={`M ${width * 0.42} ${sY + height * 0.08} Q ${width * 0.65} ${sY + height * 0.068} ${width * 0.92} ${sY + height * 0.09}`}
          />
          <path
            d={`M ${width * 0.06} ${sY + height * 0.14} Q ${width * 0.28} ${sY + height * 0.125} ${width * 0.52} ${sY + height * 0.15}`}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
