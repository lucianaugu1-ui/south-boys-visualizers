import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';

interface RocksProps {
  layout: LayoutPreset;
  palette: PalettePhase;
}

/**
 * Capa 05-B — Rocas y troncos secos en la orilla.
 * Detalles orgánicos que enriquecen el primer plano sin recargar.
 */
export const Rocks: React.FC<RocksProps> = ({layout, palette}) => {
  const {width, height, shoreY} = layout;
  const isVertical = layout.format === 'vertical';
  const shorePx = shoreY * height;

  // Roca grande a la derecha, parcialmente enterrada
  const rock1X = width * (isVertical ? 0.82 : 0.78);
  const rock1Y = shorePx + 32;
  const rock1W = isVertical ? 85 : 72;
  const rock1H = isVertical ? 62 : 54;

  // Roca mediana más cercana al agua
  const rock2X = width * (isVertical ? 0.88 : 0.86);
  const rock2Y = shorePx - 18;
  const rock2W = isVertical ? 48 : 42;
  const rock2H = isVertical ? 38 : 32;

  // Tronco seco horizontal, derecha abajo
  const logX = width * (isVertical ? 0.74 : 0.72);
  const logY = shorePx + 68;
  const logW = isVertical ? 95 : 82;
  const logH = isVertical ? 18 : 16;

  const rimColor = hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.42);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0}}
      >
        {/* Roca 1 — forma irregular ovalada */}
        <ellipse
          cx={rock1X}
          cy={rock1Y}
          rx={rock1W / 2}
          ry={rock1H / 2}
          fill={palette.silhouette}
        />
        {/* Grietas y textura rugosa */}
        <path
          d={`M ${rock1X - rock1W * 0.35} ${rock1Y - rock1H * 0.15} Q ${rock1X - rock1W * 0.12} ${rock1Y - rock1H * 0.42} ${rock1X + rock1W * 0.18} ${rock1Y - rock1H * 0.28}`}
          fill="none"
          stroke={hexWithAlpha(palette.sandShadow, 0.65)}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {/* Luz de borde superior */}
        <path
          d={`M ${rock1X - rock1W * 0.48} ${rock1Y} Q ${rock1X} ${rock1Y - rock1H * 0.52} ${rock1X + rock1W * 0.48} ${rock1Y}`}
          fill="none"
          stroke={rimColor}
          strokeWidth={1.8}
          strokeLinecap="round"
        />

        {/* Roca 2 — más pequeña y redondeada */}
        <ellipse
          cx={rock2X}
          cy={rock2Y}
          rx={rock2W / 2}
          ry={rock2H / 2}
          fill={palette.silhouette}
        />
        <path
          d={`M ${rock2X - rock2W * 0.42} ${rock2Y + 4} Q ${rock2X} ${rock2Y - rock2H * 0.48} ${rock2X + rock2W * 0.42} ${rock2Y + 4}`}
          fill="none"
          stroke={rimColor}
          strokeWidth={1.4}
          strokeLinecap="round"
        />

        {/* Tronco seco horizontal — cilindro rugoso */}
        <ellipse
          cx={logX}
          cy={logY}
          rx={logW / 2}
          ry={logH / 2}
          fill={hexWithAlpha(palette.silhouette, 0.92)}
        />
        {/* Anillos de corteza */}
        <line
          x1={logX - logW * 0.28}
          y1={logY - logH * 0.35}
          x2={logX - logW * 0.28}
          y2={logY + logH * 0.35}
          stroke={hexWithAlpha(palette.sandShadow, 0.55)}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <line
          x1={logX + logW * 0.12}
          y1={logY - logH * 0.38}
          x2={logX + logW * 0.12}
          y2={logY + logH * 0.38}
          stroke={hexWithAlpha(palette.sandShadow, 0.55)}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        {/* Luz superior del tronco */}
        <ellipse
          cx={logX}
          cy={logY - logH * 0.3}
          rx={logW / 2.2}
          ry={logH / 6}
          fill={rimColor}
          opacity={0.35}
        />
      </svg>
    </AbsoluteFill>
  );
};
