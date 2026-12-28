export type AspectFormat = 'vertical' | 'horizontal';

export type BottleLabelVariant = 'corona' | 'pilsen' | 'heineken' | 'custom';

export type ColorPhaseId =
  | 'golden'
  | 'amberPeak'
  | 'sunset'
  | 'twilight'
  | 'night';

export interface PalettePhase {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  skyGlow: string;
  cloudLight: string;
  cloudShadow: string;
  sunCore: string;
  sunOuter: string;
  oceanFar: string;
  oceanMid: string;
  oceanNear: string;
  oceanHighlight: string;
  foam: string;
  sandLight: string;
  sandMid: string;
  sandShadow: string;
  silhouette: string;
  rimLight: string;
  rimOpacity: number;
  starsOpacity: number;
  sunVisibility: number;
  textPrimary: string;
  textAccent: string;
}

export interface WordCue {
  text: string;
  startSec: number;
  endSec: number;
  layer: 'horizon' | 'palm' | 'foreground';
  emphasis?: boolean;
  effect?: 'none' | 'breeze' | 'wave' | 'scaleIn' | 'fadeDrift' | 'glow';
  /** Coordenadas normalizadas (0..1) dentro del lienzo */
  position?: {x: number; y: number};
  scale?: number;
  /** Offset opcional para modo horizontal (16:9) */
  positionHorizontal?: {x: number; y: number};
  scaleHorizontal?: number;
  /** Ancla opcional al estilo tipográfico */
  font?: 'display' | 'editorial' | 'sans';
  italic?: boolean;
  letterSpacing?: string;
}

export interface SceneConfig {
  id: string;
  name: string;
  lyricLine: string;
  startSec: number;
  endSec: number;
  words: WordCue[];
}

export interface TimedWindow {
  startSec: number;
  endSec: number;
}

export interface TimelineConfig {
  meta: {
    title: string;
    artist: string;
    locationLabel: string;
    audioFile: string | null;
    durationSec: number;
    fps: number;
    bpm: number;
    provisional: boolean;
    bottleLabelVariant: BottleLabelVariant;
  };
  colorKeyframes: Array<{atSec: number; preset: ColorPhaseId}>;
  cameraKeyframes: Array<{
    atSec: number;
    zoom: number;
    panX: number;
    panY: number;
  }>;
  events: {
    palmSwayBoost: TimedWindow & {intensity: number};
    beerReveal: TimedWindow & {gustStrength: number};
    caderasWave: TimedWindow & {amplitudePx: number};
    sunsetDrop: TimedWindow;
    starsFadeIn: TimedWindow;
    phoneCall: TimedWindow;
    headTurn: TimedWindow & {angleDeg: number};
    outroReveal: TimedWindow;
  };
  scenes: SceneConfig[];
}

export interface SafeZone {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface LayoutPreset {
  format: AspectFormat;
  width: number;
  height: number;
  safeZone: SafeZone;
  /** Altura del horizonte normalizada (0 = arriba, 1 = abajo) */
  horizonY: number;
  /** Línea de la orilla (encuentro mar / arena) */
  shoreY: number;
  /** Centro del sol normalizado */
  sunCenter: {x: number; y: number; radiusRatio: number};
  /** Anclaje base del tronco de palmera */
  palmBase: {x: number; y: number; scale: number};
  /** Anclaje del protagonista (cadera apoyada en la arena) */
  protagonistBase: {x: number; y: number; scale: number};
  /** Objetos de playa */
  bottleAnchor: {x: number; y: number; scale: number};
  phoneAnchor: {x: number; y: number; scale: number};
  /** Tamaño tipográfico base en px */
  typographyScale: number;
}
