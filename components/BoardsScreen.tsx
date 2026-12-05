/**
 * Phone boards list (approved mobile-first mock hi-C). Real data only: the
 * rows come from the boards index, thumbs are real mini-renders, and the
 * check ring marks the board that is open. "New board" starts a blank
 * 1080x1080 board, exactly what its caption says.
 * @license SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import type { BoardMeta } from '../services/boardCloud';

interface BoardsScreenProps {
  boards: BoardMeta[];
  activeId: string;
  onOpenBoard: (id: string) => void;
  onNewBoard: () => void;
  theme: 'dark' | 'light';
}

function relTime(ts: number): string {
  const now = Date.now();
  const d = new Date(ts);
  const nowD = new Date();
  const sameDay = d.getFullYear() === nowD.getFullYear() && d.getMonth() === nowD.getMonth() && d.getDate() === nowD.getDate();
  if (sameDay) {
    const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `Modified today, ${time}`;
  }
  const days = Math.floor((now - ts) / 86400000);
  if (days < 1) return 'Modified 1 day ago';
  if (days < 30) return `Modified ${days} day${days === 1 ? '' : 's'} ago`;
  return `Modified ${d.toLocaleDateString([], { month: 'short', year: 'numeric' })}`;
}

export const BoardsScreen: React.FC<BoardsScreenProps> = ({ boards, activeId, onOpenBoard, onNewBoard, theme }) => {
  const sorted = [...boards].sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0));
  return (
    <div style={{ position: 'absolute', inset: 0, background: theme === 'dark' ? '#0A0A0D' : '#F5F5F5', color: theme === 'dark' ? '#F2F2F5' : '#1B1B20', overflowY: 'auto', WebkitOverflowScrolling: 'touch', fontFamily: 'inherit' }}>
      <div style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 20px)', padding: 'calc(env(safe-area-inset-top, 0px) + 20px) 24px 0' }}>
        <div style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.01em' }}>Boards</div>
        <div style={{ fontSize: 13, color: theme === 'dark' ? '#8E8E99' : '#6B6B75', marginTop: 5 }}>
          {sorted.length} board{sorted.length === 1 ? '' : 's'}
        </div>
      </div>
      <div style={{ marginTop: 8 }}>
        {sorted.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => onOpenBoard(b.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 24px', width: '100%', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.055)', textAlign: 'left', cursor: 'pointer' }}
          >
            <div style={{ width: 60, height: 60, borderRadius: 10, background: theme === 'dark' ? '#1B1B22' : '#FFFFFF', border: theme === 'dark' ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.08)', overflow: 'hidden', flex: 'none', position: 'relative' }}>
              {b.thumb ? (
                <img src={b.thumb} alt="" width={60} height={60} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, ' + (theme === 'dark' ? '#33333E' : '#DFDFE3') + ' 1px, transparent 1.1px)', backgroundSize: '14px 14px' }} />
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 17, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.name}</div>
              <div style={{ fontSize: 13, color: theme === 'dark' ? '#8E8E99' : '#6B6B75', marginTop: 3 }}>{relTime(b.savedAt ?? Date.now())}</div>
              <div style={{ fontSize: 9, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.1em', color: theme === 'dark' ? '#6E6B78' : '#8A8A93', marginTop: 4 }}>{b.boards ?? 1} ARTBOARD{(b.boards ?? 1) === 1 ? '' : 'S'}</div>
            </div>
            <div style={{ marginLeft: 'auto', width: 40, height: 40, borderRadius: '50%', border: '2px solid #7A4A8C', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', opacity: b.id === activeId ? 1 : 0 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#E3B4F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M6.5 11.5L10 15l7.5-8" stroke="#3B1F4A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </div>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onNewBoard}
        style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '22px 24px 0', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '14px 16px', width: 'calc(100% - 48px)', background: 'none', textAlign: 'left', cursor: 'pointer' }}
      >
        <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'radial-gradient(circle at 34% 28%, #F4DDFF, #DFB0F5 60%, #CFA2EC)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', boxShadow: '0 6px 18px rgba(206,140,244,0.3)' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B1F4A" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
        </div>
        <div>
          <div style={{ fontSize: 17, fontWeight: 600 }}>New board</div>
          <div style={{ fontSize: 12.5, color: theme === 'dark' ? '#5A5A66' : '#8A8A93', marginTop: 3 }}>starts a blank 1080 × 1080</div>
        </div>
      </button>
      <div style={{ height: 'calc(env(safe-area-inset-bottom, 0px) + 28px)' }} />
    </div>
  );
};
