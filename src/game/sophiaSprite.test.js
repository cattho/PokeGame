import assert from 'node:assert/strict';
import test from 'node:test';
import { createPlayerEntity } from './ecs/entities.js';
import { createRenderSystem } from './systems/renderSystem.js';
import { SOPHIA_SPRITE_LAYOUT } from './sophiaSprite.js';

test('maps four directional walk cycles to the new four-by-four sprite sheet', () => {
  const { animationClips } = SOPHIA_SPRITE_LAYOUT;

  assert.equal(SOPHIA_SPRITE_LAYOUT.atlasWidth, 2048);
  assert.equal(SOPHIA_SPRITE_LAYOUT.atlasHeight, 2048);
  assert.equal(SOPHIA_SPRITE_LAYOUT.frameWidth, 512);
  assert.equal(SOPHIA_SPRITE_LAYOUT.frameHeight, 512);
  assert.equal(SOPHIA_SPRITE_LAYOUT.renderWidth, 72);
  assert.equal(Object.keys(animationClips).length, 8);
  const expectedRows = {
    down: 0,
    up: 1,
    left: 2,
    right: 3,
    walkDown: 0,
    walkUp: 1,
    walkLeft: 2,
    walkRight: 3,
  };

  for (const [animation, clip] of Object.entries(animationClips)) {
    assert.deepEqual(clip, {
      sourceX: 0,
      sourceY: expectedRows[animation] * SOPHIA_SPRITE_LAYOUT.frameHeight,
      frameCount: 4,
    });
    assert.ok(
      clip.sourceX + clip.frameCount * SOPHIA_SPRITE_LAYOUT.frameWidth
        <= SOPHIA_SPRITE_LAYOUT.atlasWidth,
      `${animation} exceeds the atlas width`,
    );
    assert.ok(
      clip.sourceY + SOPHIA_SPRITE_LAYOUT.frameHeight
        <= SOPHIA_SPRITE_LAYOUT.atlasHeight,
      `${animation} exceeds the atlas height`,
    );
    assert.equal(SOPHIA_SPRITE_LAYOUT.frameCounts[animation], clip.frameCount);
  }
});

test('creates Sophia as the controllable player using the prepared atlas', () => {
  const atlas = {};
  const player = createPlayerEntity({ x: 100, y: 120 }, atlas);

  assert.equal(player.name, 'Sophia');
  assert.equal(player.components.sprite.atlas, atlas);
  assert.equal(
    player.components.sprite.renderWidth,
    SOPHIA_SPRITE_LAYOUT.renderWidth,
  );
  assert.equal(
    player.components.sprite.renderHeight,
    SOPHIA_SPRITE_LAYOUT.renderHeight,
  );
});

test('renders the last right-walking frame from the correct atlas cell', () => {
  const atlas = {
    width: SOPHIA_SPRITE_LAYOUT.atlasWidth,
    height: SOPHIA_SPRITE_LAYOUT.atlasHeight,
  };
  const player = createPlayerEntity({ x: 800, y: 484 }, atlas);
  player.components.movement.animationKey = 'walkRight';
  player.components.movement.frame = 3;
  const drawImageCalls = [];
  const gradient = { addColorStop() {} };
  const context = {
    clearRect() {},
    fillRect() {},
    save() {},
    restore() {},
    drawImage(...args) {
      drawImageCalls.push(args);
    },
    createLinearGradient() {
      return gradient;
    },
    createRadialGradient() {
      return gradient;
    },
  };
  const renderer = createRenderSystem({
    canvas: { width: 1600, height: 900 },
    context,
    camera: { x: 0, y: 0 },
    entities: [player],
    images: {},
    map: {
      columns: 1,
      rows: 1,
      biome: Uint8Array.of(0),
      houses: [],
      trees: [],
    },
  });

  renderer.draw(0, player);

  assert.deepEqual(
    drawImageCalls[0].slice(1, 5),
    [1536, 1536, SOPHIA_SPRITE_LAYOUT.frameWidth, SOPHIA_SPRITE_LAYOUT.frameHeight],
  );
});
