import type {LayoutPreset} from '../types';

export function nx(layout: LayoutPreset, normalizedX: number): number {
  return normalizedX * layout.width;
}

export function ny(layout: LayoutPreset, normalizedY: number): number {
  return normalizedY * layout.height;
}

export function minDim(layout: LayoutPreset): number {
  return Math.min(layout.width, layout.height);
}
