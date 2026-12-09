import assert from 'node:assert/strict';
import test from 'node:test';
import { updateCamera } from './cameraSystem.js';

test('keeps the player aligned with the viewport using rendered sprite height', () => {
  const camera = { x: 0, y: 0 };
  const player = {
    components: {
      transform: { x: 1200, y: 1200 },
      sprite: { frameHeight: 280, renderHeight: 72 },
    },
  };

  updateCamera(camera, player, { width: 1600, height: 900 });

  assert.equal(camera.x, -400);
  assert.equal(camera.y, -714);
});
