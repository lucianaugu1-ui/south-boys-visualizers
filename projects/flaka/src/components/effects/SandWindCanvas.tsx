import React, {useEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {mulberry32} from '../../../../../shared/utils/math';

interface SandWindCanvasProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
  /** 0 = brisa normal, 1 = ráfaga protagonista revelando la botella Corona */
  gustIntensity?: number;
}

interface SandGrain {
  x0: number;
  y0: number;
  speed: number;
  size: number;
  alpha: number;
  waveAmp: number;
  phase: number;
}

/**
 * Capa 10 — Partículas de arena desplazadas por la brisa marina y ráfaga
 * localizada en la Escena 04 alrededor de la botella de cerveza.
 */
export const SandWindCanvas: React.FC<SandWindCanvasProps> = ({
  layout,
  palette,
  sec,
  ambientEnabled,
  gustIntensity = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {width, height, shoreY, bottleAnchor} = layout;

  const grains = useMemo<SandGrain[]>(() => {
    const rand = mulberry32(44921);
    const list: SandGrain[] = [];
    for (let i = 0; i < 64; i++) {
      list.push({
        x0: rand(),
        y0: shoreY + 0.015 + rand() * 0.22,
        speed: 0.04 + rand() * 0.085,
        size: 1.1 + rand() * 2.2,
        alpha: 0.16 + rand() * 0.34,
        waveAmp: 4 + rand() * 14,
        phase: rand() * Math.PI * 2,
      });
    }
    return list;
  }, [shoreY]);

  const gustParticles = useMemo<SandGrain[]>(() => {
    const rand = mulberry32(99103);
    const list: SandGrain[] = [];
    for (let i = 0; i < 90; i++) {
      list.push({
        x0: bottleAnchor.x - 0.12 + rand() * 0.24,
        y0: bottleAnchor.y - 0.05 + rand() * 0.09,
        speed: 0.12 + rand() * 0.22,
        size: 1.2 + rand() * 2.8,
        alpha: 0.28 + rand() * 0.55,
        waveAmp: 6 + rand() * 18,
        phase: rand() * Math.PI * 2,
      });
    }
    return list;
  }, [bottleAnchor.x, bottleAnchor.y]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const t = ambientEnabled ? sec : 0;
    const colorPrefix =
      palette.starsOpacity > 0.55 ? '196, 174, 210' : '255, 206, 128';

    // Partículas ambientales de arena sobre la playa
    for (const g of grains) {
      const xNorm = ((g.x0 + t * g.speed * (1 + gustIntensity * 1.4)) % 1.1) - 0.05;
      const x = xNorm * width;
      const y = g.y0 * height + Math.sin(t * 1.8 + g.phase) * g.waveAmp;
      const alpha = g.alpha * (0.65 + 0.35 * Math.sin(t * 2.4 + g.phase));
      ctx.fillStyle = `rgba(${colorPrefix}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, g.size * (1.2 + gustIntensity * 1.6), g.size * 0.65, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ráfaga localizada al revelar la cerveza Corona
    if (gustIntensity > 0.02) {
      for (const p of gustParticles) {
        const travel = ((p.phase / (Math.PI * 2)) + gustIntensity * 1.2) % 1;
        const x = (p.x0 + travel * 0.28) * width;
        const y =
          p.y0 * height -
          travel * 46 +
          Math.sin(t * 5 + p.phase) * p.waveAmp * gustIntensity;
        const fade = Math.sin(travel * Math.PI) * gustIntensity;
        ctx.fillStyle = `rgba(255, 214, 140, ${(p.alpha * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, p.size * 2.6, p.size * 0.6, -0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [
    grains,
    gustParticles,
    gustIntensity,
    ambientEnabled,
    palette.starsOpacity,
    sec,
    width,
    height,
  ]);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <canvas ref={canvasRef} width={width} height={height} />
    </AbsoluteFill>
  );
};
