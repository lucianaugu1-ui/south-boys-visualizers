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
          <linearGradient id="flaka-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.skyTop} />
            <stop offset="46%" stopColor={palette.skyMid} />
            <stop offset="86%" stopColor={palette.skyHorizon} />
            <stop offset="100%" stopColor={palette.skyGlow} />
          </linearGradient>

          <radialGradient
            id="flaka-sky-sunwash"
            cx={`${sunCenter.x * 100}%`}
            cy={`${(horizonY - 0.06) * 100}%`}
            r="68%"
          >
            <stop offset="0%" stopColor={palette.skyGlow} stopOpacity="0.68" />
            <stop offset="38%" stopColor={palette.sunOuter} stopOpacity="0.28" />
            <stop offset="100%" stopColor={palette.skyTop} stopOpacity="0" />
          </radialGradient>

          <filter id="flaka-cloud-soft" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="7" />
          </filter>

          <linearGradient id="flaka-cloud-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.cloudShadow} stopOpacity="0.78" />
            <stop offset="68%" stopColor={palette.cloudShadow} stopOpacity="0.38" />
            <stop offset="100%" stopColor={palette.cloudLight} stopOpacity="0.92" />
          </linearGradient>
        </defs>

        {/* Fondo celeste hasta justo debajo del horizonte */}
        <rect x={0} y={0} width={width} height={horizonPx + 8} fill="url(#flaka-sky-grad)" />
        <rect x={0} y={0} width={width} height={horizonPx + 8} fill="url(#flaka-sky-sunwash)" />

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

        {/* Bandas sutiles de nubes cinematográficas */}
        <g filter="url(#flaka-cloud-soft)">
          {clouds.map((c) => {
            const drift = ambientEnabled ? ((sec * c.speed) % (width * 1.45)) - width * 0.22 : 0;
            const cx = ambientEnabled
              ? ((c.x + drift + width * 1.4) % (width * 1.45)) - width * 0.22
              : c.x;
            return (
              <g key={c.id} opacity={c.opacity}>
                {/* Base alargada iluminada por debajo */}
                <ellipse
                  cx={cx}
                  cy={c.y + c.ry * 0.45}
                  rx={c.rx * 1.05}
                  ry={c.ry * 0.7}
                  fill={hexWithAlpha(palette.cloudLight, 0.72)}
                />
                {c.puffs.map((p, i) => (
                  <ellipse
                    key={i}
                    cx={cx + p.dx * c.rx}
                    cy={c.y + p.dy * c.ry * 1.9}
                    rx={c.rx * 0.46 * p.r}
                    ry={c.ry * 1.25 * p.r}
                    fill="url(#flaka-cloud-body)"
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
