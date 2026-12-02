/**
 * TimelinePocket: the minimal thermal transport pill, top-center under the TopBar.
 * Rebuilt to the approved mockup v4 spec: play, timecode, one 2px thermal-gradient
 * scrub bar with a glowing orange playhead. No tick ruler, no keyframe diamonds,
 * no native range input.
 */
import React, { useRef } from 'react';
import { Pause, Play, Repeat, SlidersHorizontal } from 'lucide-react';
import { MotionState } from '../types';

interface TimelinePocketProps {
  motion: MotionState;
  sheetOpen: boolean;
  onMotionChange: (patch: Partial<MotionState>) => void;
  onOpenMotionSheet: () => void;
  onAnnounce: (msg: string) => void;
}

export const TimelinePocket: React.FC<TimelinePocketProps> = ({
  motion,
  sheetOpen,
  onMotionChange,
  onOpenMotionSheet,
  onAnnounce,
}) => {
  const scrubRef = useRef<HTMLDivElement>(null);
  const scrubbingRef = useRef(false);

  if (sheetOpen) return null;

  const durationMs = Math.max(1, motion.durationMs);
  const pct = Math.min(100, Math.max(0, (motion.currentTimeMs / durationMs) * 100));

  const setFromClientX = (clientX: number) => {
    const el = scrubRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0) return;
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    onMotionChange({ isPlaying: false, currentTimeMs: Math.round(p * motion.durationMs) });
  };

  const togglePlay = () => {
    const next = !motion.isPlaying;
    onMotionChange({ isPlaying: next });
    onAnnounce(next ? 'Playing timeline' : 'Paused timeline');
  };

  const nudge = (deltaMs: number) => {
    onMotionChange({
      isPlaying: false,
      currentTimeMs: Math.min(motion.durationMs, Math.max(0, motion.currentTimeMs + deltaMs)),
    });
  };

  return (
    <section
      aria-label="Timeline"
      className="relative z-20 flex justify-center px-3 pt-2.5 pointer-events-none"
      style={{ marginTop: 'calc(52px + env(safe-area-inset-top, 0px))' }}
    >
      <div className="pointer-events-auto flex items-center gap-1 h-[46px] px-1.5 rounded-full bg-[#0D0D0F]/90 ring-1 ring-white/10 shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={motion.isPlaying ? 'Pause timeline' : 'Play timeline'}
          className="min-h-[36px] min-w-[36px] rounded-full bg-[#EB631B] text-[#13151A] flex items-center justify-center focus-ring"
        >
          {motion.isPlaying ? <Pause size={14} /> : <Play size={14} />}
        </button>

        <button
          type="button"
          onClick={() => {
            onMotionChange({ loop: !motion.loop });
            onAnnounce(`Loop ${!motion.loop ? 'on' : 'off'}`);
          }}
          aria-label={`Loop ${motion.loop ? 'on' : 'off'}`}
          aria-pressed={motion.loop}
          className={`min-h-[28px] min-w-[28px] rounded-full flex items-center justify-center focus-ring ${
            motion.loop ? 'bg-[#FFB454]/15 text-[#FFB454]' : 'text-zinc-500'
          }`}
        >
          <Repeat size={13} />
        </button>

        {/* One 2px thermal scrub bar: dim track, brighter filled portion, glowing playhead */}
        <div
          ref={scrubRef}
          role="slider"
          tabIndex={0}
          aria-label="Timeline playhead"
          aria-valuemin={0}
          aria-valuemax={motion.durationMs}
          aria-valuenow={Math.round(motion.currentTimeMs)}
          onPointerDown={(e) => {
            scrubbingRef.current = true;
            try {
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            } catch {
              // Synthetic pointerId (probe environments): fine, pointerup still arrives here.
            }
            setFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (scrubbingRef.current) setFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            scrubbingRef.current = false;
          }}
          onPointerCancel={() => {
            scrubbingRef.current = false;
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') nudge(-100);
            else if (e.key === 'ArrowRight') nudge(100);
            else if (e.key === 'Home') onMotionChange({ isPlaying: false, currentTimeMs: 0 });
            else if (e.key === 'End') onMotionChange({ isPlaying: false, currentTimeMs: motion.durationMs });
            else return;
            e.preventDefault();
          }}
          className="relative flex-1 min-w-[96px] max-w-[150px] h-8 cursor-pointer touch-none focus-ring"
        >
          <div
            aria-hidden
            className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] rounded-full"
            style={{ background: 'linear-gradient(90deg, #4C7DFF, #8B5CF6, #FFB454)', opacity: 0.22 }}
          />
          <div
            aria-hidden
            className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] rounded-full"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #4C7DFF, #8B5CF6, #FFB454)',
            }}
          />
          <div
            aria-hidden
            className="absolute top-1/2 -translate-y-1/2 w-[7px] h-[7px] rounded-full"
            style={{
              left: `${pct}%`,
              marginLeft: -3.5,
              background: '#FF8A00',
              boxShadow: '0 0 10px 2px rgba(255,138,0,0.55)',
            }}
          />
        </div>

        <span className="font-mono-tabular text-[11px] text-zinc-400 whitespace-nowrap pr-0.5">
          {(motion.currentTimeMs / 1000).toFixed(2)}/{(motion.durationMs / 1000).toFixed(2)}s
        </span>

        <button
          type="button"
          onClick={() => {
            onOpenMotionSheet();
            onAnnounce('Opened motion sheet');
          }}
          aria-label="Open motion sheet"
          className="min-h-[28px] min-w-[28px] rounded-full text-zinc-500 flex items-center justify-center focus-ring"
        >
          <SlidersHorizontal size={13} />
        </button>
      </div>
    </section>
  );
};
