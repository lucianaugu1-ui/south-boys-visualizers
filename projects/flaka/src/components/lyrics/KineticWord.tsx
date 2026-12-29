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

  // ── Tamaño de fuente (Anton grande en principales, DeLatto en pequeñas) ──
  const charCount = cue.text.length;
  const autoHeroPx =
    charCount <= 4  ? 260 * 1.3 :  // +30% para palabras principales
    charCount <= 6  ? 230 * 1.3 :
    charCount <= 8  ? 175 * 1.3 :
    charCount <= 9  ? 155 * 1.3 : 142 * 1.3;

  // Cap en 85 % del ancho del layout: ninguna palabra hero desborda los márgenes.
  // Factor empírico Anton con letterSpacing 0.02em: ~0.60 px de avance por px de fontSize por carácter.
  const maxHeroPx = (layout.width * 0.85) / (charCount * 0.60);
  const cappedHeroPx = Math.min(autoHeroPx, maxHeroPx);

  const basePx = cue.emphasis
    ? (isHorizontal ? cappedHeroPx * 0.92 : cappedHeroPx)
    : (isHorizontal ? 38 : 42);
  const fontSize = basePx * scaleMod * layout.typographyScale;

  const beatPhase = getBeatPhase(sec, bpm);

  // ── Colores (crema con sombra sólida marrón desplazada, sin brillo) ─────
  const textColor = cue.emphasis
    ? '#FFF2BA'
    : hexWithAlpha(palette.textPrimary, 0.92);

  // Sombra sólida marrón desplazada (sin brillo ni contorno difuso)
  const textShadow = cue.emphasis
    ? '6px 8px 0px #2C140F'
    : `3px 4px 0px ${palette.silhouette}`;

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

  const renderMainText = () => {
    if (cue.emphasis && cue.text.includes(' ') && cue.text.length > 9) {
      const words = cue.text.split(' ');
      const mid = Math.ceil(words.length / 2);
      const line1 = words.slice(0, mid).join(' ');
      const line2 = words.slice(mid).join(' ');
      return (
        <span style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.1, letterSpacing: '0em'}}>
          <span>{line1}</span>
          <span>{line2}</span>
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
        fontFamily: cue.emphasis ? FONT_FAMILIES.anton : FONT_FAMILIES.hero,
        fontSize,
        fontWeight: 400,
        letterSpacing: cue.letterSpacing ?? (cue.emphasis ? '0.02em' : '0.015em'),
        wordSpacing: cue.emphasis ? '0.16em' : undefined,
        lineHeight: cue.emphasis ? 0.96 : 1.02,
        padding: pillPad,
        paddingTop: cue.emphasis ? '0.24em' : undefined,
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
      }}
    >
      {cue.effect === 'wave' ? renderWaveLetters() : renderMainText()}
    </div>
  );
};
