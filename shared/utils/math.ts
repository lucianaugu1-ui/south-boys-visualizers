/**
 * Generador pseudo-aleatorio determinista (Mulberry32).
 * Garantiza resultados idénticos entre vista previa y exportación MP4.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutQuart(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 4);
}

/**
 * Ruido 1D suave y determinista (suma de senos inconmensurables).
 * Ideal para viento orgánico, deriva de nubes y humo natural.
 */
export function organicWave(time: number, seed = 0): number {
  const s = seed * 13.37;
  return (
    Math.sin(time * 0.73 + s) * 0.52 +
    Math.sin(time * 1.49 + s * 1.9 + 1.1) * 0.31 +
    Math.sin(time * 2.83 + s * 0.7 + 2.7) * 0.17
  );
}

export function windowProgress(
  sec: number,
  startSec: number,
  endSec: number,
): number {
  if (endSec <= startSec) {
    return sec >= startSec ? 1 : 0;
  }
  return clamp((sec - startSec) / (endSec - startSec), 0, 1);
}

export function windowEnvelope(
  sec: number,
  startSec: number,
  endSec: number,
  fadeInSec = 0.45,
  fadeOutSec = 0.45,
): number {
  if (sec < startSec || sec > endSec) {
    return 0;
  }
  const inEnv = fadeInSec > 0 ? smoothstep(startSec, startSec + fadeInSec, sec) : 1;
  const outEnv =
    fadeOutSec > 0 ? 1 - smoothstep(endSec - fadeOutSec, endSec, sec) : 1;
  return inEnv * outEnv;
}
