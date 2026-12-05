import React from 'react';
import {
  BatteryCharging,
  Bluetooth,
  Clock,
  Disc3,
  MapPin,
  Mic,
  Phone,
  Search,
  Signal,
  VolumeX,
  Wifi,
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
  TransientAlertKind,
} from '../types/island';
import { MediaTrack } from '../data/monetThemes';
import { DynamicIslandOverlay } from './DynamicIslandOverlay';

interface AndroidPhoneSimulatorProps {
  mode: IslandMode;
  activeActivities: LiveActivityKind[];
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
  onToggleActivity: (kind: LiveActivityKind) => void;
  onTriggerAlert: (kind: TransientAlertKind) => void;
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

export const AndroidPhoneSimulator: React.FC<AndroidPhoneSimulatorProps> = ({
  mode,
  activeActivities,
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
  onToggleActivity,
  onTriggerAlert,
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
  const primaryKind = activeActivities[0] ?? null;
  const secondaryKind = activeActivities[1] ?? null;

  const androidApps: { kind: LiveActivityKind; label: string; icon: React.ReactNode }[] = [
    { kind: 'media', label: 'Spotify', icon: <Disc3 className="w-5 h-5" /> },
    { kind: 'timer', label: 'Timer', icon: <Clock className="w-5 h-5" /> },
    { kind: 'call', label: 'Phone', icon: <Phone className="w-5 h-5" /> },
    { kind: 'navigation', label: 'Maps', icon: <MapPin className="w-5 h-5" /> },
    { kind: 'recorder', label: 'Recorder', icon: <Mic className="w-5 h-5" /> },
    { kind: 'charging', label: 'Charge', icon: <BatteryCharging className="w-5 h-5" /> },
  ];

  return (
    <div className="flex flex-col items-center">
      {/* Pixel-style Hardware Chassis */}
      <div className="relative w-[368px] h-[748px] rounded-[48px] p-[10px] bg-[#16181D] shadow-[0_32px_70px_-18px_rgba(15,23,42,0.42)] ring-1 ring-white/15">
        {/* Side Hardware Buttons */}
        <div className="absolute -right-[3px] top-36 w-[3px] h-12 rounded-r-sm bg-[#2D313B]" />
        <div className="absolute -right-[3px] top-54 w-[3px] h-20 rounded-r-sm bg-[#2D313B]" />

        {/* Screen Viewport */}
        <div
          onClick={onCollapse}
          className="relative w-full h-full rounded-[39px] overflow-hidden flex flex-col justify-between"
          style={{ backgroundColor: palette.surface }}
        >
          {/* Material You Wallpaper Layer */}
          <img
            src={palette.wallpaperUrl}
            alt={palette.wallpaperAlt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/60 pointer-events-none" />

          {/* Android Status Bar + Floating Dynamic Island */}
          <div className="relative z-30">
            <div className="absolute inset-x-0 top-3.5 px-6 flex items-center justify-between text-[12px] font-semibold text-white/95 pointer-events-none">
              <span className="tabular-nums">9:41</span>
              <div className="flex items-center gap-1.5">
                <Signal className="w-3.5 h-3.5" />
                <Wifi className="w-3.5 h-3.5" />
                <span className="font-mono text-[11px] tabular-nums">{charging.percent}%</span>
              </div>
            </div>

            <DynamicIslandOverlay
              mode={mode}
              primaryKind={primaryKind}
              secondaryKind={secondaryKind}
              palette={palette}
              springSpec={springSpec}
              media={media}
              currentTrack={currentTrack}
              timer={timer}
              call={call}
              navigation={navigation}
              charging={charging}
              recorder={recorder}
              transientAlert={transientAlert}
              onTapMain={onTapMain}
              onTapSecondary={onTapSecondary}
              onCollapse={onCollapse}
              onDismissPrimary={onDismissPrimary}
              onTogglePlay={onTogglePlay}
              onNextTrack={onNextTrack}
              onPrevTrack={onPrevTrack}
              onSeekMedia={onSeekMedia}
              onToggleTimer={onToggleTimer}
              onAddTimerMinute={onAddTimerMinute}
              onResetTimer={onResetTimer}
              onToggleMuteCall={onToggleMuteCall}
              onToggleSpeakerCall={onToggleSpeakerCall}
              onEndCall={onEndCall}
              onToggleRecorder={onToggleRecorder}
            />
          </div>

          {/* Dimming Scrim behind Expanded Island */}
          {mode === 'expanded' && (
            <div
              onClick={onCollapse}
              className="absolute inset-0 z-20 bg-black/35 backdrop-blur-[2px] transition-opacity duration-200"
            />
          )}

          {/* Android Material You Expressive Home Screen Content */}
          <div className="relative z-10 flex-1 px-5 pt-7 pb-4 flex flex-col justify-between">
            {/* At a Glance + Expressive Clock Widget */}
            <div className="space-y-4">
              <div className="space-y-0.5 text-white drop-shadow-sm">
                <div className="text-xs font-medium text-white/85">Sat, Dec 5 · 19°C Clear</div>
                <div className="font-display text-[56px] font-bold leading-none tracking-tight tabular-nums">
                  09:41
                </div>
              </div>

              {/* Expressive Live Activity Status Widget on Homescreen */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-[28px] p-4 backdrop-blur-xl border border-white/10 transition-colors duration-300"
                style={{ backgroundColor: `${palette.surfaceContainer}E6` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold" style={{ color: palette.onSurface }}>
                    Material You Expressive
                  </span>
                  <span className="text-[11px] font-mono tabular-nums" style={{ color: palette.primary }}>
                    {activeActivities.length} active
                  </span>
                </div>

                {/* Quick App Activity Toggles inside the Phone */}
                <div className="grid grid-cols-3 gap-2">
                  {androidApps.map((app) => {
                    const isActive = activeActivities.includes(app.kind);
                    return (
                      <button
                        key={app.kind}
                        type="button"
                        onClick={() => onToggleActivity(app.kind)}
                        className="h-14 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
                        style={{
                          backgroundColor: isActive ? palette.primaryContainer : palette.surfaceContainerHigh,
                          color: isActive ? palette.onPrimaryContainer : palette.onSurfaceVariant,
                        }}
                      >
                        {app.icon}
                        <span className="text-[11px] font-medium leading-none">{app.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick System Hardware Events inside Phone */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="rounded-[24px] p-3 backdrop-blur-xl border border-white/10 flex items-center justify-between gap-2"
                style={{ backgroundColor: `${palette.surfaceContainer}D9` }}
              >
                <button
                  type="button"
                  onClick={() => onTriggerAlert('earbuds')}
                  className="flex-1 h-10 rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-transform active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: palette.surfaceContainerHigh,
                    color: palette.onSurface,
                  }}
                >
                  <Bluetooth className="w-3.5 h-3.5" style={{ color: palette.primary }} />
                  <span>Buds</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerAlert('ringer')}
                  className="flex-1 h-10 rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-transform active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: palette.surfaceContainerHigh,
                    color: palette.onSurface,
                  }}
                >
                  <VolumeX className="w-3.5 h-3.5" style={{ color: palette.primary }} />
                  <span>Silent</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerAlert('biometric')}
                  className="flex-1 h-10 rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-transform active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: palette.surfaceContainerHigh,
                    color: palette.onSurface,
                  }}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: palette.primary }} />
                  <span>Face ID</span>
                </button>
              </div>
            </div>

            {/* Bottom Pixel Search Bar + Gesture Handle */}
            <div className="space-y-3 pt-2" onClick={(e) => e.stopPropagation()}>
              <div
                className="h-12 rounded-full px-4 flex items-center justify-between backdrop-blur-xl border border-white/10"
                style={{ backgroundColor: `${palette.surfaceContainerHigh}E6` }}
              >
                <div className="flex items-center gap-2.5">
                  <Search className="w-4 h-4" style={{ color: palette.primary }} />
                  <span className="text-xs font-medium" style={{ color: palette.onSurfaceVariant }}>
                    {activeActivities.length > 0
                      ? `Tap island above · ${
                          primaryKind === 'timer'
                            ? formatClock(timer.remainingSec)
                            : primaryKind === 'media'
                            ? currentTrack.title
                            : 'Active'
                        }`
                      : 'Tap an app icon to launch Island'}
                  </span>
                </div>
              </div>

              <div className="flex justify-center pb-0.5">
                <div className="w-28 h-1 rounded-full bg-white/45" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tactile Hint below phone */}
      <p className="mt-3 text-xs text-neutral-500 text-center max-w-[330px]">
        Tap the top island to expand · Tap the split bubble to swap · Swipe left on compact pill to dismiss
      </p>
    </div>
  );
};
