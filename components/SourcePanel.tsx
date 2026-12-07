import React from 'react';

interface SourcePanelProps {
  slug: string;
  kit: string;
  initialSource: string | null;
  originalUrl: string;
  onApply: (text: string) => void;
  onReset: () => void;
  onClose: () => void;
}

/* Full-screen editor for a block's own public source code. The block
   re-renders itself from whatever is applied here. */
export const SourcePanel: React.FC<SourcePanelProps> = ({ slug, kit, initialSource, originalUrl, onApply, onReset, onClose }) => {
  const [text, setText] = React.useState(initialSource || '');
  const [err, setErr] = React.useState<string | null>(null);
  const [ready, setReady] = React.useState(initialSource !== null);

  React.useEffect(() => {
    if (initialSource !== null) { setReady(true); return; }
    let alive = true;
    fetch(originalUrl)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('HTTP ' + r.status))))
      .then((t) => { if (alive) { setText(t); setReady(true); } })
      .catch((e) => { if (alive) { setErr('Could not load the original: ' + String((e && e.message) || e)); setReady(true); } });
    return () => { alive = false; };
  }, [initialSource, originalUrl]);

  const lines = text ? text.split('\n').length : 0;
  const doReset = () => {
    if (initialSource !== null) { onReset(); return; }
    fetch(originalUrl).then((r) => r.text()).then((t) => setText(t)).catch(() => { /* keep current */ });
  };

  return (
    <div className="fixed inset-0 flex flex-col" style={{ zIndex: 90, background: 'rgba(9,9,11,0.98)' }}>
      <div className="flex items-center justify-between border-b border-white/10 px-4 pb-3 pt-4">
        <button type="button" onClick={onClose} aria-label="Close source editor" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-zinc-200">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div className="min-w-0 text-center">
          <div className="truncate text-xs font-semibold uppercase tracking-wider text-zinc-100">SOURCE · {slug}</div>
          <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-zinc-500">{kit} · {lines} lines</div>
        </div>
        <div className="h-10 w-10" />
      </div>
      <p className="px-4 pt-3 text-[11px] leading-relaxed text-zinc-400">This is the block's own public source code. Applying re-renders the block straight from it.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="mx-4 mt-3 min-h-0 flex-1 resize-none rounded-xl border border-white/10 bg-zinc-900/80 p-3 font-mono text-[12px] leading-relaxed text-zinc-100 outline-none"
        placeholder="Loading the block's source…"
      />
      {err ? <div className="px-4 pt-2 text-[11px] text-red-400">{err}</div> : null}
      <div className="flex items-center gap-3 px-4 pb-6 pt-3">
        <button type="button" onClick={doReset} className="h-11 flex-1 rounded-xl bg-white/10 text-xs font-semibold uppercase tracking-wider text-zinc-200">
          Reset to original
        </button>
        <button
          type="button"
          disabled={!ready || !text.trim()}
          onClick={() => onApply(text)}
          className="h-11 flex-1 rounded-xl bg-[#EB631B] text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-40"
        >
          Apply
        </button>
      </div>
    </div>
  );
};
