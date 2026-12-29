import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';

interface ProtagonistProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
  headTurnDeg?: number;
}

export const Protagonist: React.FC<ProtagonistProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
  headTurnDeg = 0,
}) => {
  const {width, height, protagonistBase} = layout;
  const isVertical = layout.format === 'vertical';

  const px = protagonistBase.x * width;
  const py = protagonistBase.y * height;
  const chairScale = protagonistBase.scale * (isVertical ? 1.18 : 1.02);

  const breathY = ambientEnabled ? Math.sin(sec * 1.15) * 1.8 : 0;
  const subtleTilt = headTurnDeg * 0.25;
  const imgSize = 480 * chairScale;

  // Coordenadas de la mano y el cigarrillo
  const handX = px + 0.118 * imgSize;
  const handY = py - 0.058 * imgSize + breathY;

  // Cigarrillo: desde los dedos hacia arriba-derecha
  const cigLen = 32 * chairScale;
  const cigAngle = -38; // grados
  const cigRad = (cigAngle * Math.PI) / 180;
  const cigTipX = handX + Math.cos(cigRad) * cigLen;
  const cigTipY = handY + Math.sin(cigRad) * cigLen;
  const cigMidX = handX + Math.cos(cigRad) * cigLen * 0.3;
  const cigMidY = handY + Math.sin(cigRad) * cigLen * 0.3;

  const emberPulse = ambientEnabled
    ? 0.65 + 0.35 * Math.pow(0.5 + 0.5 * Math.sin(sec * 0.9), 4)
    : 0.9;

  const rimC = '#FFB35C';
  const rimC2 = '#FFB35C';

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>

      {/* ── Silla de playa — parte trasera (sin óvalo negro de sombra) ── */}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${px} ${py}) scale(${chairScale})`}>
          <g strokeLinecap="round" strokeLinejoin="round">
            <path d="M -134 -126 L -48 48" stroke="#140D11" strokeWidth={13} />
            <path d="M -42 -152 L 42 28"  stroke="#140D11" strokeWidth={13} />
            <path d="M -38 -150 L 44 26"  stroke={rimC} strokeWidth={2.8} />
            <path d="M -130 -118 L -42 -146 L 40 -22 L 92 10 L -40 16 Z"
              fill="#191016" opacity={0.95} />
            <path d="M -140 -124 L -36 -154" stroke="#140D11" strokeWidth={11} />
            <path d="M -136 -126 L -36 -155" stroke={rimC2} strokeWidth={2.6} />
            <path d="M -60 48 L 86 -14"  stroke="#140D11" strokeWidth={12} />
            <path d="M 18 -22 L 106 46"  stroke="#140D11" strokeWidth={12} />
            <path d="M 22 -20 L 108 44"  stroke={rimC} strokeWidth={2.6} />
          </g>
        </g>
      </svg>

      {/* ── Imagen del protagonista (con contorno naranja claro, misma forma y pose) ── */}
      <div
        style={{
          position: 'absolute',
          left: px - imgSize * 0.46,
          top: py - imgSize * 0.67 + breathY,
          width: imgSize,
          height: imgSize,
          transform: `rotate(${subtleTilt.toFixed(2)}deg)`,
          transformOrigin: '50% 60%',
          filter: [
            'drop-shadow(2px 0 0 #FFB35C)',
            'drop-shadow(-2px 0 0 #FFB35C)',
            'drop-shadow(0 -2px 0 #FFB35C)',
            palette.starsOpacity > 0.35
              ? `brightness(${(1 - palette.starsOpacity * 0.25).toFixed(2)})`
              : '',
          ]
            .filter(Boolean)
            .join(' '),
        }}
      >
        <Img
          src={staticFile('images/protagonist.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
            translate: '25.7px -3.1px',
            scale: 0.753
          }}
        />
      </div>

      {/* ── Silla — apoyabrazos frontal + mano + cigarrillo ── */}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="flaka-ember-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#FFF0BA" stopOpacity={emberPulse} />
            <stop offset="38%"  stopColor="#FF9429" stopOpacity={emberPulse * 0.72} />
            <stop offset="100%" stopColor="#E85D24" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Apoyabrazos */}
        <g transform={`translate(${px} ${py}) scale(${chairScale})`} strokeLinecap="round">
          <path d="M -52 -42 L 76 -26" stroke="#140D11" strokeWidth={11} />
          <path d="M -50 -44 L 76 -28" stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.56)} strokeWidth={2} />
          <path d="M 68 -26 L 92 44"   stroke="#140D11" strokeWidth={10} />
        </g>

        {/* ── Mano derecha sosteniendo el cigarrillo ── */}
        <g transform={`translate(0 ${breathY.toFixed(2)})`}>

          {/* Palma de la mano — silueta oscura pequeña */}
          <ellipse
            cx={handX - 4}
            cy={handY + 6}
            rx={14 * chairScale}
            ry={10 * chairScale}
            fill={palette.silhouette}
          />

          {/* Dedo índice — el que sujeta el cigarro por encima */}
          <path
            d={`M ${(handX - 10 * chairScale).toFixed(1)} ${(handY + 2).toFixed(1)}
                Q ${(handX - 2 * chairScale).toFixed(1)} ${(handY - 8 * chairScale).toFixed(1)}
                  ${(handX + 8 * chairScale).toFixed(1)} ${(handY - 5 * chairScale).toFixed(1)}`}
            fill="none"
            stroke={palette.silhouette}
            strokeWidth={8 * chairScale}
            strokeLinecap="round"
          />
          {/* Luz de borde en el dedo índice */}
          <path
            d={`M ${(handX - 10 * chairScale).toFixed(1)} ${(handY + 2).toFixed(1)}
                Q ${(handX - 2 * chairScale).toFixed(1)} ${(handY - 8 * chairScale).toFixed(1)}
                  ${(handX + 8 * chairScale).toFixed(1)} ${(handY - 5 * chairScale).toFixed(1)}`}
            fill="none"
            stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.45)}
            strokeWidth={1.5}
            strokeLinecap="round"
          />

          {/* Dedo medio — por debajo del cigarro */}
          <path
            d={`M ${(handX - 8 * chairScale).toFixed(1)} ${(handY + 8).toFixed(1)}
                Q ${(handX + 1 * chairScale).toFixed(1)} ${(handY + 0).toFixed(1)}
                  ${(handX + 10 * chairScale).toFixed(1)} ${(handY + 2).toFixed(1)}`}
            fill="none"
            stroke={palette.silhouette}
            strokeWidth={8 * chairScale}
            strokeLinecap="round"
          />
          <path
            d={`M ${(handX - 8 * chairScale).toFixed(1)} ${(handY + 8).toFixed(1)}
                Q ${(handX + 1 * chairScale).toFixed(1)} ${(handY + 0).toFixed(1)}
                  ${(handX + 10 * chairScale).toFixed(1)} ${(handY + 2).toFixed(1)}`}
            fill="none"
            stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.35)}
            strokeWidth={1.2}
            strokeLinecap="round"
          />

          {/* ── Cigarrillo entre los dedos ── */}
          {/* Cuerpo blanco cremoso */}
          <line
            x1={handX.toFixed(1)} y1={handY.toFixed(1)}
            x2={cigTipX.toFixed(1)} y2={cigTipY.toFixed(1)}
            stroke="#EDE4D4"
            strokeWidth={3.8 * chairScale}
            strokeLinecap="round"
            opacity={0.95}
          />
          {/* Filtro marrón — extremo de la boca */}
          <line
            x1={handX.toFixed(1)} y1={handY.toFixed(1)}
            x2={cigMidX.toFixed(1)} y2={cigMidY.toFixed(1)}
            stroke="#B87840"
            strokeWidth={3.8 * chairScale}
            strokeLinecap="round"
            opacity={0.9}
          />
          {/* Banda divisoria filtro/papel */}
          <circle
            cx={cigMidX.toFixed(1)} cy={cigMidY.toFixed(1)}
            r={2.5 * chairScale}
            fill="#D4A060"
            opacity={0.85}
          />

          {/* ── Brasa encendida (pintada plana, sin brillo difuso) ── */}
          <circle cx={cigTipX} cy={cigTipY} r={4.2}
            fill="#FFF2BA" opacity={emberPulse} />
          <circle cx={cigTipX} cy={cigTipY} r={6.5}
            fill="none" stroke="#F28824" strokeWidth={2}
            opacity={emberPulse * 0.85} />
          {/* Chispita aleatoria determinista */}
          {ambientEnabled && (
            <circle
              cx={cigTipX + Math.cos(sec * 3.1) * 8}
              cy={cigTipY + Math.sin(sec * 2.7) * 6 - 4}
              r={1.4}
              fill="#FFD060"
              opacity={0.55 * emberPulse}
            />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

function getCigaretteBaseCoords(layout: LayoutPreset): {x: number; y: number} {
  const isVertical = layout.format === 'vertical';
  const chairScale = layout.protagonistBase.scale * (isVertical ? 1.18 : 1.02);
  const imgSize = 480 * chairScale;
  return {
    x: layout.protagonistBase.x * layout.width + 0.118 * imgSize,
    y: layout.protagonistBase.y * layout.height - 0.058 * imgSize,
  };
}

export function getCigaretteTipCoords(layout: LayoutPreset): {x: number; y: number} {
  const isVertical = layout.format === 'vertical';
  const chairScale = layout.protagonistBase.scale * (isVertical ? 1.18 : 1.02);
  const cigLen = 32 * chairScale;
  const cigAngle = -38;
  const cigRad = (cigAngle * Math.PI) / 180;
  const base = getCigaretteBaseCoords(layout);
  return {
    x: base.x + Math.cos(cigRad) * cigLen,
    y: base.y + Math.sin(cigRad) * cigLen,
  };
}
