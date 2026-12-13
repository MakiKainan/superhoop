import React from 'react';
import { Pause, Play, RotateCcw, Settings, Square } from 'lucide-react';
import { GameMode, GameState } from '../types';
import { DockAction, dockActions } from './dockLayout';

interface DockProps {
  phase: GameState;
  mode: GameMode;
  onPlay: () => void;
  onStop: () => void;
  onTogglePause: () => void;
  onOpenSettings: () => void;
  onResetScore: () => void;
}

const TILES: Record<DockAction, { label: string; Icon: typeof Play; color: string }> = {
  play: { label: 'Play', Icon: Play, color: 'bg-emerald-500/90 text-white' },
  resume: { label: 'Resume', Icon: Play, color: 'bg-emerald-500/90 text-white' },
  stop: { label: 'Stop', Icon: Square, color: 'bg-red-500/90 text-white' },
  pause: { label: 'Pause', Icon: Pause, color: 'bg-amber-400/90 text-neutral-900' },
  reset: { label: 'Reset score', Icon: RotateCcw, color: 'bg-amber-400/90 text-neutral-900' },
  settings: { label: 'Settings', Icon: Settings, color: 'bg-white/15 text-white' },
};

export const Dock: React.FC<DockProps> = ({ phase, mode, onPlay, onStop, onTogglePause, onOpenSettings, onResetScore }) => {
  const handlers: Record<DockAction, () => void> = {
    play: onPlay, resume: onTogglePause, pause: onTogglePause, stop: onStop, reset: onResetScore, settings: onOpenSettings,
  };
  return (
    <nav aria-label="Game controls" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex items-end gap-2.5 px-3.5 pt-2.5 pb-3 rounded-[30px] border border-white/30 bg-neutral-900/35 backdrop-blur-[22px] backdrop-saturate-[1.8] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_14px_34px_rgba(0,0,0,0.45)]">
      {dockActions(phase, mode).map(action => {
        const { label, Icon, color } = TILES[action];
        return (
          <div key={action} className="group relative flex flex-col items-center">
            <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-full bg-neutral-900/90 border border-white/20 px-3 py-1 text-xs font-mono text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              {label}
            </span>
            <button
              type="button"
              aria-label={label}
              onClick={event => { event.currentTarget.blur(); handlers[action](); }}
              className={`w-[52px] h-[52px] rounded-2xl flex items-center justify-center cursor-pointer border border-white/25 transition hover:-translate-y-1 ${color}`}
            >
              <Icon size={24} />
            </button>
          </div>
        );
      })}
    </nav>
  );
};
