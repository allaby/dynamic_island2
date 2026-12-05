import React from 'react';
import {
  MONET_PALETTES,
  SPRING_SPECS,
} from '../data/monetThemes';
import {
  MonetPalette,
  MonetThemeId,
  SpringMotionSpec,
  SpringPresetId,
} from '../types/island';

interface MotionColorControlsProps {
  selectedTheme: MonetThemeId;
  palette: MonetPalette;
  selectedSpring: SpringPresetId;
  customStiffness: number;
  customDamping: number;
  onSelectTheme: (id: MonetThemeId) => void;
  onSelectSpring: (id: SpringPresetId) => void;
  onChangeStiffness: (val: number) => void;
  onChangeDamping: (val: number) => void;
  onTestExpand: () => void;
}

export const MotionColorControls: React.FC<MotionColorControlsProps> = ({
  selectedTheme,
  palette,
  selectedSpring,
  customStiffness,
  customDamping,
  onSelectTheme,
  onSelectSpring,
  onChangeStiffness,
  onChangeDamping,
  onTestExpand,
}) => {
  const tokenSwatches = [
    { label: 'primary', hex: palette.primary },
    { label: 'primaryContainer', hex: palette.primaryContainer },
    { label: 'secondaryContainer', hex: palette.secondaryContainer },
    { label: 'tertiary', hex: palette.tertiary },
    { label: 'surfaceContainer', hex: palette.surfaceContainer },
    { label: 'islandSurface', hex: palette.islandSurface },
  ];

  const dampingRatio = (customDamping / (2 * Math.sqrt(customStiffness))).toFixed(2);

  return (
    <div className="space-y-8">
      {/* Section 1: Monet Dynamic Color Seed */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-neutral-900">
            01. Dynamic Color Seed (Monet Engine)
          </h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            Derives Material 3 tonal tokens from the active Android wallpaper and blends them onto the obsidian camera cutout.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.values(MONET_PALETTES) as MonetPalette[]).map((item) => {
            const active = item.id === selectedTheme;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTheme(item.id)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-neutral-900 bg-white shadow-xs'
                    : 'border-neutral-200 bg-white/70 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-5 h-5 rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: item.seedHex }}
                  />
                  <span
                    className="w-5 h-5 rounded-full border border-black/10 shrink-0 -ml-3"
                    style={{ backgroundColor: item.primary }}
                  />
                </div>
                <div className="text-xs font-semibold text-neutral-900 truncate">{item.name}</div>
                <div className="font-mono text-[11px] text-neutral-500 mt-0.5">{item.seedHex}</div>
              </button>
            );
          })}
        </div>

        {/* Tonal Role Readout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
          {tokenSwatches.map((swatch) => (
            <div
              key={swatch.label}
              className="flex items-center gap-2.5 px-3 py-2 bg-white border border-neutral-200 rounded-xl"
            >
              <span
                className="w-6 h-6 rounded-lg border border-black/10 shrink-0"
                style={{ backgroundColor: swatch.hex }}
              />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-neutral-700 truncate">{swatch.label}</div>
                <div className="font-mono text-[11px] text-neutral-400 tabular-nums">{swatch.hex}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <hr className="border-neutral-200" />

      {/* Section 2: Material 3 Expressive MotionScheme */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-900">
              02. Expressive Spatial Spring Physics
            </h2>
            <p className="text-sm text-neutral-500 mt-0.5">
              Matches iOS Dynamic Island rubber-band elasticity using Material 3 Expressive spring tokens.
            </p>
          </div>
          <button
            type="button"
            onClick={onTestExpand}
            className="h-9 px-3.5 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            Trigger Spring Morph
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(Object.values(SPRING_SPECS) as SpringMotionSpec[]).map((spec) => {
            const active = spec.id === selectedSpring;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => onSelectSpring(spec.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-neutral-900 bg-white shadow-xs'
                    : 'border-neutral-200 bg-white/70 hover:bg-white'
                }`}
              >
                <div className="text-xs font-semibold text-neutral-900">{spec.label}</div>
                <div className="font-mono text-[11px] text-neutral-500 mt-1 tabular-nums">
                  k={spec.stiffness} · ζ={spec.dampingRatioLabel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Fine-tune Sliders */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-medium text-neutral-700 mb-1.5">
              <span>Spring Stiffness (stiffness)</span>
              <span className="font-mono tabular-nums text-neutral-900">{customStiffness}</span>
            </div>
            <input
              type="range"
              min={180}
              max={680}
              step={10}
              value={customStiffness}
              onChange={(e) => onChangeStiffness(Number(e.target.value))}
              className="w-full accent-neutral-900 cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-neutral-700 mb-1.5">
              <span>Damping Coefficient (dampingRatio ≈ {dampingRatio})</span>
              <span className="font-mono tabular-nums text-neutral-900">{customDamping}</span>
            </div>
            <input
              type="range"
              min={16}
              max={42}
              step={1}
              value={customDamping}
              onChange={(e) => onChangeDamping(Number(e.target.value))}
              className="w-full accent-neutral-900 cursor-pointer"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
