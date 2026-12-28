import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {
  BottleLabelVariant,
  LayoutPreset,
  PalettePhase,
} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';
import {clamp} from '../../../../../shared/utils/math';

interface BeerBottleProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  /** 0 = parcialmente enterrada en arena, 1 = completamente revelada por la ráfaga */
  revealProgress: number;
  /** Marca intercambiable (por defecto: 'corona') */
  variant?: BottleLabelVariant;
  /** Opcional: ruta en assets/images/ para reemplazar la etiqueta gráfica */
  customLabelSrc?: string;
}

const LABEL_STYLES: Record<
  Exclude<BottleLabelVariant, 'custom'>,
  {topText: string; subText: string; bandBg: string; textColor: string; accent: string; liquid: string}
> = {
  corona: {
    topText: 'CORONA',
    subText: 'EXTRA',
    bandBg: '#FAF6ED',
    textColor: '#16295A',
    accent: '#C9983A',
    liquid: '#D99A26',
  },
  pilsen: {
    topText: 'PILSEN',
    subText: 'CALLAO',
    bandBg: '#1E5B3A',
    textColor: '#F9F3DF',
    accent: '#D4A537',
    liquid: '#9F6A1A',
  },
  heineken: {
    topText: 'HEINEKEN',
    subText: 'LAGER',
    bandBg: '#1B5E34',
    textColor: '#F5F7F5',
    accent: '#D8292F',
    liquid: '#7D9E32',
  },
};

/**
 * Capa 08 — Objeto: botella de cerveza (Corona por defecto, intercambiable)
 * parcialmente enterrada en la arena, con contraluz cálido, condensación
 * y montículo de arena frontal que se desplaza al pronunciar «cervecita».
 */
export const BeerBottle: React.FC<BeerBottleProps> = ({
  layout,
  palette,
  revealProgress,
  variant = 'corona',
}) => {
  const {width, height, bottleAnchor} = layout;
  const bx = bottleAnchor.x * width;
  const by = bottleAnchor.y * height;
  const s = bottleAnchor.scale * (layout.format === 'vertical' ? 1.0 : 0.9);
  const k = clamp(revealProgress, 0, 1);

  const label = variant === 'custom' ? LABEL_STYLES.corona : LABEL_STYLES[variant];
  // Al avanzar revealProgress, la arena frontal baja y se abre hacia la izquierda
  const moundOffsetY = k * 54;
  const moundOffsetX = -k * 26;
  const moundOpacity = 1 - k * 0.52;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="flaka-bottle-glass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1E1716" stopOpacity="0.95" />
            <stop offset="22%" stopColor={label.liquid} stopOpacity="0.88" />
            <stop offset="52%" stopColor="#FFC857" stopOpacity="0.72" />
            <stop offset="82%" stopColor="#A65E18" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#171216" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id="flaka-bottle-neck" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2A2120" stopOpacity="0.9" />
            <stop offset="48%" stopColor="#F5DBA0" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#1C1618" stopOpacity="0.92" />
          </linearGradient>

          <clipPath id="flaka-bottle-clip">
            <path d="M -9 -148 L 9 -148 L 10 -106 C 11 -84, 24 -76, 26 -54 L 26 24 C 26 32, -26 32, -26 24 L -26 -54 C -24 -76, -11 -84, -10 -106 Z" />
          </clipPath>

          <linearGradient id="flaka-mound-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.sandMid} stopOpacity="1" />
            <stop offset="52%" stopColor={palette.sandShadow} stopOpacity="0.88" />
            <stop offset="100%" stopColor={palette.sandShadow} stopOpacity="0" />
          </linearGradient>
        </defs>

        <g transform={`translate(${bx} ${by}) rotate(-11) scale(${s})`}>
          {/* Sombra proyectada en la arena */}
          <ellipse cx={-28} cy={14} rx={62} ry={12} fill="#09070B" opacity={0.62} />

          {/* Silueta de vidrio claro retroiluminado */}
          <path
            d="M -9 -148 L 9 -148 L 10 -106 C 11 -84, 24 -76, 26 -54 L 26 24 C 26 32, -26 32, -26 24 L -26 -54 C -24 -76, -11 -84, -10 -106 Z"
            fill="url(#flaka-bottle-neck)"
            stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.6)}
            strokeWidth={1.6}
          />

          {/* Cerveza dorada dentro de la botella */}
          <g clipPath="url(#flaka-bottle-clip)">
            <rect x={-30} y={-92} width={60} height={130} fill="url(#flaka-bottle-glass)" />
            {/* Espuma fina en el cuello */}
            <ellipse cx={0} cy={-92} rx={16} ry={4} fill="#FFF2D1" opacity={0.62} />

            {/* Etiqueta Corona (intercambiable) */}
            <g opacity={0.86}>
              <rect
                x={-26}
                y={-56}
                width={52}
                height={52}
                fill={label.bandBg}
                opacity={0.92}
              />
              {/* Líneas doradas superior/inferior */}
              <rect x={-26} y={-56} width={52} height={4} fill={label.accent} />
              <rect x={-26} y={-8} width={52} height={4} fill={label.accent} />
              {/* Corona minimalista emblemática */}
              <path
                d="M -9 -44 L -6 -49 L -3 -45 L 0 -50 L 3 -45 L 6 -49 L 9 -44 Z"
                fill={label.accent}
              />
              <text
                x={0}
                y={-31}
                textAnchor="middle"
                fill={label.textColor}
                fontSize={10}
                fontWeight={800}
                fontFamily="Plus Jakarta Sans, sans-serif"
                letterSpacing="0.8"
              >
                {label.topText}
              </text>
              <text
                x={0}
                y={-21}
                textAnchor="middle"
                fill={label.accent}
                fontSize={6.5}
                fontWeight={700}
                fontFamily="Plus Jakarta Sans, sans-serif"
                letterSpacing="1.6"
              >
                {label.subText}
              </text>
            </g>

            {/* Oscurecimiento sutil del lado en sombra para realismo 2.5D */}
            <rect x={-26} y={-150} width={14} height={185} fill="#0F0C12" opacity={0.42} />

            {/* Reflejo especular vertical del sol en el vidrio */}
            <rect
              x={11}
              y={-142}
              width={4}
              height={162}
              rx={2}
              fill="#FFE9AE"
              opacity={0.58 * Math.max(0.25, palette.sunVisibility)}
            />
            <rect
              x={-16}
              y={-82}
              width={2.2}
              height={95}
              rx={1}
              fill="#FFD17F"
              opacity={0.28 * Math.max(0.25, palette.sunVisibility)}
            />

            {/* Gotas de condensación fría sobre la botella */}
            <g fill="#FFF5DC" opacity={0.45 + k * 0.4}>
              <circle cx={-12} cy={-66} r={1.8} />
              <circle cx={14} cy={-61} r={1.5} />
              <circle cx={-6} cy={-100} r={1.3} />
              <circle cx={18} cy={-22} r={1.9} />
              <circle cx={13} cy={-12} r={1.4} />
              <circle cx={-18} cy={-18} r={1.6} />
              <ellipse cx={16} cy={-38} rx={1.1} ry={3.2} />
            </g>
          </g>

          {/* Chapa metálica */}
          <rect x={-10} y={-152} width={20} height={6} rx={2} fill={label.accent} />
          <rect x={-10} y={-152} width={20} height={2.5} rx={1} fill="#FFEAB8" opacity={0.45} />

          {/* Montículo de arena fundido orgánicamente con la playa (se retira con la ráfaga) */}
          <path
            d={`M -112 ${28 + moundOffsetY}
                C -72 ${-8 + moundOffsetY}, -32 ${-24 + moundOffsetY}, 6 ${-17 + moundOffsetY}
                C 42 ${-10 + moundOffsetY}, 78 ${6 + moundOffsetY}, 118 ${32 + moundOffsetY}
                L 124 84 L -118 84 Z`}
            transform={`translate(${moundOffsetX.toFixed(1)} 0)`}
            fill="url(#flaka-mound-fade)"
            opacity={moundOpacity}
          />
          <path
            d={`M -88 ${18 + moundOffsetY}
                C -56 ${-6 + moundOffsetY}, -24 ${-22 + moundOffsetY}, 8 ${-16 + moundOffsetY}
                C 38 ${-10 + moundOffsetY}, 66 ${6 + moundOffsetY}, 96 ${20 + moundOffsetY}`}
            transform={`translate(${moundOffsetX.toFixed(1)} 0)`}
            fill="none"
            stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.24 * moundOpacity)}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
