import { GameState } from '../types';

export type DockAction = 'play' | 'settings' | 'stop' | 'pause' | 'resume';

/** The dock's two tiles (left, right) for each game phase. */
export function dockActions(phase: GameState): [DockAction, DockAction] {
  if (phase === GameState.COUNTDOWN || phase === GameState.PLAYING) return ['stop', 'pause'];
  if (phase === GameState.PAUSED) return ['stop', 'resume'];
  return ['play', 'settings'];
}
