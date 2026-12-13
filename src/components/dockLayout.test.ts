import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../types';
import { dockActions } from './dockLayout';

test('dock shows Play/Settings outside a round, Stop/Pause in it, Stop/Resume when paused', () => {
  assert.deepEqual(dockActions(GameState.IDLE), ['play', 'settings']);
  assert.deepEqual(dockActions(GameState.GAMEOVER), ['play', 'settings']);
  assert.deepEqual(dockActions(GameState.COUNTDOWN), ['stop', 'pause']);
  assert.deepEqual(dockActions(GameState.PLAYING), ['stop', 'pause']);
  assert.deepEqual(dockActions(GameState.PAUSED), ['stop', 'resume']);
});
