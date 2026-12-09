import assert from 'node:assert/strict';
import test from 'node:test';
import { collidesWithMap, TILE_SIZE } from '../collision.js';
import { collidesWithHauntedScene } from '../hauntedScene.js';
import { createNpcEntities, createPlayerEntity } from './entities.js';
import { createAmbientEntities } from './ambientEntities.js';
import { ANIMAL_ATLAS, GHOST_ATLAS } from '../spriteAssets.js';
import { updateNpcPatrols } from '../systems/patrolSystem.js';
import { choques } from '../../../data/choques.js';
import { WORLD_MAP } from '../worldMap.js';

function getBounds(position) {
  return {
    left: position.x - 12,
    top: position.y - 18,
    width: 24,
    height: 18,
  };
}

function overlaps(first, second) {
  return (
    first.left < second.left + second.width &&
    first.left + first.width > second.left &&
    first.top < second.top + second.height &&
    first.top + first.height > second.top
  );
}

function sampleRoute(waypoints) {
  const bounds = [];
  for (let index = 0; index < waypoints.length; index += 1) {
    const start = waypoints[index];
    const end = waypoints[(index + 1) % waypoints.length];
    const steps = Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / 16);
    for (let step = 0; step <= steps; step += 1) {
      bounds.push(
        getBounds({
          x: start.x + ((end.x - start.x) * step) / steps,
          y: start.y + ((end.y - start.y) * step) / steps,
        }),
      );
    }
  }
  return bounds;
}

function createWorld() {
  const player = createPlayerEntity({ ...WORLD_MAP.playerSpawn }, {});
  const npcs = createNpcEntities({});
  const animalAtlas = { id: 'animals' };
  const ghostAtlas = { id: 'ghosts' };
  const ambient = createAmbientEntities({
    animalAtlas,
    ghostAtlas,
    npcEntities: npcs,
    player,
  });
  return { player, npcs, ambient, animalAtlas, ghostAtlas };
}

test('places fixed, animated creatures and lanterns on walkable routes', () => {
  const { player, npcs, ambient, animalAtlas, ghostAtlas } = createWorld();
  const animals = ambient.filter(({ id }) => id.startsWith('animal-'));
  const ghosts = ambient.filter(({ id }) => id.startsWith('ghost-'));
  const lanterns = ambient.filter(({ components }) => components.light);
  const creatures = [...animals, ...ghosts];

  assert.equal(animals.length, 12);
  assert.equal(ghosts.length, 12);
  assert.equal(lanterns.length, 6);
  assert.ok(ghosts.every(({ components }) => !components.interactable));
  assert.ok(ghosts.every(({ components }) => !components.damage && !components.attack));
  assert.ok(lanterns.every(({ components }) => components.light.radius > 0));
  assert.equal(
    lanterns.filter(({ components }) => components.sprite.atlas === ghostAtlas).length,
    3,
  );
  assert.equal(
    lanterns.filter(({ components }) => components.sprite.atlas === animalAtlas).length,
    3,
  );

  const routes = [...npcs, ...creatures].map((entity) =>
    sampleRoute(entity.components.patrol.waypoints),
  );
  const playerBounds = getBounds(player.components.transform);

  for (let routeIndex = 0; routeIndex < routes.length; routeIndex += 1) {
    for (const bounds of routes[routeIndex]) {
      assert.equal(collidesWithMap(choques, bounds), false);
      assert.equal(collidesWithHauntedScene(bounds), false);
      assert.equal(overlaps(bounds, playerBounds), false);
    }
    for (let otherIndex = routeIndex + 1; otherIndex < routes.length; otherIndex += 1) {
      assert.ok(
        routes[routeIndex].every(
          (bounds) => !routes[otherIndex].some((other) => overlaps(bounds, other)),
        ),
        'patrol routes should not overlap',
      );
    }
  }
});

test('returns the same fixed spawns on every game start', () => {
  const first = createWorld();
  const second = createWorld();

  assert.deepEqual(
    first.ambient.map(({ components }) => components.transform),
    second.ambient.map(({ components }) => components.transform),
  );
  assert.deepEqual(
    first.ambient.map(({ id }) => id),
    second.ambient.map(({ id }) => id),
  );
});

test('ambient creatures use the same patrol movement as NPCs', () => {
  const { player, npcs, ambient } = createWorld();
  const patrolEntities = [
    ...npcs,
    ...ambient.filter(({ components }) => components.patrol),
  ];
  const creatures = patrolEntities.filter(({ id }) => id.startsWith('animal-'));
  const startingPositions = creatures.map(({ components }) => ({
    ...components.transform,
  }));
  patrolEntities.forEach(({ components }) => {
    components.patrol.waitRemaining = 0;
  });

  updateNpcPatrols(patrolEntities, player, 0.2);

  assert.ok(
    creatures.some(
      ({ components }, index) =>
        components.transform.x !== startingPositions[index].x ||
        components.transform.y !== startingPositions[index].y,
    ),
  );
});

test('all sprite animation crops stay inside their source sheets', () => {
  const regions = [
    ...Object.values(ANIMAL_ATLAS.animals).map((region) => ({
      ...region,
      layout: ANIMAL_ATLAS,
    })),
    { ...ANIMAL_ATLAS.lantern, layout: ANIMAL_ATLAS, rows: 1 },
    ...Object.values(GHOST_ATLAS.ghosts).map((region) => ({
      ...region,
      layout: GHOST_ATLAS,
    })),
    { ...GHOST_ATLAS.lantern, layout: GHOST_ATLAS, rows: 1 },
  ];

  for (const region of regions) {
    const frameWidth = region.frameWidth ?? region.layout.frameWidth;
    const frameHeight = region.frameHeight ?? region.layout.frameHeight;
    const frameStrideX = region.frameStrideX ?? region.layout.frameStrideX;
    const frameStrideY = region.frameStrideY ?? region.layout.frameStrideY;
    const columns = 4;
    const rows = region.rows ?? 4;

    assert.ok(region.x + (columns - 1) * frameStrideX + frameWidth <= 2304);
    assert.ok(region.y + (rows - 1) * frameStrideY + frameHeight <= 1728);
  }
});

test('keeps every ambient spawn inside the playable pixel area', () => {
  for (const spawn of WORLD_MAP.ambientSpawns) {
    const position = spawn.position ?? spawn.waypoints[0];
    assert.ok(position.x > 0 && position.x < WORLD_MAP.columns * TILE_SIZE);
    assert.ok(position.y > 0 && position.y < WORLD_MAP.rows * TILE_SIZE);
  }
});
