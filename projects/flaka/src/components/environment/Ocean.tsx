import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';
import {mulberry32} from '../../../../../shared/utils/math';

interface OceanProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
}

interface GlitterStrip {
  yRatio: number;
  widthRatio: number;
  height: number;
  offsetX: number;
  phase: number;
  alpha: number;
}

/**
 * Capa 03 — Océano: superficie crepuscular profunda, ondas lentas en perspectiva,
 * columna de reflejos solares dorados y espuma cálida acercándose a la orilla.
 */
export const Ocean: React.FC<OceanProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
}) => {
  const {width, height, horizonY, shoreY, sunCenter} = layout;
  const topY = horizonY * height;
  const oceanH = (shoreY + 0.09 - horizonY) * height;
  const sunX = sunCenter.x * width;

  const glitters = useMemo<GlitterStrip[]>(() => {
    const rand = mulberry32(8831);
    const list: GlitterStrip[] = [];
    for (let i = 0; i < 42; i++) {
      // Distribución con perspectiva: más densa y angosta cerca del horizonte
      const t = Math.pow(rand(), 1.35);
      const spread = 0.055 + t * 0.24;
      list.push({
        yRatio: t * 0.92,
        widthRatio: 0.045 + t * 0.16 * (0.55 + rand() * 0.9),
        height: 1.5 + t * 4.5,
        offsetX: (rand() - 0.5) * 2 * spread * width,
        phase: rand() * Math.PI * 2,
        alpha: 0.35 + (1 - t * 0.45) * rand() * 0.65,
      });
    }
    return list;
  }, [width]);

  const buildWavePath = (
    baseY: number,
    amp: number,
    freq: number,
    phase: number,
  ): string => {
    const steps = 18;
    let d = `M 0 ${baseY}`;
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * width;
      const y =
        baseY +
        Math.sin((i / steps) * Math.PI * 2 * freq + phase) * amp +
        Math.sin((i / steps) * Math.PI * 4 * freq - phase * 0.6) * (amp * 0.32);
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    d += ` L ${width} ${topY + oceanH + 60} L 0 ${topY + oceanH + 60} Z`;
    return d;
  };

  const t = ambientEnabled ? sec : 0;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="flaka-ocean-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.oceanFar} />
            <stop offset="32%" stopColor={palette.oceanMid} />
            <stop offset="78%" stopColor={palette.oceanNear} />
            <stop offset="100%" stopColor={palette.sandShadow} />
          </linearGradient>

          <radialGradient
            id="flaka-ocean-sun-pool"
            cx={`${sunCenter.x * 100}%`}
            cy="0%"
            r="62%"
          >
            <stop
              offset="0%"
              stopColor={palette.oceanHighlight}
              stopOpacity={0.55 * Math.max(0.18, palette.sunVisibility)}
            />
            <stop
              offset="46%"
              stopColor={palette.sunOuter}
              stopOpacity={0.2 * Math.max(0.12, palette.sunVisibility)}
            />
            <stop offset="100%" stopColor={palette.oceanMid} stopOpacity="0" />
          </radialGradient>
          <filter id="flaka-glitter-soft" x="-15%" y="-120%" width="130%" height="340%">
            <feGaussianBlur stdDeviation="2.0" />
          </filter>
        </defs>

        {/* Masa base del océano */}
        <rect x={0} y={topY} width={width} height={oceanH + 60} fill="url(#flaka-ocean-grad)" />
        <rect x={0} y={topY} width={width} height={oceanH} fill="url(#flaka-ocean-sun-pool)" />

        {/* Línea brillante del horizonte */}
        <line
          x1={0}
          y1={topY + 1}
          x2={width}
          y2={topY + 1}
          stroke={hexWithAlpha(palette.oceanHighlight, 0.55 * Math.max(0.2, palette.sunVisibility))}
          strokeWidth={2.2}
        />

        {/* Columna de reflejos solares suavizados por el oleaje */}
        <g
          opacity={Math.max(0.18, palette.sunVisibility) * 0.88}
          filter="url(#flaka-glitter-soft)"
        >
          {glitters.map((g, idx) => {
            const y = topY + 8 + g.yRatio * (oceanH * 0.84);
            const shimmer = ambientEnabled
              ? 0.62 + 0.38 * Math.sin(t * 2.1 + g.phase)
              : 0.9;
            const driftX = ambientEnabled ? Math.sin(t * 0.7 + g.phase) * 9 : 0;
            const w = g.widthRatio * width * (0.88 + 0.14 * shimmer);
            return (
              <ellipse
                key={idx}
                cx={sunX + g.offsetX + driftX}
                cy={y}
                rx={w / 2}
                ry={g.height * 0.62}
                fill={palette.oceanHighlight}
                opacity={g.alpha * shimmer * 0.78}
              />
            );
          })}
        </g>

        {/* Bandas suaves de olas en profundidad */}
        <path
          d={buildWavePath(topY + oceanH * 0.42, 4.5, 1.5, t * 0.55)}
          fill={hexWithAlpha(palette.oceanMid, 0.48)}
        />
        <path
          d={buildWavePath(topY + oceanH * 0.61, 6.5, 1.35, t * 0.72 + 1.4)}
          fill={hexWithAlpha(palette.oceanNear, 0.58)}
        />
        <path
          d={buildWavePath(topY + oceanH * 0.74, 8, 1.15, t * 0.88 + 2.6)}
          fill={hexWithAlpha(palette.foam, 0.22 * Math.max(0.3, palette.sunVisibility + 0.2))}
        />
        <path
          d={buildWavePath(topY + oceanH * 0.765, 7, 1.15, t * 0.88 + 2.55)}
          fill={hexWithAlpha(palette.oceanNear, 0.88)}
        />
      </svg>
    </AbsoluteFill>
  );
};
