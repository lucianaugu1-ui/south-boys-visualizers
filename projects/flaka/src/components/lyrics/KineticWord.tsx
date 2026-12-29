import React from 'react';
import type {
  LayoutPreset,
  PalettePhase,
  WordCue,
} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';
import {easeOutQuart, smoothstep} from '../../../../../shared/utils/math';
import {getBeatPhase} from '../../../../../shared/utils/timelineEngine';
import {FONT_FAMILIES} from '../../config/theme';

interface KineticWordProps {
  cue: WordCue;
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  bpm: number;
  waveAmplitudePx?: number;
  staticOverride?: boolean;
}

export const KineticWord: React.FC<KineticWordProps> = ({
  cue,
  layout,
  palette,
  sec,
  bpm,
  waveAmplitudePx = 14,
  staticOverride = false,
}) => {
  const active =
    staticOverride || (sec >= cue.startSec - 0.05 && sec <= cue.endSec + 0.05);
  if (!active) return null;

  const t = sec - cue.startSec;
  const dur = cue.endSec - cue.startSec;

  // ── Duraciones de fade ────────────────────────────────────────────────────
  const inDur  = cue.emphasis ? 0.70 : 0.42;
  const outDur = cue.emphasis ? 0.65 : 0.50;

  const rawIn  = staticOverride ? 1 : easeOutQuart(Math.min(1, t / inDur));
  const rawOut = staticOverride ? 1 : 1 - smoothstep(dur - outDur, dur, t);
  const opacity = Math.max(0, Math.min(1, rawIn * rawOut));
  if (opacity <= 0.01) return null;

  // ── Layout ────────────────────────────────────────────────────────────────
  const isHorizontal = layout.format === 'horizontal';
  const pos =
    (isHorizontal && cue.positionHorizontal
      ? cue.positionHorizontal
      : cue.position) ?? {x: 0.5, y: 0.35};
  const scaleMod =
    (isHorizontal && cue.scaleHorizontal ? cue.scaleHorizontal : cue.scale) ?? 1;

  // ── Tamaño de fuente ───────────────────────────────────────────────────────
  const charCount = cue.text.length;
  const autoHeroPx =
    charCount <= 4  ? 112 :
    charCount <= 6  ? 84  :
    charCount <= 8  ? 70  :
    charCount <= 12 ? 60  : 50;
  const basePx = cue.emphasis
    ? (isHorizontal ? autoHeroPx * 1.04 : autoHeroPx)
    : (isHorizontal ? 38 : 42);
  const fontSize = basePx * scaleMod * layout.typographyScale;

  const beatPhase = getBeatPhase(sec, bpm);
  const isDarkSky  = palette.starsOpacity > 0.3;
  const isWarm     = palette.sunVisibility > 0.5;

  // ── Colores ───────────────────────────────────────────────────────────────
  // CADERAS: dorado pulsante al BPM
  const isCADERAS = cue.text === 'CADERAS' && cue.effect === 'wave';
  const caderasPulse = isCADERAS
    ? 0.75 + 0.25 * Math.sin(beatPhase * Math.PI * 2)
    : 1;
  const baseColor = cue.emphasis
    ? (isDarkSky ? palette.textAccent : isWarm ? '#FFE082' : palette.textPrimary)
    : hexWithAlpha(palette.textPrimary, 0.92);
  const textColor = isCADERAS
    ? `rgba(255, ${Math.round(180 + caderasPulse * 60)}, 60, 1)`
    : baseColor;

  // Sombra dura tipo póster impreso (sin brillos ni sombras difusas)
  const textShadow = `3px 4px 0px ${palette.silhouette}`;

  // ── Transformaciones cinematográficas ─────────────────────────────────────

  // HERO — emerge desde abajo, sale hacia la cámara (zoom forward)
  const heroRiseY   = cue.emphasis && !staticOverride ? (1 - rawIn)  * 55 : 0;
  const heroZoomOut = cue.emphasis && !staticOverride ? 1 + (1 - rawOut) * 0.22 : 1;
  const heroScaleIn = cue.emphasis && !staticOverride ? 0.72 + rawIn * 0.28 : 1;
  const heroScale   = heroScaleIn * heroZoomOut;

  // BREEZE — entra desde derecha/izquierda alternando, sale dispersada
  const breezeDir   = cue.startSec % 2 < 1 ? 1 : -1;
  const breezeSlide = cue.effect === 'breeze' && !staticOverride
    ? (1 - rawIn) * 36 * breezeDir
    : 0;
  const disperseX   = cue.effect === 'breeze' && !staticOverride
    ? (1 - rawOut) * 28 * breezeDir
    : 0;

  // FADE DRIFT — cae suavemente desde arriba
  const driftY = cue.effect === 'fadeDrift' && !staticOverride
    ? (1 - rawIn) * 24
    : 0;

  // Escala final
  const totalScale = cue.emphasis ? heroScale : 1;
  const translateX = breezeSlide + disperseX;
  const translateY = heroRiseY + driftY;

  // ── Sin caja de fondo para frases secundarias ───────────────────────────
  const pillBg      = 'transparent';
  const pillPad     = '0';
  const pillRadius  = '0';
  const pillBlur    = undefined;

  // ── Wave letters (CADERAS) ────────────────────────────────────────────────
  const renderWaveLetters = () => {
    const chars = Array.from(cue.text);
    const renderTextWithVisibleAccents = () => {
    if (cue.text === 'CAMANÁ') {
      return (
        <span style={{display: 'inline-block'}}>
          CAMAN
          <span style={{position: 'relative', display: 'inline-block'}}>
            A
            <span
              style={{
                position: 'absolute',
                left: '58%',
                top: '-0.25em',
                transform: 'translateX(-50%) rotate(22deg)',
                width: '0.16em',
                height: '0.32em',
                borderRadius: '0.07em',
                backgroundColor: textColor,
                boxShadow: `3px 4px 0px ${palette.silhouette}`,
              }}
            />
          </span>
        </span>
      );
    }
    return cue.text;
  };

  return (
      <span style={{display: 'inline-flex', alignItems: 'baseline'}}>
        {chars.map((char, idx) => {
          const phase = beatPhase * 1.4 - idx * 0.58;
          const dy  = staticOverride ? 0 : Math.sin(phase) * waveAmplitudePx;
          const rot = staticOverride ? 0 : Math.cos(phase) * 4.2;
          // Cada letra pulsa levemente en escala al ritmo
          const sc  = staticOverride ? 1 : 0.94 + 0.06 * Math.sin(phase + idx * 0.3);
          const renderTextWithVisibleAccents = () => {
    if (cue.text === 'CAMANÁ') {
      return (
        <span style={{display: 'inline-block'}}>
          CAMAN
          <span style={{position: 'relative', display: 'inline-block'}}>
            A
            <span
              style={{
                position: 'absolute',
                left: '58%',
                top: '-0.25em',
                transform: 'translateX(-50%) rotate(22deg)',
                width: '0.16em',
                height: '0.32em',
                borderRadius: '0.07em',
                backgroundColor: textColor,
                boxShadow: `3px 4px 0px ${palette.silhouette}`,
              }}
            />
          </span>
        </span>
      );
    }
    return cue.text;
  };

  return (
            <span
              key={idx}
              style={{
                display: 'inline-block',
                transform: `translateY(${dy.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`,
                transformOrigin: '50% 80%',
                color: textColor,
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          );
        })}
      </span>
    );
  };

  const renderTextWithVisibleAccents = () => {
    if (cue.text === 'CAMANÁ') {
      return (
        <span style={{display: 'inline-block'}}>
          CAMAN
          <span style={{position: 'relative', display: 'inline-block'}}>
            A
            <span
              style={{
                position: 'absolute',
                left: '58%',
                top: '-0.25em',
                transform: 'translateX(-50%) rotate(22deg)',
                width: '0.16em',
                height: '0.32em',
                borderRadius: '0.07em',
                backgroundColor: textColor,
                boxShadow: `3px 4px 0px ${palette.silhouette}`,
              }}
            />
          </span>
        </span>
      );
    }
    return cue.text;
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: `${pos.x * 100}%`,
        top:  `${pos.y * 100}%`,
        transform: `translate(-50%, -50%) translate(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px) scale(${totalScale.toFixed(4)})`,
        fontFamily: FONT_FAMILIES.hero,
        fontSize,
        fontWeight: 400,
        letterSpacing: cue.letterSpacing ?? (cue.emphasis ? '0.03em' : '0.015em'),
        lineHeight: 1.02,
        padding: pillPad,
        borderRadius: pillRadius,
        backgroundColor: pillBg,
        backdropFilter: pillBlur,
        WebkitBackdropFilter: pillBlur,
        color: textColor,
        opacity,
        whiteSpace: 'nowrap',
        textAlign: 'center',
        textShadow,
        pointerEvents: 'none',
        userSelect: 'none',
        WebkitTextStroke: cue.emphasis
          ? `0.6px ${hexWithAlpha(palette.silhouette, 0.5)}`
          : undefined,
      }}
    >
      {cue.effect === 'wave' ? renderWaveLetters() : renderTextWithVisibleAccents()}
    </div>
  );
};
