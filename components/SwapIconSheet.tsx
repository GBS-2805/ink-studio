/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * SwapIconSheet: the icon swap picker. Search or pick a stock glyph; the target
 * keeps its size, position and color and its path atoms stay editable.
 * Kept out of the main bundle: the icon catalog loads lazily on first open.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { SceneNode } from '../types';
import {
  ensureCatalog,
  getCatalog,
  iconForLucideName,
  matchCatalogAnchors,
  anchorsToSvgD,
  type IconGeom,
} from '../services/blockIcons';

/* mirror of iconCatalog's categories; duplicated so the sheet itself stays lazy */
const CATS = ['Currency', 'Interface', 'Marks', 'Media', 'Weather', 'Arrows', 'Communication', 'Files', 'Tech', 'Objects', 'Symbols'];

export type SwapTarget =
  | { kind: 'path'; nodeId: string }
  | { kind: 'block'; nodeId: string; iconName: string };

interface Props {
  target: SwapTarget | null;
  nodes: SceneNode[];
  onClose: () => void;
  onPick: (entry: IconGeom) => void;
}

export const SwapIconSheet: React.FC<Props> = ({ target, nodes, onClose, onPick }) => {
  const [list, setList] = useState<IconGeom[] | null>(() => (getCatalog() ? Array.from(getCatalog()!.values()) : null));
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('All');
  /* When the sheet opens from a block-icon tap, that same tap's trailing click
   * lands inside the freshly mounted sheet and would instantly pick an icon or
   * close it. Swallow clicks for a beat after the sheet opens. */
  const openedAt = useRef(0);
  const freshTap = () => performance.now() - openedAt.current < 450;

  useEffect(() => {
    let on = true;
    ensureCatalog().then((m) => { if (on) setList(Array.from(m.values())); });
    return () => { on = false; };
  }, []);

  useEffect(() => {
    if (target) { setQ(''); setCat('All'); openedAt.current = performance.now(); }
  }, [target]);

  const currentId = useMemo<string | null>(() => {
    if (!target) return null;
    if (target.kind === 'path') {
      const n = nodes.find((x) => x.id === target.nodeId);
      if (!n || n.type !== 'path') return null;
      const withIcon = n as { iconId?: string };
      if (withIcon.iconId) return withIcon.iconId;
      return matchCatalogAnchors(n.anchors)?.id ?? null;
    }
    return iconForLucideName(target.iconName)?.id ?? null;
  }, [target, nodes]);

  const shown = useMemo(() => {
    if (!list) return [];
    const needle = q.trim().toLowerCase();
    return list.filter((e) => (cat === 'All' || e.category === cat) && (!needle || e.name.toLowerCase().includes(needle)));
  }, [list, q, cat]);

  if (!target) return null;

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-label="Swap icon">
      <div className="absolute inset-0 bg-black/50" onClick={() => { if (!freshTap()) onClose(); }} />
      <div className="absolute inset-x-2 bottom-2 top-[14%] md:inset-y-2 md:left-auto md:right-2 md:w-[380px] rounded-3xl bg-[#141419]/95 backdrop-blur-md border border-white/15 shadow-2xl flex flex-col overflow-hidden">
        <div className="pt-2 flex justify-center">
          <div className="w-9 h-1 rounded-full bg-white/25" />
        </div>
        <div className="px-5 pt-3 pb-1 flex items-start justify-between">
          <div>
            <div className="text-[17px] font-bold text-white leading-tight">Swap icon</div>
            <div className="text-[8.5px] tracking-widest text-white/45 mt-0.5" style={{ fontFamily: 'ui-monospace, monospace' }}>
              KEEPS ITS SIZE, POSITION AND COLOR
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/80 active:scale-95 transition"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M2 2 l10 10 M12 2 l-10 10" />
            </svg>
          </button>
        </div>
        <div className="px-5 py-2">
          <div className="h-9 rounded-xl bg-white/5 border border-white/10 flex items-center px-3 gap-2">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.4" strokeLinecap="round">
              <circle cx="6" cy="6" r="4.2" />
              <path d="M9.2 9.2 L12 12" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={list ? `Search ${list.length} icons` : 'Loading icons…'}
              className="bg-transparent outline-none focus-visible:outline-2 focus-visible:outline-offset-2 text-[12px] text-white placeholder:text-white/40 flex-1 min-w-0"
            />
          </div>
        </div>
        {list && (
          <div className="px-5 pb-2 flex flex-wrap gap-1.5">
            {['All', ...CATS].map((c) => {
              const active = c === cat;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`px-2.5 h-[26px] rounded-full text-[9px] transition active:scale-95 border ${
                    active
                      ? 'bg-[#7c5cfa]/30 border-[#a78bfa]/85 text-[#e6ddff]'
                      : 'bg-white/5 border-white/10 text-white/50'
                  }`}
                  style={{ fontFamily: 'ui-monospace, monospace' }}
                >
                  {c}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-5 pb-5">
          {!list ? (
            <div className="text-[11px] text-white/40 py-6 text-center">Loading icons…</div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {shown.map((e) => {
                const cur = e.id === currentId;
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => { if (freshTap()) return; onPick(e); onClose(); }}
                    className={`rounded-xl p-2 pt-2.5 flex flex-col items-center gap-1.5 transition active:scale-95 border ${
                      cur
                        ? 'bg-[#7c5cfa]/25 border-[#a78bfa]/90'
                        : 'bg-white/[0.045] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <svg viewBox="0 0 96 96" className="w-8 h-8" aria-hidden="true">
                      <path
                        d={anchorsToSvgD(e.anchors, !!e.anchors[e.anchors.length - 1]?.close)}
                        fill="none"
                        stroke={cur ? '#efe9ff' : '#e8e8ee'}
                        strokeWidth={8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span
                      className={`text-[7px] leading-none truncate max-w-full ${cur ? 'text-[#a78bfa]' : 'text-white/45'}`}
                      style={{ fontFamily: 'ui-monospace, monospace' }}
                    >
                      {cur ? 'CURRENT' : e.name.toUpperCase()}
                    </span>
                  </button>
                );
              })}
              {shown.length === 0 && (
                <div className="col-span-4 text-[11px] text-white/40 py-6 text-center">No icon matches “{q}”.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
