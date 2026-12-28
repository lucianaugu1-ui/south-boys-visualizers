import type {
  ColorPhaseId,
  PalettePhase,
  TimelineConfig,
} from '../types';
import {interpolatePalette} from './color';
import {easeInOutCubic, lerp, smoothstep} from './math';

export interface CameraState {
  zoom: number;
  panX: number;
  panY: number;
}

export function evaluatePaletteAtTime(
  timeline: TimelineConfig,
  paletteMap: Record<ColorPhaseId, PalettePhase>,
  sec: number,
): PalettePhase {
  const frames = timeline.colorKeyframes;
  if (frames.length === 0) {
    return paletteMap.golden;
  }
  if (sec <= frames[0].atSec) {
    return paletteMap[frames[0].preset];
  }
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (sec >= a.atSec && sec <= b.atSec) {
      const t = smoothstep(a.atSec, b.atSec, sec);
      return interpolatePalette(paletteMap[a.preset], paletteMap[b.preset], t);
    }
  }
  return paletteMap[frames[frames.length - 1].preset];
}

export function evaluateCameraAtTime(
  timeline: TimelineConfig,
  sec: number,
): CameraState {
  const frames = timeline.cameraKeyframes;
  if (frames.length === 0) {
    return {zoom: 1, panX: 0, panY: 0};
  }
  if (sec <= frames[0].atSec) {
    return {
      zoom: frames[0].zoom,
      panX: frames[0].panX,
      panY: frames[0].panY,
    };
  }
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (sec >= a.atSec && sec <= b.atSec) {
      const t = easeInOutCubic((sec - a.atSec) / (b.atSec - a.atSec || 1));
      return {
        zoom: lerp(a.zoom, b.zoom, t),
        panX: lerp(a.panX, b.panX, t),
        panY: lerp(a.panY, b.panY, t),
      };
    }
  }
  const last = frames[frames.length - 1];
  return {zoom: last.zoom, panX: last.panX, panY: last.panY};
}

export function getBeatPhase(sec: number, bpm: number): number {
  const beatsPerSec = bpm / 60;
  return sec * beatsPerSec * Math.PI * 2;
}
