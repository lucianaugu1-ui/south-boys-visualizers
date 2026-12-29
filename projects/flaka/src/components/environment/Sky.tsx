import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';
import {mulberry32} from '../../../../../shared/utils/math';

interface SkyProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  baseAlpha: number;
}

interface CloudSpec {
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  speed: number;
  opacity: number;
  puffs: Array<{dx: number; dy: number; r: number}>;
}

/**
 * Capa 01 — Cielo: degradados cálidos de atardecer, nubes estratificadas
 * con borde retroiluminado y campo de estrellas determinista para la noche.
 */
export const Sky: React.FC<SkyProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
}) => {
  const {width, height, horizonY, sunCenter} = layout;
  const horizonPx = horizonY * height;

  const stars = useMemo<Star[]>(() => {
    const rand = mulberry32(202607);
    const list: Star[] = [];
    for (let i = 0; i < 85; i++) {
      list.push({
        x: rand() * width,
        y: rand() * (horizonPx * 0.78),
        r: 0.7 + rand() * 1.9,
        phase: rand() * Math.PI * 2,
        baseAlpha: 0.35 + rand() * 0.65,
      });
    }
    return list;
  }, [width, horizonPx]);

  const clouds = useMemo<CloudSpec[]>(
    () => [
      {
        id: 'cloud-upper-left',
        x: width * 0.22,
        y: height * 0.19,
        rx: width * 0.25,
        ry: height * 0.017,
        speed: 4.5,
        opacity: 0.42,
        puffs: [
          {dx: -0.52, dy: 0.15, r: 0.55},
          {dx: -0.18, dy: -0.2, r: 0.85},
          {dx: 0.2, dy: -0.08, r: 0.7},
          {dx: 0.56, dy: 0.22, r: 0.48},
        ],
      },
      {
        id: 'cloud-mid-right',
        x: width * 0.76,
        y: height * 0.28,
        rx: width * 0.28,
        ry: height * 0.019,
        speed: 6.2,
        opacity: 0.54,
        puffs: [
          {dx: -0.55, dy: 0.18, r: 0.52},
          {dx: -0.2, dy: -0.18, r: 0.78},
          {dx: 0.16, dy: -0.25, r: 0.92},
          {dx: 0.52, dy: 0.12, r: 0.6},
        ],
      },
      {
        id: 'cloud-band-low-left',
        x: width * 0.28,
        y: height * 0.39,
        rx: width * 0.32,
        ry: height * 0.013,
        speed: 8.1,
        opacity: 0.58,
        puffs: [
          {dx: -0.62, dy: 0.2, r: 0.48},
          {dx: -0.25, dy: -0.14, r: 0.72},
          {dx: 0.15, dy: -0.05, r: 0.66},
          {dx: 0.58, dy: 0.22, r: 0.5},
        ],
      },
      {
        id: 'cloud-horizon-wisps',
        x: width * 0.72,
        y: height * 0.435,
        rx: width * 0.36,
        ry: height * 0.01,
        speed: 10.4,
        opacity: 0.48,
        puffs: [
          {dx: -0.6, dy: 0.1, r: 0.42},
          {dx: -0.18, dy: -0.1, r: 0.65},
          {dx: 0.26, dy: -0.08, r: 0.68},
          {dx: 0.62, dy: 0.12, r: 0.45},
        ],
      },
    ],
    [width, height],
  );

  return (
    <AbsoluteFill>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{display: 'block'}}
      >
        <defs>
          <filter id="flaka-sky-brush" x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.035" numOctaves="3" seed="17" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        {/* 3 zonas amplias de color con borde de pincel suave (sin franjas rectas) */}
        <rect x={-10} y={-10} width={width + 20} height={horizonPx + 20} fill={palette.skyTop} />
        <g filter="url(#flaka-sky-brush)">
          <path
            d={`M -20 ${horizonPx * 0.30}
                Q ${width * 0.32} ${horizonPx * 0.25}, ${width * 0.65} ${horizonPx * 0.33}
                T ${width + 20} ${horizonPx * 0.28}
                L ${width + 20} ${horizonPx + 20} L -20 ${horizonPx + 20} Z`}
            fill={palette.skyMid}
          />
          <path
            d={`M -20 ${horizonPx * 0.65}
                Q ${width * 0.35} ${horizonPx * 0.69}, ${width * 0.7} ${horizonPx * 0.61}
                T ${width + 20} ${horizonPx * 0.66}
                L ${width + 20} ${horizonPx + 20} L -20 ${horizonPx + 20} Z`}
            fill={palette.skyHorizon}
          />
        </g>

        {/* Estrellas (visibles en crepúsculo y noche) */}
        {palette.starsOpacity > 0.01 && (
          <g opacity={palette.starsOpacity}>
            {stars.map((s, idx) => {
              const twinkle = ambientEnabled
                ? 0.65 + 0.35 * Math.sin(sec * 1.9 + s.phase)
                : 0.9;
              return (
                <circle
                  key={idx}
                  cx={s.x}
                  cy={s.y}
                  r={s.r}
                  fill="#FFF7E4"
                  opacity={s.baseAlpha * twinkle}
                />
              );
            })}
          </g>
        )}

        {/* Pinceladas planas de nubes sin desenfoque */}
        <g filter="url(#flaka-sky-brush)">
          {clouds.map((c) => {
            const drift = ambientEnabled ? ((sec * c.speed) % (width * 1.45)) - width * 0.22 : 0;
            const cx = ambientEnabled
              ? ((c.x + drift + width * 1.4) % (width * 1.45)) - width * 0.22
              : c.x;
            return (
              <g key={c.id} opacity={Math.min(0.85, c.opacity + 0.15)}>
                <rect
                  x={cx - c.rx * 0.95}
                  y={c.y}
                  width={c.rx * 1.9}
                  height={Math.max(6, c.ry * 0.55)}
                  rx={4}
                  fill={palette.cloudLight}
                />
                {c.puffs.map((p, i) => (
                  <rect
                    key={i}
                    x={cx + p.dx * c.rx - c.rx * 0.36 * p.r}
                    y={c.y + p.dy * c.ry * 1.2 - c.ry * 0.45 * p.r}
                    width={c.rx * 0.72 * p.r}
                    height={Math.max(5, c.ry * 0.9 * p.r)}
                    rx={3}
                    fill={palette.cloudShadow}
                    opacity={0.55}
                  />
                ))}
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
