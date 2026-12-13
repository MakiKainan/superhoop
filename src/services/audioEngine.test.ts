import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audioEngine } from './audioEngine';

test('volume defaults to 1 and setVolume clamps to [0, 1] without an AudioContext', () => {
  assert.equal(audioEngine.volume, 1);
  audioEngine.setVolume(0.4); assert.equal(audioEngine.volume, 0.4);
  audioEngine.setVolume(7);   assert.equal(audioEngine.volume, 1);
  audioEngine.setVolume(-1);  assert.equal(audioEngine.volume, 0);
});
