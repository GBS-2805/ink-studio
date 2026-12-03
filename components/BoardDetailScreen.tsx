/**
 * Phone board detail sheet (approved mobile-first mock hi-B). Every value is
 * real: Added/Modified/By/Dimensions come from the board record, the well is
 * a real mini-render of the board, Elements lists the board's actual nodes.
 * The Versions tab from the mock is intentionally absent until version
 * history exists in the data model.
 * @license SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';

interface DetailElement {
  id: string;
  name: string;
  type: string;
}

interface BoardDetailScreenProps {
  name: string;
  createdAt: number;
  savedAt: number;
  w: number;
  h: number;
  thumbLarge?: string;
  elements: DetailElement[];
  userName: string;
  canDelete: boolean;
  onBack: () => void;
  onOpenCanvas: () => void;
  onRename: (name: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onElementTap: (id: string) => void;
  onSelectAll: () => void;
  onDone: () => void;
}

function fmtDate(ts: number): string {
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

function fmtModified(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay ? `today, ${time}` : fmtDate(ts);
}

export const BoardDetailScreen: React.FC<BoardDetailScreenProps> = ({
  name, createdAt, savedAt, w, h, thumbLarge, elements, userName, canDelete,
  onBack, onOpenCanvas, onRename, onDuplicate, onDelete, onElementTap, onSelectAll, onDone,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const commitRename = () => {
    setEditing(false);
    const next = draft.trim();
    if (next && next !== name) onRename(next);
    else setDraft(name);
  };

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#0A0A0D', color: '#F2F2F5', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <div style={{ height: 'calc(env(safe-area-inset-top, 0px) + 52px)', display: 'flex', alignItems: 'flex-end', padding: '0 18px 6px' }}>
        <button type="button" onClick={onBack} aria-label="Back to boards" className="focus-ring" style={{ marginLeft: -6, width: 44, height: 44, background: 'none', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F2F2F5" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></svg>
        </button>
      </div>

      <div style={{ position: 'relative', margin: '10px 24px 0', height: 250, borderRadius: 12, background: '#EFEFF1', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
        {thumbLarge ? (
          <img src={thumbLarge} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, #DEDEE3 1.1px, transparent 1.2px)', backgroundSize: '20px 20px' }} />
        )}
        <div style={{ position: 'absolute', right: 14, bottom: 14, display: 'flex', gap: 20, alignItems: 'center', background: 'rgba(26,26,32,0.92)', borderRadius: 999, padding: '10px 16px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A8A8B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 12h12" /></svg>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A8A8B2" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3.4" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /></svg>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A8A8B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
        </div>
        <div style={{ position: 'absolute', left: 14, bottom: 14, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(38,38,46,0.78)', backdropFilter: 'blur(6px)', borderRadius: 10, padding: '8px 10px', color: '#D9D9E0', fontSize: 11 }}>
          <b style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 400 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#D9D9E0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5" /><path d="M6 11l6-6 6 6" /></svg>
          </b>
          {w} × {h}
        </div>
      </div>

      <div style={{ padding: '20px 24px 0' }}>
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') { setEditing(false); setDraft(name); } }}
            style={{ width: '100%', fontSize: 24, fontWeight: 500, letterSpacing: '-0.01em', background: '#16161D', color: '#F2F2F5', border: '1px solid rgba(227,180,245,0.4)', borderRadius: 10, padding: '8px 12px', outline: 'none' }}
          />
        ) : (
          <div style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.01em', wordBreak: 'break-word' }}>{name}</div>
        )}
        <div style={{ fontSize: 13, color: '#5A5A66', marginTop: 5 }}>No description</div>
      </div>

      <div style={{ margin: '14px 24px 0' }}>
        {[
          ['Added', fmtDate(createdAt)],
          ['Modified', fmtModified(savedAt)],
          ['By', userName],
          ['Dimensions', `${w} × ${h}`],
        ].map(([k, v], i) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '10px 0', borderBottom: i === 3 ? 'none' : '1px solid rgba(255,255,255,0.06)' }}>
            <span style={{ fontSize: 14, color: '#8E8E99' }}>{k}</span>
            <span style={{ fontSize: 14, color: '#F2F2F5', fontWeight: k === 'By' ? 600 : 400 }}>{v}</span>
          </div>
        ))}
      </div>

      <div style={{ margin: '14px 24px 0', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 8, display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
        <button type="button" onClick={onOpenCanvas} className="focus-ring" style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#23232C', borderRadius: 10, padding: '10px 16px', fontSize: 14.5, fontWeight: 600, color: '#F2F2F5', border: 'none', cursor: 'pointer' }}>
          <span>Open canvas</span>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#F2F2F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>
        </button>
        <button type="button" onClick={() => { setMenuOpen((v) => !v); setConfirmDelete(false); }} aria-label="Board actions" className="focus-ring" style={{ color: '#8E8E99', fontSize: 20, letterSpacing: 2, paddingLeft: 8, background: 'none', border: 'none', cursor: 'pointer' }}>
          ···
        </button>
        {menuOpen && (
          <div style={{ position: 'absolute', right: 8, top: 52, width: 200, background: '#23232C', borderRadius: 14, padding: 6, zIndex: 40, boxShadow: '0 18px 40px rgba(0,0,0,0.5)' }}>
            <button type="button" onClick={() => { setMenuOpen(false); setEditing(true); }} className="focus-ring" style={{ width: '100%', minHeight: 42, padding: '0 12px', borderRadius: 10, textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#F2F2F5', background: 'none', border: 'none', cursor: 'pointer' }}>Rename board</button>
            <button type="button" onClick={() => { setMenuOpen(false); onDuplicate(); }} className="focus-ring" style={{ width: '100%', minHeight: 42, padding: '0 12px', borderRadius: 10, textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#F2F2F5', background: 'none', border: 'none', cursor: 'pointer' }}>Duplicate board</button>
            <button
              type="button"
              disabled={!canDelete}
              onClick={() => { if (!confirmDelete) { setConfirmDelete(true); return; } setMenuOpen(false); onDelete(); }}
              className="focus-ring"
              style={{ width: '100%', minHeight: 42, padding: '0 12px', borderRadius: 10, textAlign: 'left', fontSize: 13, fontWeight: 600, color: confirmDelete ? '#FCA5A5' : '#F2F2F5', opacity: canDelete ? 1 : 0.35, background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {!canDelete ? 'Delete board' : confirmDelete ? 'Tap again to delete' : 'Delete board'}
            </button>
          </div>
        )}
      </div>

      <div style={{ margin: '16px 24px 0', display: 'flex', gap: 30, alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: 12 }}>
        <span style={{ fontSize: 16, color: '#F2F2F5', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 9, position: 'relative' }}>
          Elements
          <span style={{ background: '#2A2A33', borderRadius: 7, padding: '2.5px 8px', fontSize: 12.5, color: '#C9C9CF' }}>{elements.length}</span>
          <span style={{ position: 'absolute', left: -2, right: -2, bottom: -13, height: 2, background: '#F2F2F5', borderRadius: 2 }} />
        </span>
      </div>

      <div style={{ margin: '0 24px', paddingBottom: 120 }}>
        {elements.length === 0 ? (
          <div style={{ padding: '18px 0', fontSize: 13, color: '#5A5A66' }}>Nothing on this board yet.</div>
        ) : (
          elements.map((el) => (
            <button key={el.id} type="button" onClick={() => onElementTap(el.id)} className="focus-ring" style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 12, padding: '12px 0', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'left', cursor: 'pointer' }}>
              <span style={{ width: 34, height: 34, borderRadius: 8, background: '#1B1B22', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                <span style={{ fontSize: 10, color: '#8E8E99', textTransform: 'uppercase' }}>{el.type.slice(0, 2)}</span>
              </span>
              <span style={{ fontSize: 14, color: '#F2F2F5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{el.name}</span>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: '#5A5A66', textTransform: 'capitalize' }}>{el.type}</span>
            </button>
          ))
        )}
      </div>

      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, padding: '12px 20px calc(env(safe-area-inset-bottom, 0px) + 20px)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(rgba(10,10,13,0), rgba(8,8,10,0.92) 50%)', zIndex: 25 }}>
        <button type="button" onClick={onSelectAll} className="focus-ring" style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#E3B4F5', fontSize: 15.5, fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#E3B4F5" strokeWidth="2" strokeLinecap="round"><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M9 9l6 6M15 9l-6 6" /></svg>
          Select all ({elements.length})
        </button>
        <button type="button" onClick={onDone} className="focus-ring" style={{ background: '#E3B4F5', color: '#3B1F4A', borderRadius: 999, padding: '13px 32px', fontSize: 15.5, fontWeight: 600, border: 'none', cursor: 'pointer', boxShadow: '0 8px 26px rgba(210,150,245,0.22)' }}>
          Done
        </button>
      </div>
    </div>
  );
};
