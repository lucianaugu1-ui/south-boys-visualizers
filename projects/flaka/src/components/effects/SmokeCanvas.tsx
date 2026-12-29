import React, {useEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {organicWave} from '../../../../../shared/utils/math';
import {getCigaretteTipCoords} from '../character/Protagonist';

interface SmokeCanvasProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
}

/**
 * Capa 10 — Efecto de humo: volutas finas y orgánicas que ascienden desde
 * el cigarrillo y se disipan hacia la derecha con la brisa marina.
 * 100 % determinista en función de `sec`.
 */
export const SmokeCanvas: React.FC<SmokeCanvasProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {width, height} = layout;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    const origin = getCigaretteTipCoords(layout);
    const t = ambientEnabled ? sec : 0;

    // 3 cintas pintadas de humo más grueso sin desenfoque (animadas a 12 fps)
    const ribbons = [
      {width: 6.5, alpha: 0.62, speed: 1.0, drift: 1.1, height: 245, seed: 1.1},
      {width: 13.0, alpha: 0.38, speed: 0.78, drift: 1.35, height: 295, seed: 2.7},
      {width: 20.0, alpha: 0.24, speed: 0.62, drift: 1.65, height: 340, seed: 4.3},
    ];

    ribbons.forEach((r) => {
      const steps = 36;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      let prevX = origin.x;
      let prevY = origin.y;

      for (let i = 1; i <= steps; i++) {
        const u = i / steps; // 0 en la brasa -> 1 arriba dispersándose
        const wind = Math.pow(u, 1.45) * 95 * r.drift;
        const curl =
          organicWave(u * 3.8 - t * 0.9 * r.speed, r.seed) *
          (6 + u * 26);

        const x = origin.x + wind + curl;
        const y = origin.y - u * r.height;

        // Se ensancha y desvanece al subir sin blur
        const segAlpha = r.alpha * (1 - Math.pow(u, 1.25)) * Math.min(1, u * 5 + 0.25);
        const segWidth = r.width * (0.65 + u * 2.1);

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(x, y);
        ctx.strokeStyle =
          palette.starsOpacity > 0.5
            ? `rgba(218, 206, 232, ${segAlpha.toFixed(3)})`
            : `rgba(255, 242, 186, ${segAlpha.toFixed(3)})`;
        ctx.lineWidth = segWidth;
        ctx.stroke();

        prevX = x;
        prevY = y;
      }
      ctx.restore();
    });
  }, [layout, palette.starsOpacity, sec, ambientEnabled, width, height]);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <canvas ref={canvasRef} width={width} height={height} />
    </AbsoluteFill>
  );
};
