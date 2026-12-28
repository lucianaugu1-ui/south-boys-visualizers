import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';
import {organicWave} from '../../../../../shared/utils/math';

interface PalmTreeProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
  /** Multiplicador de viento (ej. 1.55 durante Escena 03 "PALMERAS") */
  swayBoost?: number;
  /** Separa hojas traseras ('back') y frontales ('front') para oclusión tipográfica */
  layer: 'back' | 'front';
}

interface FrondConfig {
  id: string;
  angleDeg: number; // 0 = derecha, -90 = arriba, 180 = izquierda
  length: number;
  droop: number;
  leafletCount: number;
  maxLeafletLen: number;
  layer: 'back' | 'front';
  swayPhase: number;
  swayAmpDeg: number;
}

/**
 * Construye una hoja de palmera orgánicamente curva con foliolos individuales
 * derivados de la tangente de la nervadura central.
 */
function buildFrondPath(
  originX: number,
  originY: number,
  length: number,
  angleDeg: number,
  droop: number,
  leafletCount: number,
  maxLeafletLen: number,
): {spine: string; leaflets: string} {
  const rad = (angleDeg * Math.PI) / 180;
  const dirX = Math.cos(rad);
  const dirY = Math.sin(rad);

  const p0x = originX;
  const p0y = originY;
  const p1x = originX + dirX * length * 0.56;
  const p1y = originY + dirY * length * 0.56 - Math.abs(dirX) * 28;
  const p2x = originX + dirX * length;
  const p2y = originY + dirY * length + droop;

  const spine = `M ${p0x.toFixed(1)} ${p0y.toFixed(1)} Q ${p1x.toFixed(1)} ${p1y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;

  const parts: string[] = [];
  for (let i = 2; i <= leafletCount; i++) {
    const t = i / leafletCount;
    const inv = 1 - t;
    // Punto en la curva Bezier cuadrática
    const bx = inv * inv * p0x + 2 * inv * t * p1x + t * t * p2x;
    const by = inv * inv * p0y + 2 * inv * t * p1y + t * t * p2y;

    // Derivada tangente
    const tx = 2 * inv * (p1x - p0x) + 2 * t * (p2x - p1x);
    const ty = 2 * inv * (p1y - p0y) + 2 * t * (p2y - p1y);
    const mag = Math.hypot(tx, ty) || 1;
    const ux = tx / mag;
    const uy = ty / mag;

    // Longitud y grosor generosos del foliolo: silueta frondosa y cinematográfica
    const envelope = Math.sin(Math.pow(t, 0.78) * Math.PI);
    const len = maxLeafletLen * (0.34 + 0.66 * envelope);
    const width = 10.5 * (0.5 + 0.55 * envelope);

    // Foliolo principal cayendo con curva suave
    const tipX = bx + ux * len * 0.42;
    const tipY = by + uy * len * 0.22 + len * 0.96;
    const ctrlX = bx + ux * len * 0.48;
    const ctrlY = by + uy * len * 0.06 + len * 0.42;

    const nx = -uy;
    const ny = ux;
    const b1x = bx + nx * width * 0.5;
    const b1y = by + ny * width * 0.5;
    const b2x = bx - nx * width * 0.5;
    const b2y = by - ny * width * 0.5;

    parts.push(
      `M ${b1x.toFixed(1)} ${b1y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q ${(ctrlX - nx * width * 0.32).toFixed(1)} ${(ctrlY + 6).toFixed(1)} ${b2x.toFixed(1)} ${b2y.toFixed(1)} Z`,
    );

    // Foliolo opuesto que aporta densidad y volumen natural
    const upperLen = len * 0.68;
    const uTipX = bx + ux * upperLen * 0.58 - nx * upperLen * 0.36;
    const uTipY = by + uy * upperLen * 0.24 + upperLen * 0.52;
    const uCtrlX = bx + ux * upperLen * 0.34 - nx * upperLen * 0.42;
    const uCtrlY = by - Math.abs(uy) * upperLen * 0.06 + upperLen * 0.14;

    parts.push(
      `M ${b1x.toFixed(1)} ${b1y.toFixed(1)} Q ${uCtrlX.toFixed(1)} ${uCtrlY.toFixed(1)} ${uTipX.toFixed(1)} ${uTipY.toFixed(1)} Q ${(bx + ux * 6).toFixed(1)} ${(by + 4).toFixed(1)} ${b2x.toFixed(1)} ${b2y.toFixed(1)} Z`,
    );
  }

  return {spine, leaflets: parts.join(' ')};
}

/**
 * Capa 06 — Palmera: tronco curvado con textura de anillos en contraluz
 * y frondas individuales divididas en plano trasero ('back') y frontal ('front').
 */
export const PalmTree: React.FC<PalmTreeProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
  swayBoost = 1,
  layer,
}) => {
  const {width, height, palmBase} = layout;
  const isVertical = layout.format === 'vertical';

  // Posición base del tronco y la corona (más equilibrada para no invadir el título superior)
  const baseX = palmBase.x * width;
  const baseY = palmBase.y * height;
  const crownX = isVertical ? width * 0.245 : width * 0.235;
  const crownY = isVertical ? height * 0.325 : height * 0.265;

  const fronds = useMemo<FrondConfig[]>(
    () => [
      // Frondas traseras (detrás de la tipografía PALMERAS)
      {
        id: 'frond-back-top-right',
        angleDeg: -34,
        length: isVertical ? 520 : 470,
        droop: 210,
        leafletCount: 30,
        maxLeafletLen: 126,
        layer: 'back',
        swayPhase: 0.2,
        swayAmpDeg: 2.3,
      },
      {
        id: 'frond-back-up-left',
        angleDeg: -148,
        length: isVertical ? 360 : 340,
        droop: 150,
        leafletCount: 22,
        maxLeafletLen: 102,
        layer: 'back',
        swayPhase: 1.3,
        swayAmpDeg: 1.9,
      },
      {
        id: 'frond-back-low-right',
        angleDeg: 10,
        length: isVertical ? 450 : 420,
        droop: 225,
        leafletCount: 26,
        maxLeafletLen: 118,
        layer: 'back',
        swayPhase: 2.6,
        swayAmpDeg: 2.6,
      },
      {
        id: 'frond-back-crown',
        angleDeg: -124,
        length: isVertical ? 330 : 300,
        droop: 165,
        leafletCount: 22,
        maxLeafletLen: 92,
        layer: 'back',
        swayPhase: 3.4,
        swayAmpDeg: 2.0,
      },
      // Frondas frontales (cruzan POR DELANTE de PALMERAS y CAMANÁ)
      {
        id: 'frond-front-hero-right',
        angleDeg: -12,
        length: isVertical ? 590 : 530,
        droop: 255,
        leafletCount: 32,
        maxLeafletLen: 138,
        layer: 'front',
        swayPhase: 0.85,
        swayAmpDeg: 2.8,
      },
      {
        id: 'frond-front-left-sweep',
        angleDeg: 162,
        length: isVertical ? 390 : 355,
        droop: 190,
        leafletCount: 24,
        maxLeafletLen: 112,
        layer: 'front',
        swayPhase: 1.95,
        swayAmpDeg: 2.1,
      },
      {
        id: 'frond-front-steep-right',
        angleDeg: 26,
        length: isVertical ? 400 : 370,
        droop: 235,
        leafletCount: 24,
        maxLeafletLen: 108,
        layer: 'front',
        swayPhase: 4.1,
        swayAmpDeg: 2.5,
      },
    ],
    [isVertical],
  );

  // Tronco curvado con elegancia natural (arco cóncavo mirando al océano)
  const trunkPath = `
    M ${baseX - 48} ${baseY + 20}
    C ${baseX - 72} ${height * 0.72}, ${crownX - 96} ${height * 0.50}, ${crownX - 18} ${crownY + 12}
    L ${crownX + 18} ${crownY + 14}
    C ${crownX - 52} ${height * 0.50}, ${baseX - 12} ${height * 0.73}, ${baseX + 38} ${baseY + 20}
    Z
  `;

  // Luz de contorno solar en el borde derecho del tronco
  const trunkRimPath = `
    M ${crownX + 17} ${crownY + 16}
    C ${crownX - 52} ${height * 0.50}, ${baseX - 12} ${height * 0.73}, ${baseX + 36} ${baseY + 10}
  `;

  const activeFronds = fronds.filter((f) => f.layer === layer);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Solo dibujamos tronco y cocos en la capa trasera */}
        {layer === 'back' && (
          <g>
            <path d={trunkPath} fill={palette.silhouette} />
            <path
              d={trunkRimPath}
              fill="none"
              stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.58)}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            {/* Racimo de cocos en la copa */}
            <g fill={palette.silhouette}>
              <circle cx={crownX + 18} cy={crownY + 26} r={16} />
              <circle cx={crownX - 14} cy={crownY + 30} r={14} />
              <circle cx={crownX + 2} cy={crownY + 38} r={15} />
            </g>
          </g>
        )}

        {/* Hojas individuales con balanceo suave orgánico */}
        <g>
          {activeFronds.map((f) => {
            const swayDeg = ambientEnabled
              ? organicWave(sec * 0.9, f.swayPhase) * f.swayAmpDeg * swayBoost
              : 0;
            const {spine, leaflets} = buildFrondPath(
              crownX,
              crownY,
              f.length,
              f.angleDeg,
              f.droop,
              f.leafletCount,
              f.maxLeafletLen,
            );
            return (
              <g
                key={f.id}
                transform={`rotate(${swayDeg.toFixed(2)} ${crownX} ${crownY})`}
              >
                <path
                  d={spine}
                  fill="none"
                  stroke={palette.silhouette}
                  strokeWidth={8.5}
                  strokeLinecap="round"
                />
                {/* Sutil brillo dorado en el borde superior del raquis */}
                <path
                  d={spine}
                  fill="none"
                  stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.25)}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                <path d={leaflets} fill={palette.silhouette} />
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
