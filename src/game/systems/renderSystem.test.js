import assert from 'node:assert/strict';
import test from 'node:test';
import { createRenderSystem, sortRenderables } from './renderSystem.js';
import { BIOME } from '../mapAssets.js';

function createImage(width, height) {
  return { complete: true, naturalWidth: width, naturalHeight: height, width, height };
}

function createEntity({ id, x, y }) {
  return {
    id,
    components: {
      transform: { x, y },
      sprite: {
        atlas: createImage(100, 100),
        sourceX: 0,
        sourceY: 0,
        frameWidth: 10,
        frameHeight: 10,
        frameStrideX: 10,
        frameStrideY: 0,
        renderWidth: 20,
        renderHeight: 20,
        directionRows: { down: 0, up: 1, left: 2, right: 3 },
        imageKey: 'down',
      },
      movement: { facing: 'down', frame: 0 },
    },
  };
}

function createContext() {
  const drawImageCalls = [];
  const gradient = { addColorStop() {} };
  const noop = () => {};
  return {
    drawImageCalls,
    imageSmoothingEnabled: true,
    clearRect: noop,
    fillRect: noop,
    save: noop,
    restore: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    stroke: noop,
    arc: noop,
    ellipse: noop,
    fill: noop,
    closePath: noop,
    quadraticCurveTo: noop,
    createRadialGradient() {
      return gradient;
    },
    drawImage(...args) {
      drawImageCalls.push(args);
    },
  };
}

test('sorts map objects and entities by their Y baseline', () => {
  const sorted = sortRenderables([
    { kind: 'entity', baseline: 300 },
    { kind: 'tree', baseline: 100 },
    { kind: 'house', baseline: 200 },
  ]);

  assert.deepEqual(
    sorted.map(({ baseline }) => baseline),
    [100, 200, 300],
  );
});

test('draws the dock and trees with crops from the terrain sheet', () => {
  const context = createContext();
  const renderer = createRenderSystem({
    canvas: { width: 400, height: 300 },
    context,
    camera: { x: 0, y: 0 },
    entities: [],
    images: {
      terreno: createImage(2304, 1728),
    },
    map: {
      columns: 8,
      rows: 8,
      biome: new Uint8Array(64).fill(BIOME.GRASS),
      houses: [],
      trees: [{ id: 'tree', column: 1, row: 1, size: 1 }],
      flowerPots: [{ column: 2, row: 2 }],
      dock: { tiles: [{ column: 0, row: 0 }] },
    },
  });

  renderer.draw(0, createEntity({ id: 'player', x: 0, y: 0 }));

  const sourceGrid = context.drawImageCalls.map((call) => ({ sx: call[1], sy: call[2] }));
  assert.ok(
    sourceGrid.some(({ sx, sy }) => sx === 13 * 144 && sy === 6 * 144),
    'the dock uses the vertical wooden plank crop',
  );
  assert.ok(
    sourceGrid.some(({ sx, sy }) => sx === 12 * 144 && sy === 1 * 144),
    'trees use the tall vegetation crop',
  );
  assert.ok(
    sourceGrid.some(({ sx, sy }) => sx === 10 * 144 && sy === 10 * 144),
    'grouped planters use the flower-bed crop',
  );
});

test('draws terrain objects and characters in Y order before the foreground', () => {
  const context = createContext();
  const first = createEntity({ id: 'first', x: 100, y: 100 });
  const second = createEntity({ id: 'second', x: 200, y: 200 });
  const house = {
    id: 'house',
    sheet: 'casas1',
    crop: { x: 0, y: 0, width: 80, height: 80 },
    tileX: 0,
    tileY: 1,
    renderWidth: 40,
    renderHeight: 40,
  };
  const renderer = createRenderSystem({
    canvas: { width: 400, height: 300 },
    context,
    camera: { x: 0, y: 0 },
    entities: [first, second],
    images: {
      terreno: createImage(2304, 1728),
      casas1: createImage(2304, 1728),
    },
    map: {
      columns: 8,
      rows: 8,
      biome: new Uint8Array(64).fill(BIOME.WATER),
      houses: [house],
      trees: [],
    },
  });

  renderer.draw(0, first);

  const terrainDrawIndexes = context.drawImageCalls
    .map((call, index) => (call[7] === 66 ? index : -1))
    .filter((index) => index >= 0);
  const sceneDrawIndexes = context.drawImageCalls
    .map((call, index) => (call[7] === 20 || call[7] === 40 ? index : -1))
    .filter((index) => index >= 0);

  assert.ok(terrainDrawIndexes.length > 0);
  assert.ok(
    Math.max(...terrainDrawIndexes) < Math.min(...sceneDrawIndexes),
    'terrain layer must be drawn before houses and characters',
  );

  const sceneDraws = context.drawImageCalls.filter((call) => call[7] === 20 || call[7] === 40);
  assert.deepEqual(
    sceneDraws.map((call) => call[7]),
    [20, 40, 20],
    'character, house and nearer character are drawn by baseline',
  );
  assert.deepEqual(
    sceneDraws.map((call) => call[5]),
    [90, 13, 190],
  );
  assert.deepEqual(
    sceneDraws.map((call) => call[6]),
    [80, 92, 180],
  );
});
