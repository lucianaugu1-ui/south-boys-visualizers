import '@fontsource/anton/400.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/shrikhand/400.css';
import '@fontsource/fraunces/500-italic.css';
import '@fontsource/fraunces/700-italic.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';

import React from 'react';
import {Composition, staticFile, Still} from 'remotion';
import {FLAKA_TIMELINE} from './config/timeline';
import {FlakaVisualizer} from './FlakaVisualizer';

const DeLattoFontStyle: React.FC = () => (
  <style>
    {`@font-face {
      font-family: 'DeLatto';
      src: url('${staticFile('fonts/de-latto/DeLatto.ttf')}') format('truetype');
      font-weight: normal;
      font-style: normal;
      font-display: block;
    }`}
  </style>
);

export const RemotionRoot: React.FC = () => {
  const durationInFrames = Math.round(
    FLAKA_TIMELINE.meta.durationSec * FLAKA_TIMELINE.meta.fps,
  );

  return (
    <>
      <DeLattoFontStyle />
      {/* Composición estática de control artístico (Fase 2 — Portada musical) */}
      <Still
        id="FlakaCoverStill"
        component={FlakaVisualizer}
        width={1080}
        height={1920}
        defaultProps={{
          format: 'vertical' as const,
          mode: 'cover' as const,
        }}
      />

      {/* Visualizer vertical oficial 9:16 (TikTok / Reels / Shorts) */}
      <Composition
        id="FlakaVertical"
        component={FlakaVisualizer}
        durationInFrames={durationInFrames}
        fps={FLAKA_TIMELINE.meta.fps}
        width={1080}
        height={1920}
        defaultProps={{
          format: 'vertical' as const,
          mode: 'visualizer' as const,
        }}
      />

      {/* Adaptación horizontal 16:9 (YouTube) */}
      <Composition
        id="FlakaHorizontal"
        component={FlakaVisualizer}
        durationInFrames={durationInFrames}
        fps={FLAKA_TIMELINE.meta.fps}
        width={1920}
        height={1080}
        defaultProps={{
          format: 'horizontal' as const,
          mode: 'visualizer' as const,
        }}
      />
    </>
  );
};
