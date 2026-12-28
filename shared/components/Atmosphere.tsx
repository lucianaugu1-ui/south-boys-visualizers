import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hexWithAlpha} from '../utils/color';

interface AtmosphereProps {
  glowColor: string;
  vignetteColor?: string;
  horizonY: number;
  sunX: number;
  warmHazeOpacity?: number;
  vignetteOpacity?: number;
}

/**
 * Capa de atmósfera cinematográfica:
 * neblina cálida en el horizonte, luz solar envolvente y viñeta sutil analógica.
 */
export const Atmosphere: React.FC<AtmosphereProps> = ({
  glowColor,
  vignetteColor = '#121014',
  horizonY,
  sunX,
  warmHazeOpacity = 0.22,
  vignetteOpacity = 0.42,
}) => {
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* Neblina cálida en el horizonte (soft bloom) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 95% 42% at ${sunX * 100}% ${horizonY * 100}%, ${hexWithAlpha(glowColor, warmHazeOpacity)} 0%, ${hexWithAlpha(glowColor, warmHazeOpacity * 0.35)} 45%, rgba(0,0,0,0) 78%)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* Rayo / velo diagonal sutil del ocaso */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg, rgba(18,16,20,0.22) 0%, rgba(18,16,20,0) 24%, rgba(18,16,20,0) 68%, ${hexWithAlpha(vignetteColor, 0.32)} 100%)`,
        }}
      />

      {/* Viñeta periférica cinematográfica */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 78% 76% at 50% 48%, rgba(18,16,20,0) 48%, ${hexWithAlpha(vignetteColor, vignetteOpacity * 0.55)} 78%, ${hexWithAlpha(vignetteColor, vignetteOpacity)} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
