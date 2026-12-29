import React, {useEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {mulberry32} from '../utils/math';

interface FilmGrainProps {
  /** Frame actual de Remotion para ruido determinista */
  frame: number;
  width?: number;
  height?: number;
  /** Opacidad sutil del grano analógico (0.04 - 0.12 recomendado) */
  opacity?: number;
  /** Tamaño de la baldosa procedural repetida a escala 1:1 nativa */
  tileSize?: number;
  /** Cambia la textura cada N frames (2 = cadencia 15fps cine analógico en 30fps) */
  step?: number;
}

/**
 * Grano cinematográfico 35mm 100 % determinista.
 * Se repite a escala nativa 1:1 para evitar bloques/pixelado y eliminar el banding.
 */
export const FilmGrain: React.FC<FilmGrainProps> = ({
  frame,
  width = 1080,
  height = 1920,
  opacity = 0.055,
  tileSize = 256,
  step = 2,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const grainSeed = Math.floor(frame / Math.max(1, step)) + 101;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Generamos una baldosa fina a resolución 1:1
    const tile = document.createElement('canvas');
    tile.width = tileSize;
    tile.height = tileSize;
    const tctx = tile.getContext('2d');
    if (!tctx) return;

    const imageData = tctx.createImageData(tileSize, tileSize);
    const data = imageData.data;
    const rand = mulberry32(grainSeed * 7919);

    for (let i = 0; i < data.length; i += 4) {
      // Grano de papel cálido de póster impreso + fibras finas
      const px = (i / 4) % tileSize;
      const py = Math.floor((i / 4) / tileSize);
      const fiber = ((px + py * 3) % 17 === 0 || (px * 2 - py) % 23 === 0) ? 14 : 0;
      const g = Math.floor(((rand() + rand()) * 0.5) * 235) + fiber;
      data[i] = Math.min(255, g + 14);
      data[i + 1] = Math.min(255, g + 4);
      data[i + 2] = Math.max(0, g - 12);
      data[i + 3] = 255;
    }
    tctx.putImageData(imageData, 0, 0);

    const pattern = ctx.createPattern(tile, 'repeat');
    if (!pattern) return;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
  }, [grainSeed, tileSize]);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'overlay',
        opacity,
      }}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </AbsoluteFill>
  );
};
