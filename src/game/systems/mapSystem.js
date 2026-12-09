import { MAP_COLUMNS, MAP_ROWS, TILE_SIZE } from '../collision.js';
import { BIOME, getTerrainTileSource } from '../mapAssets.js';
import { WORLD_MAP } from '../worldMap.js';

export function getVisibleTileRange(camera, canvas) {
  const firstColumn = Math.max(0, Math.floor(-camera.x / TILE_SIZE));
  const lastColumn = Math.min(
    MAP_COLUMNS - 1,
    Math.ceil((canvas.width - camera.x) / TILE_SIZE),
  );
  const firstRow = Math.max(0, Math.floor(-camera.y / TILE_SIZE));
  const lastRow = Math.min(
    MAP_ROWS - 1,
    Math.ceil((canvas.height - camera.y) / TILE_SIZE),
  );
  return { firstColumn, lastColumn, firstRow, lastRow };
}

export function getBiomeAt(map, column, row) {
  if (column < 0 || row < 0 || column >= map.columns || row >= map.rows) {
    return null;
  }
  return map.biome[row * map.columns + column];
}

export function getTerrainTileForCell(map, column, row) {
  const biome = getBiomeAt(map, column, row);
  if (biome === null) {
    return null;
  }
  return getTerrainTileSource(biome, column, row);
}

export function prepareMap(map = WORLD_MAP) {
  if (map.biome.length !== map.columns * map.rows) {
    throw new Error('La rejilla de biomas no coincide con las dimensiones del mapa.');
  }
  if (map.collision.length !== map.columns * map.rows) {
    throw new Error('La rejilla de colisiones no coincide con las dimensiones del mapa.');
  }
  return map;
}

export function getWaterAnimationCells(map, camera, canvas) {
  const range = getVisibleTileRange(camera, canvas);
  const cells = [];
  for (let row = range.firstRow; row <= range.lastRow; row += 1) {
    for (let column = range.firstColumn; column <= range.lastColumn; column += 1) {
      if (getBiomeAt(map, column, row) === BIOME.WATER) {
        cells.push({ column, row });
      }
    }
  }
  return cells;
}
