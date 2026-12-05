export type IslandMode = 'idle' | 'compact' | 'split' | 'expanded' | 'alert';

export type LiveActivityKind =
  | 'media'
  | 'timer'
  | 'call'
  | 'navigation'
  | 'charging'
  | 'recorder';

export type TransientAlertKind =
  | 'earbuds'
  | 'biometric'
  | 'ringer'
  | 'clipboard';

export type MonetThemeId = 'sage' | 'cobalt' | 'terracotta' | 'obsidian';

export type SpringPresetId =
  | 'expressive_fast'
  | 'expressive_default'
  | 'expressive_slow';

export interface MonetPalette {
  id: MonetThemeId;
  name: string;
  seedHex: string;
  wallpaperUrl: string;
  wallpaperAlt: string;
  // Material 3 Expressive Tonal Tokens
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  tertiaryContainer: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  onSurface: string;
  onSurfaceVariant: string;
  outlineVariant: string;
  // Island Hardware-blended Expressive Tokens
  islandSurface: string;
  islandElevated: string;
  islandTintAccent: string;
}

export interface SpringMotionSpec {
  id: SpringPresetId;
  label: string;
  kotlinToken: string;
  stiffness: number;
  damping: number;
  mass: number;
  dampingRatioLabel: string;
  description: string;
}

export interface MediaState {
  isPlaying: boolean;
  trackIndex: number;
  progressSec: number;
  durationSec: number;
}

export interface TimerState {
  running: boolean;
  remainingSec: number;
  totalSec: number;
  label: string;
}

export interface CallState {
  active: boolean;
  callerName: string;
  callerRole: string;
  durationSec: number;
  muted: boolean;
  speaker: boolean;
}

export interface NavigationState {
  distanceMeters: number;
  etaMinutes: number;
  streetName: string;
  direction: 'right' | 'left' | 'straight';
  progressPct: number;
}

export interface ChargingState {
  percent: number;
  wattage: number;
  minutesToFull: number;
  supervooc: boolean;
}

export interface RecorderState {
  recording: boolean;
  elapsedSec: number;
  title: string;
}

export interface TransientAlert {
  id: number;
  kind: TransientAlertKind;
  title: string;
  subtitle: string;
  detail?: string;
}

export interface AndroidProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle';
  summary: string;
  content: string;
}
