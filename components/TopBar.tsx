/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import {
  ChevronDown,
  Copy,
  CreditCard,
  FileCode,
  Flame,
  Grid3X3,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Maximize2,
  Moon,
  MoreHorizontal,
  Shapes,
  Sun,
  Trash2,
} from 'lucide-react';
import { Artboard, GridMode, SheetTab } from '../types';
import { ARTBOARD_PRESETS } from '../services/kitsData';

interface TopBarProps {
  artboard: Artboard;
  theme: 'dark' | 'light';
  hasSelection: boolean;
  zoom: number;
  gridMode: GridMode;
  onSelectArtboard: (ab: Artboard) => void;
  onToggleTheme: () => void;
  onOpenSheet: (tab: SheetTab) => void;
  onZoomFit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onCycleGrid: () => void;
  user?: { name: string; isGoogle: boolean } | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  artboard,
  theme,
  hasSelection,
  zoom,
  gridMode,
  onSelectArtboard,
  onToggleTheme,
  onOpenSheet,
  onZoomFit,
  onDuplicate,
  onDelete,
  onCycleGrid,
  user,
  onSignIn,
  onSignOut,
}) => {
  const [boardMenuOpen, setBoardMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const pillSurface =
    'bg-white/90 dark:bg-[#161618]/90 backdrop-blur-md border border-slate-200 dark:border-white/10 text-[#13151A] dark:text-[#F4EFE6] shadow-lg';

  return (
    <header className="fixed top-2.5 inset-x-0 z-30 pt-safe px-2.5 sm:px-5 pointer-events-none">
      <div className="max-w-3xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Board Selector Pill */}
        <div className="relative pointer-events-auto min-w-0">
          <button
            type="button"
            onClick={() => {
              setBoardMenuOpen((v) => !v);
              setMoreMenuOpen(false);
            }}
            className={`min-h-[42px] sm:min-h-[44px] px-3 sm:px-4 py-2 rounded-2xl flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium focus-ring ${pillSurface}`}
          >
            <span className="truncate max-w-[128px] min-[400px]:max-w-[160px] sm:max-w-[220px]">
              {artboard.name}
            </span>
            <ChevronDown size={15} className="text-slate-400 shrink-0" />
          </button>

          {boardMenuOpen && (
            <div className={`absolute left-0 mt-2 w-52 rounded-2xl p-1.5 z-50 ${pillSurface}`}>
              {ARTBOARD_PRESETS.map((ab) => (
                <button
                  key={ab.id}
                  type="button"
                  onClick={() => {
                    onSelectArtboard(ab);
                    setBoardMenuOpen(false);
                  }}
                  className={`w-full min-h-[44px] px-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between focus-ring ${
                    artboard.id === ab.id
                      ? 'bg-[#EB631B] text-[#13151A]'
                      : 'hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <span>{ab.name}</span>
                  <span className="font-mono-tabular opacity-75">
                    {ab.width}×{ab.height}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Floating Utility Cluster (Delete, Theme, Inspector, Overflow) */}
        <div className="relative flex items-center gap-1.5 shrink-0 pointer-events-auto">
          {/* Delete Selection */}
          <button
            type="button"
            onClick={onDelete}
            disabled={!hasSelection}
            aria-label="Delete selection"
            title="Delete selection"
            className={`min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] rounded-full flex items-center justify-center disabled:opacity-35 focus-ring ${pillSurface}`}
          >
            <Trash2 size={16} className={hasSelection ? 'text-rose-500' : ''} />
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className={`min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] rounded-full flex items-center justify-center focus-ring ${pillSurface}`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Inspector Trigger (desktop inline, mobile inside overflow) */}
          <button
            type="button"
            onClick={() => {
              onOpenSheet('inspector');
              setMoreMenuOpen(false);
            }}
            aria-label="Open design inspector"
            title="Design inspector"
            className={`hidden sm:flex min-w-[44px] min-h-[44px] rounded-full items-center justify-center focus-ring ${pillSurface}`}
          >
            <CreditCard size={16} />
          </button>

          {/* Overflow Menu (...) */}
          <button
            type="button"
            onClick={() => {
              setMoreMenuOpen((v) => !v);
              setBoardMenuOpen(false);
            }}
            aria-label="More studio actions"
            title="More actions"
            className={`min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] rounded-full flex items-center justify-center focus-ring ${pillSurface}`}
          >
            <MoreHorizontal size={17} />
          </button>

          {moreMenuOpen && (
            <div className={`absolute right-0 top-12 w-56 rounded-2xl p-1.5 z-50 space-y-1 ${pillSurface}`}>
              <button
                type="button"
                onClick={() => {
                  onZoomFit();
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[42px] px-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <span className="flex items-center gap-2.5">
                  <Maximize2 size={15} /> Fit Board
                </span>
                <span className="font-mono-tabular opacity-70">{Math.round(zoom * 100)}%</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenSheet('inspector');
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[42px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <CreditCard size={15} /> Design Inspector
              </button>
              <button
                type="button"
                disabled={!hasSelection}
                onClick={() => {
                  onDuplicate();
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[42px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 disabled:opacity-35 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <Copy size={15} /> Duplicate Selection
              </button>
              <button
                type="button"
                onClick={() => {
                  onCycleGrid();
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[42px] px-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <span className="flex items-center gap-2.5">
                  <Grid3X3 size={15} /> Grid Mode
                </span>
                <span className="font-mono-tabular opacity-70 capitalize">{gridMode}</span>
              </button>
              <div className="my-1 border-t border-slate-200 dark:border-white/10" />
              <button
                type="button"
                onClick={() => {
                  onOpenSheet('shapes');
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <Shapes size={15} /> Shapes
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenSheet('kits');
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <LayoutGrid size={15} /> Kits &amp; Tokens
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenSheet('images');
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <ImageIcon size={15} /> Images
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenSheet('figma');
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <FileCode size={15} /> Plug-ins
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenSheet('layers');
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <Layers size={15} /> Layers
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenSheet('motion');
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                <Flame size={15} /> Motion &amp; Export
              </button>
              <div className="my-1 border-t border-slate-200 dark:border-white/10" />
              <button
                type="button"
                onClick={() => {
                  if (user && user.isGoogle) onSignOut?.();
                  else onSignIn?.();
                  setMoreMenuOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring"
              >
                {user && user.isGoogle ? (
                  <>
                    <span
                      style={{
                        display: 'inline-flex',
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        background: '#4285F4',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 10,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flex: 'none',
                      }}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    {user.name}
                  </>
                ) : (
                  <>
                    <span
                      style={{
                        display: 'inline-flex',
                        width: 18,
                        height: 18,
                        borderRadius: 4,
                        background: '#fff',
                        color: '#4285F4',
                        fontWeight: 700,
                        fontSize: 11,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flex: 'none',
                      }}
                    >
                      G
                    </span>
                    Sign in with Google
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
