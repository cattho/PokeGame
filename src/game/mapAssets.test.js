import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BIOME,
  getHouseRenderSize,
  getSheetCrop,
  getTerrainTileSource,
  getTerrainTileSources,
  HOUSE_CROPS,
  MAP_SHEETS,
  resolveTerrainLayout,
  SHEET_SPRITES,
  TERRAIN_BLOCKS,
  TERRAIN_SHEET_COLUMNS,
  TERRAIN_SHEET_ROWS,
  TERRAIN_SOURCE_TILE,
  hashCell,
} from './mapAssets.js';

const SHEET_WIDTH = 2304;
const SHEET_HEIGHT = 1728;

test('describes the new terrain sheet as a 16x12 grid of 144px tiles', () => {
  assert.equal(TERRAIN_SHEET_COLUMNS, 16);
  assert.equal(TERRAIN_SHEET_ROWS, 12);
  assert.equal(TERRAIN_SOURCE_TILE, 144);
  assert.equal(TERRAIN_SHEET_COLUMNS * TERRAIN_SOURCE_TILE, SHEET_WIDTH);
  assert.equal(TERRAIN_SHEET_ROWS * TERRAIN_SOURCE_TILE, SHEET_HEIGHT);
  assert.equal(MAP_SHEETS.terreno.file, 'tileset.png');
  assert.equal(MAP_SHEETS.casas1.file, 'casas1.png');
  assert.equal(MAP_SHEETS.casas2.file, 'casas2.png');
});

test('reads the loaded sheet dimensions and resolves the real grid', () => {
  assert.deepEqual(
    resolveTerrainLayout({ naturalWidth: SHEET_WIDTH, naturalHeight: SHEET_HEIGHT }),
    {
      width: SHEET_WIDTH,
      height: SHEET_HEIGHT,
      tileSize: 144,
      columns: 16,
      rows: 12,
      exact: true,
    },
  );
  assert.equal(resolveTerrainLayout({ naturalWidth: 0, naturalHeight: 0 }), null);
  assert.equal(resolveTerrainLayout(null), null);
});

test('reports sx, sy, sw and sh for every terrain and sprite crop', () => {
  const sources = getTerrainTileSources(144);
  for (const biome of Object.values(BIOME)) {
    const entry = sources.find((source) => source.biome === biome);
    assert.ok(entry, `biome ${biome} should report its crop`);
    assert.equal(entry.sx, entry.columna * 144);
    assert.equal(entry.sy, entry.fila * 144);
    assert.equal(entry.sw, 144);
    assert.equal(entry.sh, 144);
  }
  for (const sprite of ['dock', 'tree', 'detail']) {
    const entry = sources.find((source) => source.sprite === sprite);
    assert.ok(entry, `sprite ${sprite} should report its crop`);
    assert.deepEqual(
      getSheetCrop(SHEET_SPRITES[sprite], 144),
      { x: entry.sx, y: entry.sy, width: 144, height: 144 },
    );
  }
});

test('maps paths to dirt and plaza paving, keeping stairs and cliffs separate', () => {
  const horizontal = TERRAIN_BLOCKS.pathHorizontal;
  const vertical = TERRAIN_BLOCKS.pathVertical;
  const stairs = TERRAIN_BLOCKS.stairs;
  const cliff = TERRAIN_BLOCKS.cliff;
  const flowers = TERRAIN_BLOCKS.flowers;

  assert.deepEqual(
    [horizontal.column * 144, horizontal.row * 144, horizontal.width * 144, horizontal.height * 144],
    [144, 432, 144, 144],
  );
  assert.deepEqual(
    [vertical.column * 144, vertical.row * 144, vertical.width * 144, vertical.height * 144],
    [576, 432, 144, 144],
  );
  assert.deepEqual(
    [stairs.column * 144, stairs.row * 144, stairs.width * 144, stairs.height * 144],
    [1008, 1152, 432, 288],
  );
  assert.deepEqual(
    [cliff.column * 144, cliff.row * 144, cliff.width * 144, cliff.height * 144],
    [0, 1152, 720, 288],
  );
  assert.deepEqual(
    [flowers.column * 144, flowers.row * 144, flowers.width * 144, flowers.height * 144],
    [1440, 1440, 144, 144],
  );
});

test('chooses the matching dirt path crop for horizontal and vertical routes', () => {
  const pathGrid = new Uint8Array(9);
  pathGrid[4] = BIOME.PATH;
  pathGrid[3] = BIOME.PATH;
  pathGrid[5] = BIOME.PATH;
  const horizontal = getTerrainTileSource(
    BIOME.PATH,
    1,
    1,
    144,
    { biome: pathGrid, columns: 3 },
  );
  assert.deepEqual([horizontal.x, horizontal.y], [144, 432]);

  pathGrid[3] = BIOME.GRASS;
  pathGrid[5] = BIOME.GRASS;
  pathGrid[1] = BIOME.PATH;
  pathGrid[7] = BIOME.PATH;
  const vertical = getTerrainTileSource(
    BIOME.PATH,
    1,
    1,
    144,
    { biome: pathGrid, columns: 3 },
  );
  assert.deepEqual([vertical.x, vertical.y], [576, 432]);
});

test('maps every biome to a terrain crop inside the sheet', () => {
  for (const biome of Object.values(BIOME)) {
    const source = getTerrainTileSource(biome, 10, 20);
    assert.ok(source, `biome ${biome} should have a terrain crop`);
    assert.equal(source.sheet, 'terreno');
    assert.equal(source.width, TERRAIN_SOURCE_TILE);
    assert.equal(source.height, TERRAIN_SOURCE_TILE);
    assert.ok(source.x >= 0 && source.x + source.width <= SHEET_WIDTH);
    assert.ok(source.y >= 0 && source.y + source.height <= SHEET_HEIGHT);
  }
});

test('terrain variants are stable per cell and vary across the world', () => {
  assert.equal(hashCell(12, 34, 2), hashCell(12, 34, 2));

  const cells = [];
  for (let row = 0; row < 40; row += 1) {
    for (let column = 0; column < 40; column += 1) {
      cells.push(getTerrainTileSource(BIOME.GRASS, column, row));
    }
  }
  const uniqueCrops = new Set(cells.map(({ x, y }) => `${x},${y}`));
  assert.ok(uniqueCrops.size > 1);
});

test('keeps every house crop inside its sheet and scales to the map tile size', () => {
  for (const crop of Object.values(HOUSE_CROPS)) {
    assert.ok(MAP_SHEETS[crop.sheet]);
    assert.ok(crop.x >= 0 && crop.y >= 0);
    assert.ok(crop.x + crop.width <= SHEET_WIDTH);
    assert.ok(crop.y + crop.height <= SHEET_HEIGHT);

    const render = getHouseRenderSize(crop, 66);
    assert.ok(Math.abs(render.width - crop.width * (66 / TERRAIN_SOURCE_TILE)) < 1e-9);
    assert.ok(Math.abs(render.height - crop.height * (66 / TERRAIN_SOURCE_TILE)) < 1e-9);
  }
});
