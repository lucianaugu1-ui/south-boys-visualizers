import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {hexWithAlpha} from '../../../../../shared/utils/color';
import {easeOutQuart} from '../../../../../shared/utils/math';
import {FONT_FAMILIES} from '../../config/theme';

interface BrandOutroProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  /** 0 = oculto, 1 = completamente visible */
  progress: number;
  title: string;
  artist: string;
  locationLabel: string;
  /** En modo portada mostramos cabecera editorial sutil en la parte superior */
  variant: 'cover-header' | 'outro';
}

/**
 * Identidad visual de South Boys — FLAKA.
 * Sirve tanto como cabecera editorial minimalista en la portada estática
 * como cierre cinematográfico sobre el cielo nocturno en la Escena 06.
 */
export const BrandOutro: React.FC<BrandOutroProps> = ({
  layout,
  palette,
  progress,
  title,
  artist,
  locationLabel,
  variant,
}) => {
  const k = easeOutQuart(progress);
  if (k <= 0.01) return null;

  const isHorizontal = layout.format === 'horizontal';

  if (variant === 'cover-header') {
    return (
      <AbsoluteFill style={{pointerEvents: 'none', opacity: k}}>
        <div
          style={{
            position: 'absolute',
            top: isHorizontal ? '43%' : '42.5%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: isHorizontal ? 14 : 18,
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILIES.hero,
              fontSize: isHorizontal ? 112 : 108,
              fontWeight: 400,
              letterSpacing: '0.02em',
              lineHeight: 0.95,
              color: palette.textPrimary,
              padding: '0 24px',
              textShadow: `0 12px 38px ${hexWithAlpha(palette.silhouette, 0.65)}, 0 0 42px ${hexWithAlpha(palette.skyGlow, 0.28)}`,
            }}
          >
            {title}
          </span>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: isHorizontal ? '8px 26px' : '10px 30px',
              borderRadius: 999,
              backgroundColor: hexWithAlpha(palette.silhouette, 0.84),
              border: `1.5px solid ${hexWithAlpha(palette.textAccent, 0.55)}`,
              boxShadow: `0 10px 28px ${hexWithAlpha(palette.silhouette, 0.5)}`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_FAMILIES.sans,
                fontSize: isHorizontal ? 18 : 22,
                fontWeight: 800,
                letterSpacing: '0.46em',
                color: palette.textAccent,
                textTransform: 'uppercase',
                textIndent: '0.46em',
              }}
            >
              {artist}
            </span>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Variante de cierre cinematográfico (Escena 06)
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: k}}>
      <div
        style={{
          position: 'absolute',
          top: isHorizontal ? '32%' : '32%',
          left: '50%',
          transform: `translate(-50%, ${((1 - k) * 20).toFixed(1)}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <span
          style={{
            fontFamily: FONT_FAMILIES.hero,
            fontSize: isHorizontal ? 112 : 108,
            fontWeight: 400,
            letterSpacing: '0.02em',
            lineHeight: 0.95,
            color: palette.textPrimary,
            padding: '0 24px',
            textShadow: `0 0 42px ${hexWithAlpha(palette.textAccent, 0.35)}, 0 10px 34px rgba(0,0,0,0.65)`,
          }}
        >
          {title}
        </span>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isHorizontal ? '8px 26px' : '10px 30px',
            borderRadius: 999,
            backgroundColor: hexWithAlpha(palette.silhouette, 0.84),
            border: `1.5px solid ${hexWithAlpha(palette.textAccent, 0.55)}`,
            boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILIES.sans,
              fontSize: isHorizontal ? 18 : 22,
              fontWeight: 800,
              letterSpacing: '0.46em',
              color: palette.textAccent,
              textTransform: 'uppercase',
              textIndent: '0.46em',
            }}
          >
            {artist}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
