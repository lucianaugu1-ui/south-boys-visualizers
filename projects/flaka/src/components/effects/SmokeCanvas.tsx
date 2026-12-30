import React, {useEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import type {LayoutPreset, PalettePhase} from '../../../../../shared/types';
import {organicWave} from '../../../../../shared/utils/math';
import {getCigaretteTipCoords, getMouthCigTipCoords} from '../character/Protagonist';

interface SmokeCanvasProps {
  layout: LayoutPreset;
  palette: PalettePhase;
  sec: number;
  ambientEnabled: boolean;
}

// Ciclo idéntico al de Protagonist.tsx
const CYCLE          = 5.1;
const PHASE_REST_END  = 2.2;  // 0 → 2.2 s : descansa (cigarro en mano)
const PHASE_SMOKE_END = 3.4;  // 2.2 → 3.4 s : fuma (cigarro en boca)
const PUFF_DUR        = 1.2;  // duración de la bocanada en segundos

/**
 * Capa 10 — Humo del cigarrillo.
 * - En fase descanso y bocanada: sale desde la punta del cigarro en la mano.
 * - En fase fumando (2.2–3.4 s del ciclo): sale desde la punta del cigarro en la boca.
 * - Al finalizar la fase fumando (3.4–4.6 s): volutas de bocanada desde los labios.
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
    if (!ambientEnabled) return;

    const cycleT     = sec % CYCLE;
    const isSmoking  = cycleT >= PHASE_REST_END && cycleT < PHASE_SMOKE_END;
    const isPuffing  = cycleT >= PHASE_SMOKE_END && cycleT < PHASE_SMOKE_END + PUFF_DUR;
    const puffT      = isPuffing ? (cycleT - PHASE_SMOKE_END) / PUFF_DUR : 0;

    // Origen del humo según fase
    const handTip  = getCigaretteTipCoords(layout);
    const mouthTip = getMouthCigTipCoords(layout);
    const origin   = isSmoking ? mouthTip : handTip;

    // ── Humo continuo del cigarrillo (3 cintas) ──────────────────────────────
    const ribbons = [
      {width: 6.5,  alpha: 0.62, speed: 1.0,  drift: 1.1,  height: 245, seed: 1.1},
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
        const u    = i / steps;
        const wind = Math.pow(u, 1.45) * 95 * r.drift;
        const curl = organicWave(u * 3.8 - sec * 0.9 * r.speed, r.seed) * (6 + u * 26);

        const x = origin.x + wind + curl;
        const y = origin.y - u * r.height;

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

    // ── Bocanada: volutas suaves e irregulares desde los labios ──────────────
    if (isPuffing && puffT < 1.0) {
      // Punto de los labios (base del cigarro en boca, no la punta)
      const isVertical  = layout.format === 'vertical';
      const chairScale  = layout.protagonistBase.scale * (isVertical ? 1.18 : 1.02);
      const imgSize     = 480 * chairScale;
      const SSCALE      = 0.753;
      const STX         = 25.7;
      const STY         = -3.1;
      const px          = layout.protagonistBase.x * width;
      const py          = layout.protagonistBase.y * height;
      const rendered    = imgSize * SSCALE;
      const offX        = imgSize * (1 - SSCALE) / 2 + STX;
      const offY        = imgSize * (1 - SSCALE) / 2 + STY;
      const lipsX       = px - imgSize * 0.46 + offX + 0.38 * rendered;
      const lipsY       = py - imgSize * 0.67  + offY + 0.27 * rendered;

      // 4 volutas con trayectorias distintas (bezier orgánico)
      // Cada una: seed diferente, desfase temporal, dirección derecha-arriba
      const volutas = [
        {seed: 0.0,  dxFactor: 1.0, dyFactor: -1.0, maxR: 38, delay: 0.0},
        {seed: 1.57, dxFactor: 1.4, dyFactor: -0.7, maxR: 32, delay: 0.18},
        {seed: 3.14, dxFactor: 0.8, dyFactor: -1.2, maxR: 28, delay: 0.32},
        {seed: 4.71, dxFactor: 1.2, dyFactor: -0.9, maxR: 34, delay: 0.10},
      ];

      volutas.forEach((v) => {
        const tLocal = Math.max(0, (puffT - v.delay / PUFF_DUR));
        if (tLocal <= 0) return;
        const tClamped = Math.min(1, tLocal / (1 - v.delay / PUFF_DUR + 0.01));

        // Centro de la voluta: se mueve derecha y arriba con el tiempo
        const cx = lipsX + tClamped * 90 * v.dxFactor;
        const cy = lipsY + tClamped * 80 * v.dyFactor;

        // Radio crece con t, opacity desaparece al final
        const r     = v.maxR * tClamped * chairScale;
        const alpha = (1 - tClamped) * 0.65;

        if (alpha < 0.01 || r < 1) return;

        // Voluta como path bezier irregular (en lugar de círculo perfecto)
        // Usamos 6 puntos en arco con pequeñas perturbaciones deterministas
        ctx.save();
        ctx.beginPath();

        const pts = 7;
        for (let i = 0; i <= pts; i++) {
          const angle = (i / pts) * Math.PI * 2;
          // Perturbación determinista basada en seed y ángulo
          const wobble = 1 + 0.28 * Math.sin(angle * 2.3 + v.seed + tClamped * 3.1);
          const rx     = r * wobble * 1.3; // más ancha que alta
          const ry     = r * wobble;
          const px2    = cx + Math.cos(angle) * rx;
          const py2    = cy + Math.sin(angle) * ry;

          if (i === 0) ctx.moveTo(px2, py2);
          else         ctx.lineTo(px2, py2);
        }
        ctx.closePath();

        const smokeColor = palette.starsOpacity > 0.5
          ? `rgba(210, 198, 228, ${alpha.toFixed(3)})`
          : `rgba(245, 235, 200, ${alpha.toFixed(3)})`;

        ctx.fillStyle   = smokeColor;
        ctx.strokeStyle = smokeColor;
        ctx.lineWidth   = r * 0.35;
        ctx.lineJoin    = 'round';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }
  }, [layout, palette.starsOpacity, sec, ambientEnabled, width, height]);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <canvas ref={canvasRef} width={width} height={height} />
    </AbsoluteFill>
  );
};
