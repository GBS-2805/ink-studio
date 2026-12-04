/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { loadWheelSettings, saveWheelSettings, WheelPalette, WheelSettings } from '../services/wheelSettings';

interface WheelSettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

const INK = '#3B1F4A';
const SUB = '#8A8494';
const LAV = '#C98FE0';

const Toggle: React.FC<{ on: boolean; onChange: (v: boolean) => void; label: string }> = ({ on, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    onClick={() => onChange(!on)}
    className="relative shrink-0 rounded-full transition-colors duration-150"
    style={{ width: 48, height: 24, background: on ? INK : '#D9D4DE' }}
  >
    <span
      className="absolute top-[3px] rounded-full bg-white transition-transform duration-150"
      style={{ width: 18, height: 18, left: 3, transform: on ? 'translateX(24px)' : 'translateX(0)' }}
    />
  </button>
);

const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: (v: number) => string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, display, onChange }) => {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="pt-3">
      <div className="flex items-baseline justify-between">
        <span className="text-[13.5px] font-medium" style={{ color: INK }}>{label}</span>
        <span className="text-[11px]" style={{ color: SUB }}>{display(value)}</span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="wr-range mt-1.5 w-full"
        style={{ ['--fill' as never]: `${fill}%` }}
      />
    </div>
  );
};

const orbGooStyle: React.CSSProperties = {
  background:
    'radial-gradient(circle at 50% 46%, #FFC4D2 0%, #F4A0C8 42%, #C9A6E8 70%, rgba(228,210,240,0) 100%)',
};

const orbHeatStyle: React.CSSProperties = {
  background:
    'radial-gradient(circle at 44% 47%, #FFF476 0%, #FF9838 16%, #E85C4A 32%, #9A4A6E 48%, #3E4450 64%, rgba(62,68,80,0) 76%)',
};

export const WheelSettingsSheet: React.FC<WheelSettingsSheetProps> = ({ open, onClose }) => {
  const [ws, setWs] = useState<WheelSettings>(() => loadWheelSettings());

  if (!open) return null;

  const set = (patch: Partial<WheelSettings>) => {
    setWs(saveWheelSettings(patch));
  };

  const setPalette = (p: WheelPalette) => set({ palette: p });

  const cards: { key: WheelPalette; name: string; subs: string[]; orb: React.CSSProperties }[] = [
    { key: 'heat', name: 'Heat', subs: ['real bencho', 'thermal ramp'], orb: orbHeatStyle },
    { key: 'goo', name: 'Goo', subs: ['pink-to-violet', 'gradient cloud'], orb: orbGooStyle },
  ];

  const toggles: { key: keyof WheelSettings; name: string; sub: string }[] = [
    { key: 'magneticDock', name: 'Magnetic dock', sub: 'the nearest tool docks at the notch' },
    { key: 'flingInertia', name: 'Fling inertia', sub: 'flicks keep spinning with decay' },
    { key: 'fadeUnused', name: 'Fade unused orbs', sub: 'tools not in use sit frosted' },
    { key: 'showIcons', name: 'Show icons', sub: 'glyphs drawn on the orbs' },
  ];

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-label="Wheel settings">
      <div className="absolute inset-0 wr-fade" style={{ background: 'rgba(13,13,15,0.45)' }} onClick={onClose} />
      <div
        className="wr-sheet absolute bottom-0 left-0 right-0 mx-auto max-w-[520px] rounded-t-[28px]"
        style={{ background: '#FDFCFB', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex justify-center pt-2.5">
          <div className="h-1 w-10 rounded-full" style={{ background: '#D8D4DC' }} />
        </div>
        <div className="flex items-center justify-between px-6 pb-3 pt-1">
          <h2 className="text-[22px] font-bold" style={{ color: INK }}>Wheel</h2>
          <button
            type="button"
            aria-label="Close wheel settings"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ color: '#B9B3C0' }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
              <path d="M1 1 L12 12 M12 1 L1 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="h-px w-full" style={{ background: '#EBE7EF' }} />

        <div className="max-h-[62vh] overflow-y-auto px-6 pb-8 pt-4">
          <p
            className="mb-3 text-[10px] font-medium uppercase"
            style={{ color: SUB, letterSpacing: '0.18em' }}
          >
            Wheel palette
          </p>
          <div className="flex gap-3">
            {cards.map((c) => {
              const sel = ws.palette === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={sel}
                  onClick={() => setPalette(c.key)}
                  className="relative flex flex-1 items-center rounded-2xl px-3 py-3 text-left transition-colors"
                  style={{
                    background: '#FFFFFF',
                    border: `${sel ? 2 : 1}px solid ${sel ? LAV : '#E5E1EA'}`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="h-16 w-16 shrink-0 rounded-full"
                    style={c.orb}
                  />
                  <span className="ml-2 min-w-0">
                    <span className="block text-[15px] font-semibold" style={{ color: INK }}>{c.name}</span>
                    {c.subs.map((line) => (
                      <span key={line} className="block text-[10.5px] leading-[14px]" style={{ color: SUB }}>
                        {line}
                      </span>
                    ))}
                  </span>
                  {sel && (
                    <span
                      className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full"
                      style={{ background: LAV }}
                    >
                      <svg width="10" height="8" viewBox="0 0 10 8" aria-hidden="true">
                        <path d="M1 4 L4 7 L9 1" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p
            className="mb-1 mt-6 text-[10px] font-medium uppercase"
            style={{ color: SUB, letterSpacing: '0.18em' }}
          >
            Wheel settings
          </p>
          <div>
            {toggles.map((t) => (
              <div key={t.key} className="flex items-center justify-between py-2">
                <div className="flex min-w-0 items-baseline gap-3">
                  <span className="w-[118px] shrink-0 text-[13.5px] font-medium" style={{ color: INK }}>{t.name}</span>
                  <span className="truncate text-[11px]" style={{ color: SUB }}>{t.sub}</span>
                </div>
                <Toggle
                  on={Boolean(ws[t.key])}
                  onChange={(v) => set({ [t.key]: v } as Partial<WheelSettings>)}
                  label={t.name}
                />
              </div>
            ))}
            <Slider
              label="Wheel size"
              value={Math.round(ws.wheelSize * 100)}
              min={70}
              max={130}
              step={5}
              display={(v) => `${v}%`}
              onChange={(v) => set({ wheelSize: v / 100 })}
            />
            <Slider
              label="Corner distance"
              value={ws.cornerDistance}
              min={2}
              max={24}
              step={1}
              display={(v) => `${v} px`}
              onChange={(v) => set({ cornerDistance: v })}
            />
          </div>
        </div>
      </div>

      <style>{`
        .wr-sheet { animation: wr-slide-up 220ms cubic-bezier(0.32, 0.72, 0, 1); }
        .wr-fade { animation: wr-fade-in 220ms ease-out; }
        @keyframes wr-slide-up { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes wr-fade-in { from { opacity: 0; } to { opacity: 1; } }
        .wr-range {
          -webkit-appearance: none;
          appearance: none;
          height: 6px;
          border-radius: 3px;
          background: linear-gradient(to right, ${LAV} var(--fill, 50%), #EBE2F2 var(--fill, 50%));
          outline: none;
        }
        .wr-range:focus-visible { outline: 2px solid ${LAV}; outline-offset: 2px; }
        .wr-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: ${INK};
          border: 2px solid #FFFFFF;
          box-shadow: 0 1px 4px rgba(59, 31, 74, 0.35);
          cursor: pointer;
        }
        .wr-range::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: ${INK};
          border: 2px solid #FFFFFF;
          box-shadow: 0 1px 4px rgba(59, 31, 74, 0.35);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};
