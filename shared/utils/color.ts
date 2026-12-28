import type {PalettePhase} from '../types';
import {clamp, lerp} from './math';

interface RGB {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(expanded, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({r, g, b}: RGB): string {
  const toHex = (v: number) =>
    clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function mixHex(a: string, b: string, t: number): string {
  const k = clamp(t, 0, 1);
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex({
    r: lerp(ca.r, cb.r, k),
    g: lerp(ca.g, cb.g, k),
    b: lerp(ca.b, cb.b, k),
  });
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const {r, g, b} = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
}

export function interpolatePalette(
  from: PalettePhase,
  to: PalettePhase,
  t: number,
): PalettePhase {
  const k = clamp(t, 0, 1);
  return {
    skyTop: mixHex(from.skyTop, to.skyTop, k),
    skyMid: mixHex(from.skyMid, to.skyMid, k),
    skyHorizon: mixHex(from.skyHorizon, to.skyHorizon, k),
    skyGlow: mixHex(from.skyGlow, to.skyGlow, k),
    cloudLight: mixHex(from.cloudLight, to.cloudLight, k),
    cloudShadow: mixHex(from.cloudShadow, to.cloudShadow, k),
    sunCore: mixHex(from.sunCore, to.sunCore, k),
    sunOuter: mixHex(from.sunOuter, to.sunOuter, k),
    oceanFar: mixHex(from.oceanFar, to.oceanFar, k),
    oceanMid: mixHex(from.oceanMid, to.oceanMid, k),
    oceanNear: mixHex(from.oceanNear, to.oceanNear, k),
    oceanHighlight: mixHex(from.oceanHighlight, to.oceanHighlight, k),
    foam: mixHex(from.foam, to.foam, k),
    sandLight: mixHex(from.sandLight, to.sandLight, k),
    sandMid: mixHex(from.sandMid, to.sandMid, k),
    sandShadow: mixHex(from.sandShadow, to.sandShadow, k),
    silhouette: mixHex(from.silhouette, to.silhouette, k),
    rimLight: mixHex(from.rimLight, to.rimLight, k),
    rimOpacity: lerp(from.rimOpacity, to.rimOpacity, k),
    starsOpacity: lerp(from.starsOpacity, to.starsOpacity, k),
    sunVisibility: lerp(from.sunVisibility, to.sunVisibility, k),
    textPrimary: mixHex(from.textPrimary, to.textPrimary, k),
    textAccent: mixHex(from.textAccent, to.textAccent, k),
  };
}
