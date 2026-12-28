import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';

interface BoatProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
}

/**
 * Capa 03-B — Bote de pesca en silueta sobre el horizonte.
 * Flotación orgánica y muy sutil con leve balanceo lateral.
 * Silueta oscura con borde retroiluminado por el sol poniente.
 */
export const Boat: React.FC<BoatProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
}) => {
  const {width, height, horizonY} = layout;
  const isVertical = layout.format === 'vertical';

  // Posición horizontal del bote — lado derecho del horizonte, lejos del sol
  const boatCenterX = width * (isVertical ? 0.74 : 0.72);
  const horizonPx = horizonY * height;

  // Escala proporcional al formato
  const scale = isVertical ? 1.0 : 0.88;

  // Flotación orgánica: balanceo + subida/bajada muy sutil
  const bobY = ambientEnabled
    ? Math.sin(sec * 0.55) * 2.8 + Math.sin(sec * 0.31 + 1.2) * 1.4
    : 0;
  const tiltDeg = ambientEnabled
    ? Math.sin(sec * 0.48 + 0.6) * 1.4
    : 0;

  // Ancla visual: la quilla toca exactamente la línea del horizonte
  const baseY = horizonPx - 2 + bobY;

  // Dimensiones del casco (en unidades del viewBox antes de escalar)
  const hullW = 110 * scale;
  const hullH = 22 * scale;
  const mastH = 72 * scale;
  const mastX = -6 * scale;
  const boomLen = 42 * scale;

  // Vela principal — triángulo tenso retroiluminado
  const sailPoints = [
    [mastX, -mastH],
    [mastX + boomLen * 0.88, -mastH * 0.18],
    [mastX, -hullH * 0.5],
  ]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');

  // Vela delantera (foque) más pequeña
  const jibPoints = [
    [mastX, -mastH * 0.88],
    [mastX - boomLen * 0.52, -mastH * 0.08],
    [mastX, -hullH * 0.5],
  ]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');

  const rimColor = hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.45);
  const hullColor = palette.silhouette;
  const sailColor = hexWithAlpha(palette.silhouette, 0.92);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0}}
      >
        <g
          transform={`translate(${boatCenterX.toFixed(1)} ${baseY.toFixed(1)}) rotate(${tiltDeg.toFixed(2)})`}
        >
          {/* Reflejo del bote en el agua — espejo difuso */}
          <g opacity={0.18 * Math.max(0.2, palette.sunVisibility)}>
            <g transform="scale(1, -0.4) translate(0, 8)">
              {/* Casco reflejado */}
              <path
                d={`M ${(-hullW * 0.52).toFixed(1)} 0 Q 0 ${(hullH * 0.9).toFixed(1)} ${(hullW * 0.52).toFixed(1)} 0 Z`}
                fill={hullColor}
              />
            </g>
          </g>

          {/* Casco principal — forma de bote de pesca artesanal */}
          <path
            d={`
              M ${(-hullW * 0.52).toFixed(1)} 0
              Q ${(-hullW * 0.56).toFixed(1)} ${(hullH * 0.55).toFixed(1)} ${(-hullW * 0.26).toFixed(1)} ${(hullH * 0.88).toFixed(1)}
              Q 0 ${(hullH * 1.02).toFixed(1)} ${(hullW * 0.26).toFixed(1)} ${(hullH * 0.88).toFixed(1)}
              Q ${(hullW * 0.56).toFixed(1)} ${(hullH * 0.55).toFixed(1)} ${(hullW * 0.52).toFixed(1)} 0
              Z
            `}
            fill={hullColor}
          />

          {/* Borde superior del casco con luz de contorno */}
          <path
            d={`M ${(-hullW * 0.52).toFixed(1)} 0 Q 0 ${(-hullH * 0.12).toFixed(1)} ${(hullW * 0.52).toFixed(1)} 0`}
            fill="none"
            stroke={rimColor}
            strokeWidth={1.8}
            strokeLinecap="round"
          />

          {/* Mástil */}
          <line
            x1={mastX.toFixed(1)}
            y1={(-hullH * 0.4).toFixed(1)}
            x2={mastX.toFixed(1)}
            y2={(-mastH - 4).toFixed(1)}
            stroke={hullColor}
            strokeWidth={3.5 * scale}
            strokeLinecap="round"
          />
          {/* Luz de borde en el mástil */}
          <line
            x1={(mastX + 1.5 * scale).toFixed(1)}
            y1={(-hullH * 0.4).toFixed(1)}
            x2={(mastX + 1.5 * scale).toFixed(1)}
            y2={(-mastH - 4).toFixed(1)}
            stroke={rimColor}
            strokeWidth={1.2}
            strokeLinecap="round"
          />

          {/* Vela principal */}
          <polygon
            points={sailPoints}
            fill={sailColor}
          />
          {/* Borde retroiluminado de la vela */}
          <polyline
            points={sailPoints}
            fill="none"
            stroke={rimColor}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />

          {/* Foque (vela delantera) */}
          <polygon
            points={jibPoints}
            fill={hexWithAlpha(palette.silhouette, 0.78)}
          />

          {/* Botalón horizontal */}
          <line
            x1={mastX.toFixed(1)}
            y1={(-hullH * 0.35).toFixed(1)}
            x2={(mastX + boomLen).toFixed(1)}
            y2={(-hullH * 0.08).toFixed(1)}
            stroke={hullColor}
            strokeWidth={2.5 * scale}
            strokeLinecap="round"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
