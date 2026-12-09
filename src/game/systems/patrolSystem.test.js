import assert from 'node:assert/strict';
import test from 'node:test';
import { choques } from '../../../data/choques.js';
import {
  collidesWithMap,
  TILE_SIZE,
} from '../collision.js';
import { collidesWithHauntedScene, NPCS } from '../hauntedScene.js';
import { createNpcEntities, createPlayerEntity } from '../ecs/entities.js';
import { updateNpcPatrols } from './patrolSystem.js';

test('keeps every patrol loop inside walkable, axis-aligned paths', () => {
  for (const npc of NPCS) {
    const waypoints = npc.patrol.waypoints;
    for (let index = 0; index < waypoints.length; index += 1) {
      const start = waypoints[index];
      const end = waypoints[(index + 1) % waypoints.length];
      assert.ok(start.x === end.x || start.y === end.y, `${npc.id} route turns diagonally`);

      const distance = Math.hypot(end.x - start.x, end.y - start.y);
      const steps = Math.ceil(distance / (TILE_SIZE / 8));
      for (let step = 0; step <= steps; step += 1) {
        const x = start.x + ((end.x - start.x) * step) / steps;
        const y = start.y + ((end.y - start.y) * step) / steps;
        const bounds = { left: x - 12, top: y - 18, width: 24, height: 18 };

        assert.equal(collidesWithMap(choques, bounds), false, `${npc.id} hits map collision`);
        assert.equal(
          collidesWithHauntedScene(bounds),
          false,
          `${npc.id} hits a house`,
        );
      }
    }
  }
});

test('walks, animates, and pauses its patrol while dialogue is open', () => {
  const npcs = createNpcEntities({});
  const player = createPlayerEntity({ x: 0, y: 0 }, {});
  const mara = npcs[0];
  const { transform, movement, patrol } = mara.components;
  const startingX = transform.x;
  patrol.waitRemaining = 0;

  updateNpcPatrols(npcs, player, 0.2);

  assert.ok(transform.x > startingX);
  assert.equal(movement.facing, 'right');
  assert.equal(movement.frame, 1);

  const movingX = transform.x;
  updateNpcPatrols(npcs, player, 0.2, true);
  assert.equal(transform.x, movingX);
});

test('stops before walking into the player', () => {
  const npcs = createNpcEntities({});
  const mara = npcs[0];
  const { transform, patrol } = mara.components;
  const startingPosition = { ...transform };
  const player = createPlayerEntity(
    { x: transform.x + 26, y: transform.y },
    {},
  );
  patrol.waitRemaining = 0;

  updateNpcPatrols(npcs, player, 0.05);

  assert.deepEqual(transform, startingPosition);
});
