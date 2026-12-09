import assert from 'node:assert/strict';
import test from 'node:test';
import { choques } from '../../data/choques.js';
import {
  collidesWithMap,
  MAP_COLUMNS,
  MAP_ROWS,
  TILE_SIZE,
} from './collision.js';
import { WORLD_MAP } from './worldMap.js';

function boxAt(column, row, width = 20, height = 20) {
  return {
    left: column * TILE_SIZE + 5,
    top: row * TILE_SIZE + 5,
    width,
    height,
  };
}

test('collision data matches the 160x100 map dimensions', () => {
  assert.equal(MAP_COLUMNS, 160);
  assert.equal(MAP_ROWS, 100);
  assert.equal(choques.length, MAP_COLUMNS * MAP_ROWS);
});

test('blocks water and house footprints from the generated world', () => {
  assert.equal(collidesWithMap(choques, boxAt(0, 0)), true);

  const house = WORLD_MAP.houses.find(({ id }) => id === 'quest-house');
  assert.ok(house);
  const { left, top } = house.footprint;
  assert.equal(collidesWithMap(choques, boxAt(left, top)), true);
});

test('allows the player spawn and keeps the map edges blocked', () => {
  const spawn = WORLD_MAP.playerSpawn;
  const spawnBounds = {
    left: spawn.x - 14,
    top: spawn.y - 20,
    width: 28,
    height: 20,
  };
  const outsideBounds = {
    left: MAP_COLUMNS * TILE_SIZE - 10,
    top: MAP_ROWS * TILE_SIZE - 10,
    width: 20,
    height: 20,
  };

  assert.equal(collidesWithMap(choques, spawnBounds), false);
  assert.equal(collidesWithMap(choques, outsideBounds), true);
});

test('keeps the south dock walkable so the key can be collected', () => {
  for (const tile of WORLD_MAP.dock.tiles) {
    const bounds = {
      left: (tile.column + 0.5) * TILE_SIZE - 12,
      top: (tile.row + 0.88) * TILE_SIZE - 18,
      width: 24,
      height: 18,
    };
    assert.equal(
      collidesWithMap(choques, bounds),
      false,
      `dock tile ${tile.column},${tile.row} should be walkable`,
    );
  }
});
