import { GameMode, GameState } from '../types';

export type DockAction = 'play' | 'settings' | 'stop' | 'pause' | 'resume' | 'reset';

/** The dock's two tiles (left, right) for each game phase. */
export function dockActions(phase: GameState, mode: GameMode = 'solo'): [DockAction, DockAction] {
  if (phase === GameState.TURNOVER) return ['stop', 'play'];
  if (phase === GameState.COUNTDOWN || phase === GameState.PLAYING) {
    return ['stop', mode === 'free' ? 'reset' : 'pause'];
  }
  if (phase === GameState.PAUSED) return ['stop', 'resume'];
  return ['play', 'settings'];
}
