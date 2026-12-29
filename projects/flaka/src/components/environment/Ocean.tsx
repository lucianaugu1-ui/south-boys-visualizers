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
          <filter id="flaka-ocean-brush" x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.009 0.04" numOctaves="3" seed="31" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="flaka-glitter-brush" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves="3" seed="31" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        {/* 3 zonas amplias de color en el mar con borde de pincel suave */}
        <rect x={-10} y={topY} width={width + 20} height={oceanH + 60} fill={palette.oceanFar} />
        <g filter="url(#flaka-ocean-brush)">
          <path
            d={`M -20 ${topY + oceanH * 0.35}
                Q ${width * 0.3} ${topY + oceanH * 0.31}, ${width * 0.65} ${topY + oceanH * 0.38}
                T ${width + 20} ${topY + oceanH * 0.34}
                L ${width + 20} ${topY + oceanH + 60} L -20 ${topY + oceanH + 60} Z`}
            fill={palette.oceanMid}
          />
          <path
            d={`M -20 ${topY + oceanH * 0.68}
                Q ${width * 0.35} ${topY + oceanH * 0.72}, ${width * 0.72} ${topY + oceanH * 0.65}
                T ${width + 20} ${topY + oceanH * 0.70}
                L ${width + 20} ${topY + oceanH + 60} L -20 ${topY + oceanH + 60} Z`}
            fill={palette.oceanNear}
          />
        </g>

        {/* Línea nítida del horizonte en crema */}
        <line
          x1={0}
          y1={topY + 1}
          x2={width}
          y2={topY + 1}
          stroke={palette.sunCore}
          strokeWidth={2.5}
          opacity={0.75 * Math.max(0.2, palette.sunVisibility)}
        />

        {/* Reflejos solares en pinceladas horizontales nítidas (sin blur) */}
        <g
          opacity={Math.max(0.18, palette.sunVisibility) * 0.94}
          filter="url(#flaka-glitter-brush)"
        >
          {glitters.map((g, idx) => {
            const y = topY + 8 + g.yRatio * (oceanH * 0.84);
            const shimmer = ambientEnabled
              ? 0.65 + 0.35 * Math.sin(t * 2.1 + g.phase)
              : 0.9;
            const driftX = ambientEnabled ? Math.sin(t * 0.7 + g.phase) * 9 : 0;
            const w = g.widthRatio * width * (0.9 + 0.16 * shimmer);
            const h = Math.max(2.5, g.height * 0.95);
            const x = sunX + g.offsetX + driftX - w / 2;
            const strokeColor = idx % 3 === 0 ? palette.foam : palette.oceanHighlight;
            return (
              <rect
                key={idx}
                x={x}
                y={y - h / 2}
                width={w}
                height={h}
                rx={h / 2}
                fill={strokeColor}
                opacity={Math.min(1, g.alpha * shimmer * 0.92)}
              />
            );
          })}
        </g>

        {/* Bandas planas de olas pintadas */}
        <g filter="url(#flaka-ocean-brush)">
          <path
            d={buildWavePath(topY + oceanH * 0.42, 4.5, 1.5, t * 0.55)}
            fill={palette.oceanMid}
            opacity={0.82}
          />
          <path
            d={buildWavePath(topY + oceanH * 0.61, 6.5, 1.35, t * 0.72 + 1.4)}
            fill={palette.oceanNear}
            opacity={0.88}
          />
          <path
            d={buildWavePath(topY + oceanH * 0.74, 8, 1.15, t * 0.88 + 2.6)}
            fill={palette.foam}
            opacity={0.52 * Math.max(0.3, palette.sunVisibility + 0.2)}
          />
          <path
            d={buildWavePath(topY + oceanH * 0.765, 7, 1.15, t * 0.88 + 2.55)}
            fill={palette.oceanNear}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
