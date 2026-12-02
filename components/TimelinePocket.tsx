/**
 * TimelinePocket: the top timeline strip directly under the TopBar.
 * Reconstructed component (the AI Studio export shipped without this file):
 * transport, scrubbable playhead with beat grid, keyframe markers for the
 * current selection, and the opener for the full motion sheet.
 */
import React, { useMemo } from 'react';
import { Pause, Play, Repeat, SlidersHorizontal } from 'lucide-react';
import { MotionState, SceneNode } from '../types';

interface TimelinePocketProps {
  nodes: SceneNode[];
  selectedIds: string[];
  motion: MotionState;
  sheetOpen: boolean;
  onMotionChange: (patch: Partial<MotionState>) => void;
  onSelectIds: (ids: string[]) => void;
  onUpdateNode: (id: string, patch: Partial<SceneNode>, commit?: boolean) => void;
  onOpenMotionSheet: () => void;
  onAnnounce: (msg: string) => void;
}

export const TimelinePocket: React.FC<TimelinePocketProps> = ({
  nodes,
  selectedIds,
  motion,
  sheetOpen,
  onMotionChange,
  onSelectIds,
  onUpdateNode,
  onOpenMotionSheet,
  onAnnounce,
}) => {
  const beatTimes = useMemo(
    () =>
      Array.from({ length: Math.floor(motion.durationMs / (60000 / motion.bpm)) + 1 }).map(
        (_, i) => Math.round(i * (60000 / motion.bpm))
      ),
    [motion.durationMs, motion.bpm]
  );

  // Keyframe markers across every animated property of the selection.
  const markers = useMemo(() => {
    const out: { id: string; nodeId: string; nodeName: string; timeMs: number }[] = [];
    const scope = selectedIds.length > 0 ? selectedIds : nodes.map((n) => n.id);
    nodes
      .filter((n) => scope.includes(n.id))
      .forEach((n) => {
        const ts = new Set<number>();
        Object.values(n.keyframes || {}).forEach((track) =>
          track?.forEach((kf) => ts.add(kf.timeMs))
        );
        ts.forEach((t) =>
          out.push({ id: `${n.id}-${t}`, nodeId: n.id, nodeName: n.name, timeMs: t })
        );
      });
    return out.sort((a, b) => a.timeMs - b.timeMs);
  }, [nodes, selectedIds]);

  // The strip yields its space while a full-height sheet is open.
  if (sheetOpen) return null;

  const togglePlay = () => {
    const next = !motion.isPlaying;
    onMotionChange({ isPlaying: next });
    onAnnounce(next ? 'Playing timeline' : 'Paused timeline');
  };

  const pct = motion.durationMs > 0 ? (motion.currentTimeMs / motion.durationMs) * 100 : 0;

  return (
    <section
      aria-label="Timeline"
      className="relative z-20 px-2.5 py-2 bg-[#0D0D0F]/95 backdrop-blur border-b border-white/10"
      style={{ marginTop: "calc(52px + env(safe-area-inset-top, 0px))" }}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={motion.isPlaying ? 'Pause timeline' : 'Play timeline'}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-[#EB631B] text-[#13151A] flex items-center justify-center focus-ring"
        >
          {motion.isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>

        <button
          type="button"
          onClick={() => {
            onMotionChange({ loop: !motion.loop });
            onAnnounce(`Loop ${!motion.loop ? 'on' : 'off'}`);
          }}
          aria-label={`Loop ${motion.loop ? 'on' : 'off'}`}
          aria-pressed={motion.loop}
          className={`min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center focus-ring ${
            motion.loop ? 'bg-white/20 text-[#F4EFE6]' : 'bg-white/10 text-zinc-400'
          }`}
        >
          <Repeat size={15} />
        </button>

        <div className="flex-1 min-w-0">
          <div className="relative h-7" role="presentation">
            {beatTimes.map((bt) => (
              <button
                key={bt}
                type="button"
                aria-label={`Jump to beat ${bt}ms`}
                onClick={() => onMotionChange({ currentTimeMs: bt })}
                className="absolute top-0 w-[3px] h-2 rounded-full bg-white/25 hover:bg-[#FF8A00]"
                style={{
                  left: `calc(${(bt / motion.durationMs) * 100}% - 1.5px)`,
                }}
              />
            ))}
            {markers.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-label={`Keyframe of ${m.nodeName} at ${(m.timeMs / 1000).toFixed(2)}s`}
                onClick={() => {
                  onMotionChange({ isPlaying: false, currentTimeMs: m.timeMs });
                  onAnnounce(`At keyframe ${(m.timeMs / 1000).toFixed(2)}s`);
                }}
                className={`absolute top-1 w-2.5 h-2.5 -ml-1.5 rounded-full border focus-ring ${
                  Math.abs(m.timeMs - motion.currentTimeMs) < 40
                    ? 'bg-[#EB631B] border-[#EB631B]'
                    : 'bg-[#F4EFE6] border-black/40'
                }`}
                style={{ left: `${(m.timeMs / motion.durationMs) * 100}%` }}
              />
            ))}
            <div
              aria-hidden
              className="absolute top-2 h-[3px] w-6 rounded-full bg-[#EB631B]"
              style={{ left: `calc(${pct}% - 12px)` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={motion.durationMs}
            step={motion.beatSnap ? Math.round(60000 / motion.bpm) : 20}
            value={motion.currentTimeMs}
            onChange={(e) =>
              onMotionChange({
                isPlaying: false,
                currentTimeMs: parseFloat(e.target.value),
              })
            }
            aria-label="Timeline playhead"
            className="w-full accent-[#EB631B] h-5 -mt-1"
          />
        </div>

        <span className="font-mono-tabular text-[11px] text-zinc-400 whitespace-nowrap">
          {(motion.currentTimeMs / 1000).toFixed(2)}/{(motion.durationMs / 1000).toFixed(2)}s
        </span>

        <button
          type="button"
          onClick={() => {
            onOpenMotionSheet();
            onAnnounce('Opened motion sheet');
          }}
          aria-label="Open motion sheet"
          className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 text-[#F4EFE6] flex items-center justify-center focus-ring"
        >
          <SlidersHorizontal size={16} />
        </button>
      </div>
    </section>
  );
};
