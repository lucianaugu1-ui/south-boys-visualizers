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

// ─── Ciclo de pose ────────────────────────────────────────────────────────────
const CYCLE = 5.1;
const PHASE_REST_END   = 2.2; // 0 → 2.2 s : descansa
const PHASE_SMOKE_END  = 3.4; // 2.2 → 3.4 s : fuma
// 3.4 → 5.1 s : vuelve a descansar + bocanada

// ─── Alineación entre ambas imágenes ─────────────────────────────────────────
// Ambas son 1024×1024, misma escala y translate.
const SMOKE_SCALE  = 0.753;
const SMOKE_TX     = 25.7;
const SMOKE_TY     = -3.1;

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

  // ── Fase del ciclo ────────────────────────────────────────────────────────
  const cycleT = sec % CYCLE;
  const isSmoking  = cycleT >= PHASE_REST_END && cycleT < PHASE_SMOKE_END;
  const isPuffing  = cycleT >= PHASE_SMOKE_END; // bocanada
  const puffT      = isPuffing ? (cycleT - PHASE_SMOKE_END) / (CYCLE - PHASE_SMOKE_END) : 0;

  // ── Cigarro en mano (pose descanso): coordenadas del apoyabrazos ──────────
  const handX = px + 0.118 * imgSize;
  const handY = py - 0.058 * imgSize + breathY;

  const cigLen   = 32 * chairScale;
  const cigAngle = -38;
  const cigRad   = (cigAngle * Math.PI) / 180;
  const cigTipX  = handX + Math.cos(cigRad) * cigLen;
  const cigTipY  = handY + Math.sin(cigRad) * cigLen;
  const cigMidX  = handX + Math.cos(cigRad) * cigLen * 0.3;
  const cigMidY  = handY + Math.sin(cigRad) * cigLen * 0.3;

  // ── Cigarro en boca (pose fumando) ───────────────────────────────────────
  // Ambas imágenes son 1024×1024 con scale=0.753 y translate(25.7, -3.1).
  // El PNG renderizado mide imgSize*0.753 px dentro del div.
  // La esquina superior izquierda del PNG dentro del div:
  //   offsetX = imgSize*(1-0.753)/2 + SMOKE_TX
  //   offsetY = imgSize*(1-0.753)/2 + SMOKE_TY
  // Coordenadas absolutas del div: left = px - imgSize*0.46, top = py - imgSize*0.67
  // La boca en protagonist-fumando.png está en ~38% X, ~27% Y del PNG.
  const renderedPngSize = imgSize * SMOKE_SCALE;           // tamaño del PNG en pantalla
  const pngOffsetX = imgSize * (1 - SMOKE_SCALE) / 2 + SMOKE_TX;
  const pngOffsetY = imgSize * (1 - SMOKE_SCALE) / 2 + SMOKE_TY;
  const imgLeft    = px - imgSize * 0.46;
  const imgTop     = py - imgSize * 0.67 + breathY;
  // Fracción dentro del PNG donde están los dedos/boca (calibrado visualmente)
  const mouthFracX = 0.38;
  const mouthFracY = 0.27;
  const mouthX = imgLeft + pngOffsetX + mouthFracX * renderedPngSize;
  const mouthY = imgTop  + pngOffsetY + mouthFracY * renderedPngSize;

  // Cigarro sale desde la boca hacia la derecha, levemente hacia arriba (-10°)
  const mCigLen   = 30 * chairScale;
  const mCigAngle = -10;
  const mCigRad   = (mCigAngle * Math.PI) / 180;
  const mCigTipX  = mouthX + Math.cos(mCigRad) * mCigLen;
  const mCigTipY  = mouthY + Math.sin(mCigRad) * mCigLen;
  const mCigMidX  = mouthX + Math.cos(mCigRad) * mCigLen * 0.3;
  const mCigMidY  = mouthY + Math.sin(mCigRad) * mCigLen * 0.3;

  // ── Brasa ─────────────────────────────────────────────────────────────────
  const emberBase  = ambientEnabled ? 0.65 + 0.35 * Math.pow(0.5 + 0.5 * Math.sin(sec * 0.9), 4) : 0.9;
  const emberPulse = isSmoking ? Math.min(1, emberBase * 1.55) : emberBase; // más brillante al fumar

  // ── Bocanada: gestionada por SmokeCanvas ─────────────────────────────────

  const rimC  = '#FFB35C';
  const rimC2 = '#FFB35C';

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>

      {/* ── Silla de playa — parte trasera ── */}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}
        style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${px} ${py}) scale(${chairScale})`}>
          <g strokeLinecap="round" strokeLinejoin="round">
            <path d="M -134 -126 L -48 48" stroke="#140D11" strokeWidth={13} />
            <path d="M -42 -152 L 42 28"   stroke="#140D11" strokeWidth={13} />
            <path d="M -38 -150 L 44 26"   stroke={rimC}    strokeWidth={2.8} />
            <path d="M -130 -118 L -42 -146 L 40 -22 L 92 10 L -40 16 Z"
              fill="#191016" opacity={0.95} />
            <path d="M -140 -124 L -36 -154" stroke="#140D11" strokeWidth={11} />
            <path d="M -136 -126 L -36 -155" stroke={rimC2}   strokeWidth={2.6} />
            <path d="M -60 48 L 86 -14"  stroke="#140D11" strokeWidth={12} />
            <path d="M 18 -22 L 106 46"  stroke="#140D11" strokeWidth={12} />
            <path d="M 22 -20 L 108 44"  stroke={rimC}    strokeWidth={2.6} />
          </g>
        </g>
      </svg>

      {/* ── Imagen del protagonista (pose descanso) ── */}
      {!isSmoking && (
        <div
          style={{
            position: 'absolute',
            left: px - imgSize * 0.46,
            top:  py - imgSize * 0.67 + breathY,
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
            ].filter(Boolean).join(' '),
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
              scale: 0.753,
            }}
          />
        </div>
      )}

      {/* ── Imagen del protagonista (pose fumando) ── */}
      {isSmoking && (
        <div
          style={{
            position: 'absolute',
            left: px - imgSize * 0.46,
            top:  py - imgSize * 0.67 + breathY,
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
            ].filter(Boolean).join(' '),
          }}
        >
          <Img
            src={staticFile('images/protagonist-fumando.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block',
              translate: `${SMOKE_TX}px ${SMOKE_TY}px`,
              scale: SMOKE_SCALE,
            }}
          />
        </div>
      )}

      {/* ── Silla — apoyabrazos frontal + mano/cigarro ── */}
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

        {/* ── POSE DESCANSO: mano SVG + cigarro en la mano ── */}
        {!isSmoking && (
          <g transform={`translate(0 ${breathY.toFixed(2)})`}>
            {/* Palma */}
            <ellipse cx={handX - 4} cy={handY + 6}
              rx={14 * chairScale} ry={10 * chairScale}
              fill={palette.silhouette} />
            {/* Dedo índice */}
            <path
              d={`M ${(handX - 10 * chairScale).toFixed(1)} ${(handY + 2).toFixed(1)}
                  Q ${(handX - 2 * chairScale).toFixed(1)} ${(handY - 8 * chairScale).toFixed(1)}
                    ${(handX + 8 * chairScale).toFixed(1)} ${(handY - 5 * chairScale).toFixed(1)}`}
              fill="none" stroke={palette.silhouette}
              strokeWidth={8 * chairScale} strokeLinecap="round" />
            <path
              d={`M ${(handX - 10 * chairScale).toFixed(1)} ${(handY + 2).toFixed(1)}
                  Q ${(handX - 2 * chairScale).toFixed(1)} ${(handY - 8 * chairScale).toFixed(1)}
                    ${(handX + 8 * chairScale).toFixed(1)} ${(handY - 5 * chairScale).toFixed(1)}`}
              fill="none" stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.45)}
              strokeWidth={1.5} strokeLinecap="round" />
            {/* Dedo medio */}
            <path
              d={`M ${(handX - 8 * chairScale).toFixed(1)} ${(handY + 8).toFixed(1)}
                  Q ${(handX + 1 * chairScale).toFixed(1)} ${(handY + 0).toFixed(1)}
                    ${(handX + 10 * chairScale).toFixed(1)} ${(handY + 2).toFixed(1)}`}
              fill="none" stroke={palette.silhouette}
              strokeWidth={8 * chairScale} strokeLinecap="round" />
            <path
              d={`M ${(handX - 8 * chairScale).toFixed(1)} ${(handY + 8).toFixed(1)}
                  Q ${(handX + 1 * chairScale).toFixed(1)} ${(handY + 0).toFixed(1)}
                    ${(handX + 10 * chairScale).toFixed(1)} ${(handY + 2).toFixed(1)}`}
              fill="none" stroke={hexWithAlpha(palette.rimLight, palette.rimOpacity * 0.35)}
              strokeWidth={1.2} strokeLinecap="round" />
            {/* Cigarro en mano */}
            <line x1={handX.toFixed(1)} y1={handY.toFixed(1)}
              x2={cigTipX.toFixed(1)} y2={cigTipY.toFixed(1)}
              stroke="#EDE4D4" strokeWidth={3.8 * chairScale} strokeLinecap="round" opacity={0.95} />
            <line x1={handX.toFixed(1)} y1={handY.toFixed(1)}
              x2={cigMidX.toFixed(1)} y2={cigMidY.toFixed(1)}
              stroke="#B87840" strokeWidth={3.8 * chairScale} strokeLinecap="round" opacity={0.9} />
            <circle cx={cigMidX.toFixed(1)} cy={cigMidY.toFixed(1)}
              r={2.5 * chairScale} fill="#D4A060" opacity={0.85} />
            {/* Brasa */}
            <circle cx={cigTipX} cy={cigTipY} r={4.2}
              fill="#FFF2BA" opacity={emberPulse} />
            <circle cx={cigTipX} cy={cigTipY} r={6.5}
              fill="none" stroke="#F28824" strokeWidth={2} opacity={emberPulse * 0.85} />
            {ambientEnabled && (
              <circle
                cx={cigTipX + Math.cos(sec * 3.1) * 8}
                cy={cigTipY + Math.sin(sec * 2.7) * 6 - 4}
                r={1.4} fill="#FFD060" opacity={0.55 * emberPulse} />
            )}
          </g>
        )}

        {/* ── POSE FUMANDO: cigarro en la boca, brasa intensa ── */}
        {isSmoking && (
          <g transform={`translate(0 ${breathY.toFixed(2)})`}>
            {/* Cigarro en boca */}
            <line x1={mouthX.toFixed(1)} y1={mouthY.toFixed(1)}
              x2={mCigTipX.toFixed(1)} y2={mCigTipY.toFixed(1)}
              stroke="#EDE4D4" strokeWidth={3.8 * chairScale} strokeLinecap="round" opacity={0.95} />
            <line x1={mouthX.toFixed(1)} y1={mouthY.toFixed(1)}
              x2={mCigMidX.toFixed(1)} y2={mCigMidY.toFixed(1)}
              stroke="#B87840" strokeWidth={3.8 * chairScale} strokeLinecap="round" opacity={0.9} />
            <circle cx={mCigMidX.toFixed(1)} cy={mCigMidY.toFixed(1)}
              r={2.5 * chairScale} fill="#D4A060" opacity={0.85} />
            {/* Brasa brillante */}
            <circle cx={mCigTipX} cy={mCigTipY} r={5.5}
              fill="#FFF2BA" opacity={emberPulse} />
            <circle cx={mCigTipX} cy={mCigTipY} r={9}
              fill="none" stroke="#F28824" strokeWidth={2.8} opacity={emberPulse * 0.9} />
            <circle cx={mCigTipX} cy={mCigTipY} r={14}
              fill="none" stroke="#E85D24" strokeWidth={1.5} opacity={emberPulse * 0.5} />
            {ambientEnabled && (
              <circle
                cx={mCigTipX + Math.cos(sec * 3.1) * 8}
                cy={mCigTipY + Math.sin(sec * 2.7) * 6 - 4}
                r={1.8} fill="#FFD060" opacity={0.65 * emberPulse} />
            )}
          </g>
        )}

        {/* ── BOCANADA: gestionada por SmokeCanvas.tsx ── */}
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
  const cigLen   = 32 * chairScale;
  const cigAngle = -38;
  const cigRad   = (cigAngle * Math.PI) / 180;
  const base     = getCigaretteBaseCoords(layout);
  return {
    x: base.x + Math.cos(cigRad) * cigLen,
    y: base.y + Math.sin(cigRad) * cigLen,
  };
}

/**
 * Coordenadas de la punta del cigarro en la boca (pose fumando).
 * Usa los mismos parámetros de layout que el componente Protagonist.
 */
export function getMouthCigTipCoords(layout: LayoutPreset): {x: number; y: number} {
  const isVertical   = layout.format === 'vertical';
  const chairScale   = layout.protagonistBase.scale * (isVertical ? 1.18 : 1.02);
  const imgSize      = 480 * chairScale;
  const SMOKE_SCALE  = 0.753;
  const SMOKE_TX     = 25.7;
  const SMOKE_TY     = -3.1;
  const px           = layout.protagonistBase.x * layout.width;
  const py           = layout.protagonistBase.y * layout.height;

  // Mismo cálculo que mouthX/Y en el componente
  const renderedPngSize = imgSize * SMOKE_SCALE;
  const pngOffsetX      = imgSize * (1 - SMOKE_SCALE) / 2 + SMOKE_TX;
  const pngOffsetY      = imgSize * (1 - SMOKE_SCALE) / 2 + SMOKE_TY;
  const imgLeft         = px - imgSize * 0.46;
  const imgTop          = py - imgSize * 0.67;

  const mouthX = imgLeft + pngOffsetX + 0.38 * renderedPngSize;
  const mouthY = imgTop  + pngOffsetY + 0.27 * renderedPngSize;

  // Punta del cigarro en boca: +30px a -10°
  const mCigLen   = 30 * chairScale;
  const mCigAngle = -10;
  const mCigRad   = (mCigAngle * Math.PI) / 180;
  return {
    x: mouthX + Math.cos(mCigRad) * mCigLen,
    y: mouthY + Math.sin(mCigRad) * mCigLen,
  };
}
