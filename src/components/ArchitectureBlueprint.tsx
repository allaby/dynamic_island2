import React from 'react';
import { Layers, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';

export const ArchitectureBlueprint: React.FC = () => {
  const pillars = [
    {
      index: '01',
      title: 'Zero-Root Camera Cutout Overlay',
      detail:
        'Uses AccessibilityService with WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY and LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES so the ComposeView renders directly over the Android status bar and punch-hole lens.',
      api: 'DynamicIslandOverlayService.kt',
      icon: <Smartphone className="w-5 h-5 text-neutral-800" />,
    },
    {
      index: '02',
      title: 'Real-Time Notification & Media Bridge',
      detail:
        'Binds NotificationListenerService + MediaSessionManager.addOnActiveSessionsChangedListener to stream Spotify, YouTube Music, Google Maps turn-by-turn, DeskClock timers, and Dialer calls into a reactive StateFlow.',
      api: 'IslandNotificationBridge.kt',
      icon: <Layers className="w-5 h-5 text-neutral-800" />,
    },
    {
      index: '03',
      title: 'Material 3 Expressive MotionScheme',
      detail:
        'Pairs MaterialExpressiveTheme (Compose Material3 1.4+) with custom spatial spring damping (ζ ≈ 0.66) so width, height, corner radius, and split-bubble separation match iOS Dynamic Island rubber-band physics.',
      api: 'DynamicIslandTheme.kt',
      icon: <Sparkles className="w-5 h-5 text-neutral-800" />,
    },
    {
      index: '04',
      title: 'Privacy-Safe Accessibility Flags',
      detail:
        'Sets android:canRetrieveWindowContent="false" in XML config so the app strictly renders the floating island without reading screen text or third-party app contents.',
      api: 'dynamic_island_accessibility_config.xml',
      icon: <ShieldCheck className="w-5 h-5 text-neutral-800" />,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-neutral-900">
          Native Android System Architecture
        </h2>
        <p className="text-sm text-neutral-600 mt-1 max-w-2xl">
          How the exported Jetpack Compose project replicates iOS Dynamic Island mechanics on Android 12–16 devices using official system APIs and Material 3 Expressive tokens.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pillars.map((pillar) => (
          <div
            key={pillar.index}
            className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-neutral-400">
                {pillar.index}.
              </span>
              {pillar.icon}
            </div>
            <h3 className="font-display text-base font-semibold text-neutral-900">
              {pillar.title}
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">{pillar.detail}</p>
            <div className="pt-2 border-t border-neutral-100 font-mono text-xs text-neutral-500">
              {pillar.api}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-neutral-900">
          Gesture & State Machine Parity with iOS
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-xs text-neutral-500">
                <th className="py-2.5 pr-4 font-medium">State</th>
                <th className="py-2.5 pr-4 font-medium">Trigger</th>
                <th className="py-2.5 pr-4 font-medium">Target Geometry</th>
                <th className="py-2.5 font-medium">Gesture Exit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-700">
              <tr>
                <td className="py-3 pr-4 font-medium text-neutral-900">Idle</td>
                <td className="py-3 pr-4">0 active sessions</td>
                <td className="py-3 pr-4 font-mono text-xs tabular-nums">108dp × 32dp · r=20dp</td>
                <td className="py-3">Auto-expands on media or alert</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-neutral-900">Compact</td>
                <td className="py-3 pr-4">1 active Live Activity</td>
                <td className="py-3 pr-4 font-mono text-xs tabular-nums">222dp × 36dp · r=22dp</td>
                <td className="py-3">Tap to expand · Swipe left to dismiss</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-neutral-900">Split Bubble</td>
                <td className="py-3 pr-4">2 concurrent Live Activities</td>
                <td className="py-3 pr-4 font-mono text-xs tabular-nums">184dp + 36dp circle (8dp gap)</td>
                <td className="py-3">Tap right bubble to swap & expand</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-neutral-900">Expanded Card</td>
                <td className="py-3 pr-4">Tap or long-press pill</td>
                <td className="py-3 pr-4 font-mono text-xs tabular-nums">332dp × 164–194dp · r=36dp</td>
                <td className="py-3">Tap outside or swipe up to collapse</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-neutral-900">Transient Alert</td>
                <td className="py-3 pr-4">Buds pair, Face ID, Ringer</td>
                <td className="py-3 pr-4 font-mono text-xs tabular-nums">296dp × 64dp · r=32dp</td>
                <td className="py-3">Auto-settles after 3.2 seconds</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
