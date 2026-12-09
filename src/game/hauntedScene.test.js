import assert from 'node:assert/strict';
import test from 'node:test';
import { TILE_SIZE } from './collision.js';
import {
  collidesWithHauntedScene,
  EXTRA_HOUSES,
  NPCS,
  QUEST_DOOR,
  RUSTED_KEY_LOCATION,
} from './hauntedScene.js';
import { createNpcEntities } from './ecs/entities.js';
import { WORLD_MAP } from './worldMap.js';

test('derives the scene houses from the generated world map', () => {
  assert.equal(EXTRA_HOUSES.length, WORLD_MAP.houses.length);
  assert.deepEqual(
    EXTRA_HOUSES.map(({ id }) => id),
    WORLD_MAP.houses.map(({ id }) => id),
  );
  assert.equal(QUEST_DOOR.id, 'path-house-door');
  assert.deepEqual(RUSTED_KEY_LOCATION, WORLD_MAP.rustedKey);
  assert.equal(NPCS.length, 4);
});

test('blocks the added house walls and NPCs without blocking their approach tiles', () => {
  const house = EXTRA_HOUSES[0];
  const approach = {
    left: house.x * TILE_SIZE + 10,
    top: (house.y + house.height) * TILE_SIZE + 2,
    width: 20,
    height: 20,
  };
  const wall = {
    ...approach,
    top: (house.y + 1) * TILE_SIZE + 5,
  };
  const npcEntity = createNpcEntities({})[0];
  const npcBounds = {
    left: npcEntity.components.transform.x - 10,
    top: npcEntity.components.transform.y - 15,
    width: 20,
    height: 15,
  };

  assert.equal(collidesWithHauntedScene(approach), false);
  assert.equal(collidesWithHauntedScene(wall), true);
  assert.equal(collidesWithHauntedScene(npcBounds, [npcEntity]), true);
});

test('assigns each NPC a distinct animation block from the character atlas', () => {
  const atlas = {};
  const npcs = createNpcEntities(atlas);
  const sprites = npcs.map((npc) => npc.components.sprite);

  assert.ok(sprites.every((sprite) => sprite.atlas === atlas));
  assert.deepEqual(
    sprites.map(({ sourceX, sourceY }) => [sourceX, sourceY]),
    [[416, 232], [1552, 232], [1552, 992], [416, 992]],
  );
  assert.ok(
    sprites.every(
      (sprite) =>
        sprite.sourceX + 3 * sprite.frameStrideX + sprite.frameWidth <= 2304 &&
        sprite.sourceY + 3 * sprite.frameStrideY + sprite.frameHeight <= 1728,
    ),
  );
});
