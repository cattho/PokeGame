import assert from 'node:assert/strict';
import test from 'node:test';
import { createPlayerEntity } from '../ecs/entities.js';
import { updatePlayerAnimation } from './playerAnimationSystem.js';

function createPlayer() {
  return createPlayerEntity({ x: 100, y: 120 }, {});
}

test('keeps Sophia on the first facing frame while idle', () => {
  const player = createPlayer();
  const { movement } = player.components;

  movement.frame = 3;
  updatePlayerAnimation(player, false, 1);
  assert.equal(movement.animationKey, 'down');
  assert.equal(movement.frame, 0);
  assert.equal(movement.elapsed, 0);
});

test('cycles the matching four-direction walking loop and returns to idle when stopped', () => {
  const player = createPlayer();
  const { movement } = player.components;

  movement.facing = 'left';
  updatePlayerAnimation(player, true, 0.12);
  assert.equal(movement.animationKey, 'walkLeft');
  assert.equal(movement.frame, 1);

  updatePlayerAnimation(player, false, 0.12);
  assert.equal(movement.animationKey, 'left');
  assert.equal(movement.frame, 0);
});
