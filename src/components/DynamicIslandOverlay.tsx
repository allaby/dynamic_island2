import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  BatteryCharging,
  Bluetooth,
  Check,
  ClipboardCheck,
  Mic,
  MicOff,
  Navigation,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Plus,
  RotateCcw,
  ScanFace,
  SkipBack,
  SkipForward,
  Square,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CallState,
  ChargingState,
  IslandMode,
  LiveActivityKind,
  MediaState,
  MonetPalette,
  NavigationState,
  RecorderState,
  SpringMotionSpec,
  TimerState,
  TransientAlert,
} from '../types/island';
import { MediaTrack } from '../data/monetThemes';

interface DynamicIslandOverlayProps {
  mode: IslandMode;
  primaryKind: LiveActivityKind | null;
  secondaryKind: LiveActivityKind | null;
  palette: MonetPalette;
  springSpec: SpringMotionSpec;
  media: MediaState;
  currentTrack: MediaTrack;
  timer: TimerState;
  call: CallState;
  navigation: NavigationState;
  charging: ChargingState;
  recorder: RecorderState;
  transientAlert: TransientAlert | null;
  onTapMain: () => void;
  onTapSecondary: () => void;
  onCollapse: () => void;
  onDismissPrimary: () => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSeekMedia: (sec: number) => void;
  onToggleTimer: () => void;
  onAddTimerMinute: () => void;
  onResetTimer: () => void;
  onToggleMuteCall: () => void;
  onToggleSpeakerCall: () => void;
  onEndCall: () => void;
  onToggleRecorder: () => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function EqualizerBars({ color, active }: { color: string; active: boolean }) {
  return (
    <div className="flex items-end gap-[2.5px] h-3.5 px-0.5" aria-hidden="true">
      <span
        className={`w-[2.5px] rounded-full ${active ? 'animate-eq-1' : 'h-1.5 opacity-45'}`}
        style={{ backgroundColor: color, height: active ? '14px' : '5px' }}
      />
      <span
        className={`w-[2.5px] rounded-full ${active ? 'animate-eq-2' : 'h-1.5 opacity-45'}`}
        style={{ backgroundColor: color, height: active ? '14px' : '5px' }}
      />
      <span
        className={`w-[2.5px] rounded-full ${active ? 'animate-eq-3' : 'h-1.5 opacity-45'}`}
        style={{ backgroundColor: color, height: active ? '14px' : '5px' }}
      />
      <span
        className={`w-[2.5px] rounded-full ${active ? 'animate-eq-4' : 'h-1.5 opacity-45'}`}
        style={{ backgroundColor: color, height: active ? '14px' : '5px' }}
      />
    </div>
  );
}

export const DynamicIslandOverlay: React.FC<DynamicIslandOverlayProps> = ({
  mode,
  primaryKind,
  secondaryKind,
  palette,
  springSpec,
  media,
  currentTrack,
  timer,
  call,
  navigation,
  charging,
  recorder,
  transientAlert,
  onTapMain,
  onTapSecondary,
  onCollapse,
  onDismissPrimary,
  onTogglePlay,
  onNextTrack,
  onPrevTrack,
  onSeekMedia,
  onToggleTimer,
  onAddTimerMinute,
  onResetTimer,
  onToggleMuteCall,
  onToggleSpeakerCall,
  onEndCall,
  onToggleRecorder,
}) => {
  const transition = {
    type: 'spring' as const,
    stiffness: springSpec.stiffness,
    damping: springSpec.damping,
    mass: springSpec.mass,
  };

  const dimensions = (() => {
    switch (mode) {
      case 'idle':
        return { width: 108, height: 32, borderRadius: 20 };
      case 'compact':
        return { width: 222, height: 36, borderRadius: 22 };
      case 'split':
        return { width: 184, height: 36, borderRadius: 22 };
      case 'alert':
        return { width: 296, height: 64, borderRadius: 32 };
      case 'expanded':
        return {
          width: 332,
          height: primaryKind === 'media' ? 194 : primaryKind === 'call' ? 168 : 164,
          borderRadius: 36,
        };
    }
  })();

  const renderCompactLeft = (kind: LiveActivityKind | null) => {
    switch (kind) {
      case 'media':
        return (
          <img
            src={currentTrack.coverUrl}
            alt={currentTrack.title}
            referrerPolicy="no-referrer"
            className="w-5.5 h-5.5 rounded-lg object-cover shrink-0"
          />
        );
      case 'timer':
        return <Timer className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />;
      case 'call':
        return (
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: palette.primaryContainer, color: palette.onPrimaryContainer }}
          >
            <Phone className="w-3 h-3" />
          </span>
        );
      case 'navigation':
        return (
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: palette.primaryContainer, color: palette.onPrimaryContainer }}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        );
      case 'charging':
        return <BatteryCharging className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />;
      case 'recorder':
        return (
          <span className="w-5 h-5 rounded-full flex items-center justify-center bg-rose-500/20 text-rose-400 shrink-0">
            <Mic className="w-3 h-3" />
          </span>
        );
      default:
        return null;
    }
  };

  const renderCompactRight = (kind: LiveActivityKind | null) => {
    switch (kind) {
      case 'media':
        return <EqualizerBars color={palette.primary} active={media.isPlaying} />;
      case 'timer':
        return (
          <span
            className="font-mono text-[12px] font-semibold tabular-nums"
            style={{ color: palette.primary }}
          >
            {formatClock(timer.remainingSec)}
          </span>
        );
      case 'call':
        return (
          <span
            className="font-mono text-[11px] font-medium tabular-nums"
            style={{ color: palette.primary }}
          >
            {formatClock(call.durationSec)}
          </span>
        );
      case 'navigation':
        return (
          <span
            className="font-mono text-[11px] font-semibold tabular-nums"
            style={{ color: palette.onSurface }}
          >
            {navigation.distanceMeters}m
          </span>
        );
      case 'charging':
        return (
          <span
            className="font-mono text-[11px] font-semibold tabular-nums"
            style={{ color: palette.primary }}
          >
            {charging.percent}%
          </span>
        );
      case 'recorder':
        return (
          <span className="font-mono text-[11px] font-semibold tabular-nums text-rose-400">
            {formatClock(recorder.elapsedSec)}
          </span>
        );
      default:
        return null;
    }
  };

  const renderSecondaryBubble = (kind: LiveActivityKind) => {
    switch (kind) {
      case 'media':
        return <EqualizerBars color={palette.primary} active={media.isPlaying} />;
      case 'timer':
        return (
          <span className="font-mono text-[10px] font-semibold tabular-nums" style={{ color: palette.primary }}>
            {Math.ceil(timer.remainingSec / 60)}m
          </span>
        );
      case 'call':
        return <Phone className="w-3.5 h-3.5" style={{ color: palette.primary }} />;
      case 'navigation':
        return <Navigation className="w-3.5 h-3.5" style={{ color: palette.primary }} />;
      case 'charging':
        return (
          <span className="font-mono text-[10px] font-semibold tabular-nums" style={{ color: palette.primary }}>
            {charging.percent}%
          </span>
        );
      case 'recorder':
        return <Mic className="w-3.5 h-3.5 text-rose-400" />;
    }
  };

  const renderTransientAlert = (alert: TransientAlert) => {
    const icon = (() => {
      switch (alert.kind) {
        case 'earbuds':
          return <Bluetooth className="w-5 h-5" style={{ color: palette.onPrimaryContainer }} />;
        case 'biometric':
          return <ScanFace className="w-5 h-5" style={{ color: palette.onPrimaryContainer }} />;
        case 'ringer':
          return <VolumeX className="w-5 h-5" style={{ color: palette.onPrimaryContainer }} />;
        case 'clipboard':
          return <ClipboardCheck className="w-5 h-5" style={{ color: palette.onPrimaryContainer }} />;
      }
    })();

    return (
      <div className="w-full h-full px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: palette.primaryContainer }}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold truncate" style={{ color: palette.onSurface }}>
              {alert.title}
            </div>
            <div className="text-[11px] truncate" style={{ color: palette.onSurfaceVariant }}>
              {alert.subtitle}
            </div>
          </div>
        </div>
        {alert.detail ? (
          <span
            className="font-mono text-sm font-semibold tabular-nums shrink-0"
            style={{ color: palette.primary }}
          >
            {alert.detail}
          </span>
        ) : (
          <Check className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />
        )}
      </div>
    );
  };

  const renderExpandedCard = () => {
    if (!primaryKind) return null;

    if (primaryKind === 'media') {
      const pct = Math.min(100, Math.round((media.progressSec / currentTrack.durationSec) * 100));
      return (
        <div className="w-full h-full p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={currentTrack.coverUrl}
                alt={currentTrack.album}
                referrerPolicy="no-referrer"
                className="w-13 h-13 rounded-2xl object-cover shrink-0 shadow-md"
              />
              <div className="min-w-0">
                <div className="text-[15px] font-semibold truncate" style={{ color: palette.onSurface }}>
                  {currentTrack.title}
                </div>
                <div className="text-xs truncate mt-0.5" style={{ color: palette.onSurfaceVariant }}>
                  {currentTrack.artist} · Pixel Buds Pro
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <EqualizerBars color={palette.primary} active={media.isPlaying} />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCollapse();
                }}
                aria-label="Collapse Dynamic Island"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                style={{ color: palette.onSurfaceVariant }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={currentTrack.durationSec}
              value={media.progressSec}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onSeekMedia(Number(e.target.value))}
              aria-label="Seek track position"
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-current"
              style={{
                background: `linear-gradient(to right, ${palette.primary} ${pct}%, ${palette.surfaceContainerHigh} ${pct}%)`,
                color: palette.primary,
              }}
            />
            <div
              className="flex justify-between font-mono text-[11px] tabular-nums"
              style={{ color: palette.onSurfaceVariant }}
            >
              <span>{formatClock(media.progressSec)}</span>
              <span>-{formatClock(currentTrack.durationSec - media.progressSec)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPrevTrack();
              }}
              aria-label="Previous track"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              style={{ color: palette.onSurface }}
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
              }}
              aria-label={media.isPlaying ? 'Pause' : 'Play'}
              className="w-13 h-11 rounded-[18px] flex items-center justify-center active:scale-95 transition-transform cursor-pointer shadow-sm"
              style={{
                backgroundColor: palette.primaryContainer,
                color: palette.onPrimaryContainer,
              }}
            >
              {media.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNextTrack();
              }}
              aria-label="Next track"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              style={{ color: palette.onSurface }}
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>
      );
    }

    if (primaryKind === 'timer') {
      const pct = Math.min(100, Math.round((timer.remainingSec / timer.totalSec) * 100));
      return (
        <div className="w-full h-full p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: palette.primaryContainer, color: palette.onPrimaryContainer }}
              >
                <Timer className="w-4.5 h-4.5" />
              </div>
              <div>
                <div className="text-xs font-medium" style={{ color: palette.onSurfaceVariant }}>
                  Clock Timer
                </div>
                <div className="text-sm font-semibold" style={{ color: palette.onSurface }}>
                  {timer.label}
                </div>
              </div>
            </div>
            <div
              className="font-mono text-2xl font-semibold tabular-nums tracking-tight"
              style={{ color: palette.primary }}
            >
              {formatClock(timer.remainingSec)}
            </div>
          </div>

          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: palette.surfaceContainerHigh }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: palette.primary }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleTimer();
                }}
                className="h-10 px-4 rounded-2xl text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                style={{
                  backgroundColor: palette.primaryContainer,
                  color: palette.onPrimaryContainer,
                }}
              >
                {timer.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{timer.running ? 'Pause' : 'Resume'}</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddTimerMinute();
                }}
                className="h-10 px-3 rounded-2xl text-xs font-semibold flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                style={{
                  backgroundColor: palette.surfaceContainerHigh,
                  color: palette.onSurface,
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>1m</span>
              </button>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onResetTimer();
              }}
              aria-label="Reset timer"
              className="w-10 h-10 rounded-2xl flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
              style={{
                backgroundColor: palette.surfaceContainerHigh,
                color: palette.onSurfaceVariant,
              }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      );
    }

    if (primaryKind === 'call') {
      return (
        <div className="w-full h-full p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center font-display text-base font-bold shrink-0"
                style={{ backgroundColor: palette.primaryContainer, color: palette.onPrimaryContainer }}
              >
                ER
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-semibold truncate" style={{ color: palette.onSurface }}>
                  {call.callerName}
                </div>
                <div className="text-xs flex items-center gap-1.5" style={{ color: palette.primary }}>
                  <span>{call.callerRole}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{formatClock(call.durationSec)}</span>
                </div>
              </div>
            </div>
            <EqualizerBars color={palette.primary} active={!call.muted} />
          </div>

          <div className="flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMuteCall();
              }}
              className="flex-1 h-11 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              style={{
                backgroundColor: call.muted ? palette.primaryContainer : palette.surfaceContainerHigh,
                color: call.muted ? palette.onPrimaryContainer : palette.onSurface,
              }}
            >
              {call.muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{call.muted ? 'Muted' : 'Mute'}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSpeakerCall();
              }}
              className="flex-1 h-11 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              style={{
                backgroundColor: call.speaker ? palette.primaryContainer : palette.surfaceContainerHigh,
                color: call.speaker ? palette.onPrimaryContainer : palette.onSurface,
              }}
            >
              <Volume2 className="w-4 h-4" />
              <span>Speaker</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEndCall();
              }}
              aria-label="End call"
              className="w-14 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center hover:bg-rose-500 active:scale-95 transition-all cursor-pointer"
            >
              <PhoneOff className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      );
    }

    if (primaryKind === 'navigation') {
      return (
        <div className="w-full h-full p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: palette.primaryContainer, color: palette.onPrimaryContainer }}
              >
                <ArrowUpRight className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div
                  className="font-mono text-lg font-bold tabular-nums leading-tight"
                  style={{ color: palette.onSurface }}
                >
                  {navigation.distanceMeters} m
                </div>
                <div className="text-xs truncate" style={{ color: palette.onSurfaceVariant }}>
                  {navigation.streetName}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCollapse();
              }}
              aria-label="Collapse navigation"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
              style={{ color: palette.onSurfaceVariant }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div
              className="w-full h-2 rounded-full overflow-hidden"
              style={{ backgroundColor: palette.surfaceContainerHigh }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: `${navigation.progressPct}%`, backgroundColor: palette.primary }}
              />
            </div>
            <div className="flex justify-between text-xs" style={{ color: palette.onSurfaceVariant }}>
              <span>Maps Turn-by-Turn</span>
              <span className="font-mono font-semibold tabular-nums" style={{ color: palette.primary }}>
                {navigation.etaMinutes} min left
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (primaryKind === 'charging') {
      return (
        <div className="w-full h-full p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: palette.primaryContainer, color: palette.onPrimaryContainer }}
              >
                <BatteryCharging className="w-5.5 h-5.5" />
              </div>
              <div>
                <div className="text-sm font-semibold" style={{ color: palette.onSurface }}>
                  Rapid Charging · {charging.wattage}W
                </div>
                <div className="text-xs" style={{ color: palette.onSurfaceVariant }}>
                  {charging.minutesToFull} min until 100%
                </div>
              </div>
            </div>
            <div
              className="font-mono text-2xl font-bold tabular-nums"
              style={{ color: palette.primary }}
            >
              {charging.percent}%
            </div>
          </div>
          <div
            className="w-full h-3 rounded-full overflow-hidden"
            style={{ backgroundColor: palette.surfaceContainerHigh }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${charging.percent}%`, backgroundColor: palette.primary }}
            />
          </div>
          <div className="flex justify-between text-[11px]" style={{ color: palette.onSurfaceVariant }}>
            <span>Adaptive thermal charging active</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCollapse();
              }}
              className="font-semibold hover:underline cursor-pointer"
              style={{ color: palette.primary }}
            >
              Minimize
            </button>
          </div>
        </div>
      );
    }

    // recorder
    return (
      <div className="w-full h-full p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold" style={{ color: palette.onSurface }}>
                {recorder.title}
              </div>
              <div className="text-xs" style={{ color: palette.onSurfaceVariant }}>
                Pixel Recorder · 48kHz PCM
              </div>
            </div>
          </div>
          <span className="font-mono text-lg font-semibold tabular-nums text-rose-400">
            {formatClock(recorder.elapsedSec)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 flex-1 h-8 px-3 rounded-xl" style={{ backgroundColor: palette.surfaceContainerHigh }}>
            {Array.from({ length: 18 }).map((_, idx) => (
              <span
                key={idx}
                className={`flex-1 rounded-full bg-rose-400/80 ${
                  recorder.recording ? (idx % 2 === 0 ? 'animate-eq-1' : 'animate-eq-3') : 'h-1.5 opacity-40'
                }`}
                style={{ height: recorder.recording ? `${10 + ((idx * 7) % 16)}px` : '4px' }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleRecorder();
            }}
            className="h-10 px-4 rounded-2xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: palette.primaryContainer, color: palette.onPrimaryContainer }}
          >
            {recorder.recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{recorder.recording ? 'Pause' : 'Resume'}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className="relative z-30 flex items-start justify-center pt-2.5 px-3 select-none pointer-events-none"
      aria-label="Android Dynamic Island overlay"
    >
      <div className="flex items-center justify-center gap-2 pointer-events-auto">
        <motion.div
          layout
          animate={{
            width: dimensions.width,
            height: dimensions.height,
            borderRadius: dimensions.borderRadius,
          }}
          transition={transition}
          onClick={(e) => {
            e.stopPropagation();
            if (mode !== 'idle') {
              onTapMain();
            }
          }}
          onPanEnd={(_, info) => {
            if (mode === 'expanded' && info.offset.y < -28) {
              onCollapse();
            } else if ((mode === 'compact' || mode === 'split') && info.offset.x < -45) {
              onDismissPrimary();
            }
          }}
          className="relative overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.48)] border border-white/10 cursor-pointer"
          style={{ backgroundColor: palette.islandSurface }}
        >
          {/* Physical Android Front Punch-Hole Camera Lens visible when idle or unobtrusively centered */}
          {mode === 'idle' && (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-[#11151E] ring-1 ring-white/10 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[#1E3A5F]/65" />
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {(mode === 'compact' || mode === 'split') && primaryKind && (
              <motion.div
                key={`compact-${primaryKind}`}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.16 }}
                className="w-full h-full px-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {renderCompactLeft(primaryKind)}
                </div>
                {/* Optical punch-hole dot centered when compact */}
                <div className="w-3.5 h-3.5 rounded-full bg-[#121620] ring-1 ring-white/5 shrink-0" />
                <div className="flex items-center justify-end min-w-0">
                  {renderCompactRight(primaryKind)}
                </div>
              </motion.div>
            )}

            {mode === 'alert' && transientAlert && (
              <motion.div
                key={`alert-${transientAlert.id}`}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.16 }}
                className="w-full h-full"
              >
                {renderTransientAlert(transientAlert)}
              </motion.div>
            )}

            {mode === 'expanded' && primaryKind && (
              <motion.div
                key={`expanded-${primaryKind}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className="w-full h-full"
              >
                {renderExpandedCard()}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Detached Split Bubble for Dual Simultaneous Live Activities */}
        <AnimatePresence>
          {mode === 'split' && secondaryKind && (
            <motion.button
              type="button"
              key={`split-bubble-${secondaryKind}`}
              initial={{ opacity: 0, scale: 0.4, x: -18 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.4, x: -14 }}
              transition={transition}
              onClick={(e) => {
                e.stopPropagation();
                onTapSecondary();
              }}
              aria-label={`Focus secondary activity: ${secondaryKind}`}
              className="w-9 h-9 rounded-full flex items-center justify-center shadow-[0_10px_24px_rgba(0,0,0,0.45)] border border-white/10 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
              style={{ backgroundColor: palette.islandSurface }}
            >
              {renderSecondaryBubble(secondaryKind)}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
