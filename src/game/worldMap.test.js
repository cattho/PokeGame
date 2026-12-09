import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BLOCKED_TILE,
  collidesWithMap,
  MAP_COLUMNS,
  MAP_ROWS,
  TILE_SIZE,
} from './collision.js';
import { BIOME } from './mapAssets.js';
import { WORLD_MAP, buildWorldMap } from './worldMap.js';

function getBounds(position) {
  return {
    left: position.x - 12,
    top: position.y - 18,
    width: 24,
    height: 18,
  };
}

test('generates a 160x100 world with matching biome and collision grids', () => {
  const map = buildWorldMap();

  assert.equal(map.columns, MAP_COLUMNS);
  assert.equal(map.rows, MAP_ROWS);
  assert.equal(map.columns * map.rows, MAP_COLUMNS * MAP_ROWS);
  assert.equal(map.biome.length, MAP_COLUMNS * MAP_ROWS);
  assert.equal(map.collision.length, MAP_COLUMNS * MAP_ROWS);
  assert.equal(map.tileSize, TILE_SIZE);
  assert.ok(map.houses.length >= 5);
  assert.ok(map.trees.length > 0);
});

test('marks every house footprint and tree as blocked', () => {
  for (const house of WORLD_MAP.houses) {
    const { left, top, width, height } = house.footprint;
    for (let row = top; row < top + height; row += 1) {
      for (let column = left; column < left + width; column += 1) {
        assert.equal(
          WORLD_MAP.collision[row * MAP_COLUMNS + column],
          BLOCKED_TILE,
          `${house.id} footprint should be blocked at ${column},${row}`,
        );
      }
    }
  }

  for (const tree of WORLD_MAP.trees) {
    assert.equal(
      WORLD_MAP.collision[tree.row * MAP_COLUMNS + tree.column],
      BLOCKED_TILE,
    );
  }

  for (const pot of WORLD_MAP.flowerPots) {
    assert.equal(
      WORLD_MAP.collision[pot.row * MAP_COLUMNS + pot.column],
      BLOCKED_TILE,
    );
  }
});

test('keeps every path and plaza tile walkable', () => {
  for (let index = 0; index < WORLD_MAP.biome.length; index += 1) {
    if (
      WORLD_MAP.biome[index] !== BIOME.PATH
      && WORLD_MAP.biome[index] !== BIOME.PLAZA
    ) {
      continue;
    }
    assert.notEqual(WORLD_MAP.collision[index], BLOCKED_TILE);
  }

  assert.equal(WORLD_MAP.zones.plaza.right - WORLD_MAP.zones.plaza.left + 1, 7);
  assert.equal(WORLD_MAP.zones.plaza.bottom - WORLD_MAP.zones.plaza.top + 1, 5);
});

test('spawns the player and every NPC on walkable tiles', () => {
  assert.equal(collidesWithMap(WORLD_MAP.collision, getBounds(WORLD_MAP.playerSpawn)), false);

  for (const npc of WORLD_MAP.npcSpawns) {
    assert.equal(collidesWithMap(WORLD_MAP.collision, getBounds(npc)), false, npc.id);
    const waypoints = npc.patrol.waypoints;
    for (let index = 0; index < waypoints.length; index += 1) {
      const start = waypoints[index];
      const end = waypoints[(index + 1) % waypoints.length];
      assert.ok(
        start.x === end.x || start.y === end.y,
        `${npc.id} patrol turns diagonally`,
      );
      const steps = Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / 16);
      for (let step = 0; step <= steps; step += 1) {
        const position = {
          x: start.x + ((end.x - start.x) * step) / steps,
          y: start.y + ((end.y - start.y) * step) / steps,
        };
        assert.equal(
          collidesWithMap(WORLD_MAP.collision, getBounds(position)),
          false,
          `${npc.id} hits collision`,
        );
      }
    }
  }
});

test('creates the fixed ambient population and a reachable key', () => {
  const counts = WORLD_MAP.ambientSpawns.reduce((totals, spawn) => {
    totals[spawn.kind] = (totals[spawn.kind] ?? 0) + 1;
    return totals;
  }, {});

  assert.deepEqual(counts, { animal: 12, ghost: 12, lantern: 6 });

  for (const spawn of WORLD_MAP.ambientSpawns) {
    const position = spawn.position ?? spawn.waypoints[0];
    assert.notEqual(
      WORLD_MAP.biome[Math.floor(position.y / TILE_SIZE) * MAP_COLUMNS
        + Math.floor(position.x / TILE_SIZE)],
      BIOME.WATER,
      `${spawn.id} should not spawn on water`,
    );
  }

  assert.equal(collidesWithMap(WORLD_MAP.collision, getBounds(WORLD_MAP.rustedKey)), false);
  assert.equal(collidesWithMap(WORLD_MAP.collision, getBounds(WORLD_MAP.dockBell)), false);
  assert.notDeepEqual(WORLD_MAP.rustedKey, WORLD_MAP.dockBell);
  assert.ok(WORLD_MAP.dock.tiles.length > 0);
});
