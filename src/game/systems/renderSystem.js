import { TILE_SIZE } from '../collision.js';
import {
  BIOME,
  getSheetCrop,
  getTerrainTileSource,
  getTerrainTileSources,
  hashCell,
  resolveTerrainLayout,
  SHEET_SPRITES,
  TERRAIN_SHEET_FILE,
  TERRAIN_SOURCE_TILE,
} from '../mapAssets.js';
import { WORLD_MAP } from '../worldMap.js';
import { getVisibleTileRange } from './mapSystem.js';

function isVisible(x, y, canvas, width = TILE_SIZE, height = TILE_SIZE) {
  return (
    x + width >= 0 &&
    y + height >= 0 &&
    x <= canvas.width &&
    y <= canvas.height
  );
}

function isImageReady(image) {
  return Boolean(
    image
    && image.complete !== false
    && (image.naturalWidth ?? image.width ?? 0) > 0,
  );
}

export function sortRenderables(renderables) {
  return [...renderables].sort((first, second) => first.baseline - second.baseline);
}

export function createRenderSystem({
  canvas,
  context,
  camera,
  entities,
  images = {},
  map = WORLD_MAP,
}) {
  let terrainLayoutReported = false;

  function reportTerrainLayout(terrain) {
    if (terrainLayoutReported) {
      return;
    }
    terrainLayoutReported = true;

    const layout = resolveTerrainLayout(terrain);
    if (!layout) {
      return;
    }

    const sources = getTerrainTileSources(layout.tileSize);
    if (typeof globalThis !== 'undefined') {
      globalThis.__terrainTiles = sources;
    }
    if (typeof window === 'undefined' || typeof console === 'undefined') {
      return;
    }
    console.info(
      `[tileset] ${TERRAIN_SHEET_FILE} ${layout.width}x${layout.height}px · `
      + `${layout.columns}x${layout.rows} celdas de ${layout.tileSize}px`
      + `${layout.exact ? '' : ' (la rejilla no divide exacto)'}`,
    );
    console.table(sources);
  }

  function drawTerrain() {
    const range = getVisibleTileRange(camera, canvas);
    const terrain = images.terreno;
    if (!isImageReady(terrain)) {
      return;
    }

    reportTerrainLayout(terrain);
    const layout = resolveTerrainLayout(terrain);
    const sourceTile = layout?.tileSize ?? TERRAIN_SOURCE_TILE;

    context.imageSmoothingEnabled = false;
    for (let row = range.firstRow; row <= range.lastRow; row += 1) {
      for (let column = range.firstColumn; column <= range.lastColumn; column += 1) {
        const source = getTerrainTileSource(
          map.biome[row * map.columns + column],
          column,
          row,
          sourceTile,
          map,
        );
        if (!source) {
          continue;
        }
        const screenX = column * TILE_SIZE + camera.x;
        const screenY = row * TILE_SIZE + camera.y;
        context.drawImage(
          terrain,
          source.x,
          source.y,
          source.width,
          source.height,
          screenX,
          screenY,
          TILE_SIZE,
          TILE_SIZE,
        );
      }
    }
  }

  function drawDockTiles() {
    const { dock } = map;
    const terrain = images.terreno;
    if (!dock || !isImageReady(terrain)) {
      return;
    }
    const sourceTile = resolveTerrainLayout(terrain)?.tileSize ?? TERRAIN_SOURCE_TILE;
    const crop = getSheetCrop(SHEET_SPRITES.dock, sourceTile);
    context.save();
    context.imageSmoothingEnabled = false;
    for (const tile of dock.tiles) {
      const screenX = tile.column * TILE_SIZE + camera.x;
      const screenY = tile.row * TILE_SIZE + camera.y;
      if (!isVisible(screenX, screenY, canvas)) {
        continue;
      }
      context.drawImage(
        terrain,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        screenX,
        screenY,
        TILE_SIZE,
        TILE_SIZE,
      );
    }
    context.restore();
  }

  function drawTree(tree) {
    const terrain = images.terreno;
    if (!isImageReady(terrain)) {
      return;
    }
    const sourceTile = resolveTerrainLayout(terrain)?.tileSize ?? TERRAIN_SOURCE_TILE;
    const crop = getSheetCrop(SHEET_SPRITES.tree, sourceTile);
    const baseX = (tree.column + 0.5) * TILE_SIZE + camera.x;
    const baseY = (tree.row + 1) * TILE_SIZE + camera.y;
    const scale = 1.15 * (tree.size ?? 1);
    const width = TILE_SIZE * scale;
    const height = TILE_SIZE * scale;
    const screenX = baseX - width / 2;
    const screenY = baseY - height;
    if (!isVisible(screenX, screenY, canvas, width, height)) {
      return;
    }
    context.save();
    context.imageSmoothingEnabled = false;
    context.drawImage(
      terrain,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      screenX,
      screenY,
      width,
      height,
    );
    context.restore();
  }

  function drawFlowerPot(flowerPot) {
    const terrain = images.terreno;
    if (!isImageReady(terrain)) {
      return;
    }
    const sourceTile = resolveTerrainLayout(terrain)?.tileSize ?? TERRAIN_SOURCE_TILE;
    const crop = getSheetCrop(SHEET_SPRITES.flowers, sourceTile);
    const screenX = flowerPot.column * TILE_SIZE + camera.x;
    const screenY = flowerPot.row * TILE_SIZE + camera.y;
    if (!isVisible(screenX, screenY, canvas)) {
      return;
    }
    context.save();
    context.imageSmoothingEnabled = false;
    context.drawImage(
      terrain,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      screenX,
      screenY,
      TILE_SIZE,
      TILE_SIZE,
    );
    context.restore();
  }

  function drawHouse(house) {
    const sheet = images[house.sheet];
    if (!isImageReady(sheet)) {
      return;
    }
    const screenX = (house.tileX + 0.5) * TILE_SIZE + camera.x - house.renderWidth / 2;
    const screenY = (house.tileY + 1) * TILE_SIZE + camera.y - house.renderHeight;
    if (!isVisible(screenX, screenY, canvas, house.renderWidth, house.renderHeight)) {
      return;
    }
    context.save();
    context.imageSmoothingEnabled = false;
    context.drawImage(
      sheet,
      house.crop.x,
      house.crop.y,
      house.crop.width,
      house.crop.height,
      screenX,
      screenY,
      house.renderWidth,
      house.renderHeight,
    );
    context.restore();
  }

  function drawQuestItems(timestamp) {
    for (const entity of entities) {
      const { transform, collectible } = entity.components;
      if (!collectible?.active) {
        continue;
      }

      const x = transform.x + camera.x;
      const y = transform.y + camera.y - 22 + Math.sin(timestamp * 0.004) * 4;
      if (!isVisible(x - 24, y - 20, canvas, 48, 48)) {
        continue;
      }

      context.save();
      context.shadowColor = '#f3c96b';
      context.shadowBlur = 18;
      context.strokeStyle = '#f3c96b';
      context.lineWidth = 5;
      context.lineCap = 'round';
      context.beginPath();
      context.arc(x - 10, y, 9, 0, Math.PI * 2);
      context.moveTo(x, y);
      context.lineTo(x + 24, y);
      context.moveTo(x + 14, y);
      context.lineTo(x + 14, y + 8);
      context.moveTo(x + 21, y);
      context.lineTo(x + 21, y + 6);
      context.stroke();
      context.restore();
    }
  }

  function drawOpenDoors() {
    for (const entity of entities) {
      const { door, transform } = entity.components;
      if (!door?.open) {
        continue;
      }

      const x = transform.x + camera.x;
      const y = transform.y + camera.y;
      if (!isVisible(x - 24, y - TILE_SIZE, canvas, 48, 48)) {
        continue;
      }

      context.save();
      context.fillStyle = '#080910';
      context.beginPath();
      context.moveTo(x - 18, y);
      context.lineTo(x - 18, y - 42);
      context.quadraticCurveTo(x - 18, y - 60, x, y - 60);
      context.quadraticCurveTo(x + 18, y - 60, x + 18, y - 42);
      context.lineTo(x + 18, y);
      context.closePath();
      context.fill();
      context.restore();
    }
  }

  function drawDockBell(entity, timestamp) {
    const { bell, transform } = entity.components;
    const x = transform.x + camera.x;
    const y = transform.y + camera.y;
    if (!isVisible(x - 30, y - 70, canvas, 60, 80)) {
      return;
    }

    context.save();
    context.fillStyle = 'rgba(20, 25, 30, 0.28)';
    context.beginPath();
    context.ellipse(x, y - 2, 20, 7, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#6b4326';
    context.fillRect(x - 3, y - 56, 6, 56);
    context.fillStyle = '#7a4a2a';
    context.fillRect(x - 18, y - 62, 36, 22);
    context.fillStyle = '#a9753f';
    context.fillRect(x - 15, y - 59, 30, 16);
    context.strokeStyle = '#4a2c18';
    context.lineWidth = 2;
    context.strokeRect(x - 18, y - 62, 36, 22);

    if (bell.opened) {
      context.fillStyle = '#e5b552';
      context.beginPath();
      context.arc(x, y - 51, 9, Math.PI, 0);
      context.lineTo(x + 9, y - 45);
      context.lineTo(x - 9, y - 45);
      context.closePath();
      context.fill();
      context.fillStyle = '#8a5d1f';
      context.fillRect(x - 2, y - 45, 4, 5);
    } else {
      context.fillStyle = '#3b2a1c';
      context.beginPath();
      context.arc(x, y - 51, 4, 0, Math.PI * 2);
      context.fill();
    }

    if (bell.rung) {
      const pulse = 0.55 + Math.sin(timestamp * 0.005) * 0.25;
      context.globalCompositeOperation = 'screen';
      const glow = context.createRadialGradient(x, y - 51, 0, x, y - 51, 52);
      glow.addColorStop(0, `rgba(255, 214, 140, ${0.35 * pulse})`);
      glow.addColorStop(1, 'rgba(255, 214, 140, 0)');
      context.fillStyle = glow;
      context.fillRect(x - 52, y - 103, 104, 104);
    }
    context.restore();
  }

  function drawCharacter(entity, timestamp) {
    const { transform, sprite, movement } = entity.components;
    if (!sprite) {
      return;
    }
    const imageKey = movement ? movement.facing : sprite.imageKey;
    const spriteImage = sprite.atlas || sprite.images?.[imageKey];
    const spriteImageWidth = spriteImage?.naturalWidth ?? spriteImage?.width;
    if (!spriteImage || spriteImage.complete === false || spriteImageWidth === 0) {
      return;
    }

    const renderWidth = sprite.renderWidth ?? sprite.frameWidth;
    const renderHeight = sprite.renderHeight ?? sprite.frameHeight;
    const screenX = transform.x + camera.x - renderWidth / 2;
    const screenY = transform.y + camera.y - renderHeight;
    if (!isVisible(screenX, screenY, canvas, renderWidth, renderHeight)) {
      return;
    }

    const frame = movement
      ? movement.frame
      : Math.floor(timestamp / 720 + (sprite.phase ?? 0)) % 4;
    const facing = movement ? movement.facing : sprite.imageKey;
    const animationKey = movement?.animationKey ?? facing;
    const animationClip = sprite.animationClips?.[animationKey];
    const sourceX = sprite.atlas
      ? (animationClip?.sourceX ?? sprite.sourceX ?? 0)
        + frame * (sprite.frameStrideX ?? sprite.frameWidth)
      : frame * sprite.frameWidth;
    const sourceY = sprite.atlas
      ? animationClip?.sourceY
        ?? (sprite.sourceY ?? 0)
          + (sprite.directionRows?.[animationKey] ?? sprite.directionRows?.[facing] ?? 0)
            * (sprite.frameStrideY ?? 0)
      : 0;
    context.save();
    context.imageSmoothingEnabled = false;
    context.drawImage(
      spriteImage,
      sourceX,
      sourceY,
      sprite.frameWidth,
      sprite.frameHeight,
      screenX,
      screenY,
      renderWidth,
      renderHeight,
    );
    context.restore();
  }

  function getSortedRenderables(player) {
    const renderables = [];

    for (const house of map.houses) {
      renderables.push({
        kind: 'house',
        baseline: (house.tileY + 1) * TILE_SIZE,
        value: house,
      });
    }
    for (const tree of map.trees) {
      renderables.push({
        kind: 'tree',
        baseline: (tree.row + 1) * TILE_SIZE,
        value: tree,
      });
    }
    for (const flowerPot of map.flowerPots ?? []) {
      renderables.push({
        kind: 'flowerPot',
        baseline: (flowerPot.row + 1) * TILE_SIZE,
        value: flowerPot,
      });
    }
    for (const entity of entities) {
      if (entity.components.bell) {
        renderables.push({
          kind: 'bell',
          baseline: entity.components.transform.y,
          value: entity,
        });
        continue;
      }
      if (!entity.components.sprite) {
        continue;
      }
      renderables.push({
        kind: 'entity',
        baseline: entity.components.transform.y,
        value: entity,
      });
    }

    return sortRenderables(renderables);
  }

  function drawGrassDetails() {
    const terrain = images.terreno;
    if (!isImageReady(terrain)) {
      return;
    }
    const sourceTile = resolveTerrainLayout(terrain)?.tileSize ?? TERRAIN_SOURCE_TILE;
    const crop = getSheetCrop(SHEET_SPRITES.detail, sourceTile);
    const range = getVisibleTileRange(camera, canvas);
    context.save();
    context.imageSmoothingEnabled = false;
    for (let row = range.firstRow; row <= range.lastRow; row += 1) {
      for (let column = range.firstColumn; column <= range.lastColumn; column += 1) {
        if (map.biome[row * map.columns + column] !== BIOME.GRASS) {
          continue;
        }
        if (map.collision?.[row * map.columns + column]) {
          continue;
        }
        const patchColumn = Math.floor(column / 6);
        const patchRow = Math.floor(row / 6);
        if (
          hashCell(patchColumn, patchRow, 33) < 0.8
          || hashCell(column, row, 34) < 0.65
        ) {
          continue;
        }
        const screenX = column * TILE_SIZE + camera.x;
        const screenY = row * TILE_SIZE + camera.y;
        context.drawImage(
          terrain,
          crop.x,
          crop.y,
          crop.width,
          crop.height,
          screenX,
          screenY,
          TILE_SIZE,
          TILE_SIZE,
        );
      }
    }
    context.restore();
  }

  function drawAmbientLights(timestamp, player) {
    context.save();
    context.globalCompositeOperation = 'screen';
    const lights = [
      {
        x: player.components.transform.x + camera.x,
        y: player.components.transform.y + camera.y - 30,
        radius: 185,
        intensity: 0.32,
      },
      ...entities
        .filter((entity) => entity.components.interactable?.kind === 'npc')
        .map((entity) => ({
          x: entity.components.transform.x + camera.x,
          y: entity.components.transform.y + camera.y - 22,
          radius: 76,
          intensity: 0.1,
        })),
      ...entities
        .filter((entity) => entity.components.light)
        .map((entity) => ({
          x: entity.components.transform.x + camera.x,
          y: entity.components.transform.y + camera.y
            - (entity.components.sprite?.renderHeight ?? 0) * 0.72,
          radius: entity.components.light.radius,
          intensity: entity.components.light.intensity,
          color: entity.components.light.color,
        })),
      ...map.houses.map((house) => ({
        x: (house.tileX + 0.5) * TILE_SIZE + camera.x,
        y: (house.tileY - 0.3) * TILE_SIZE + camera.y,
        radius: 150,
        intensity: 0.28,
      })),
    ];

    for (const light of lights) {
      const flicker = 0.92 + Math.sin(timestamp * 0.006 + light.x) * 0.08;
      const glow = context.createRadialGradient(
        light.x,
        light.y,
        0,
        light.x,
        light.y,
        light.radius,
      );
      const color = light.color ?? '244, 157, 83';
      glow.addColorStop(0, `rgba(${color}, ${light.intensity * flicker})`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      context.fillStyle = glow;
      context.fillRect(
        light.x - light.radius,
        light.y - light.radius,
        light.radius * 2,
        light.radius * 2,
      );
    }
    context.restore();
  }

  function draw(timestamp, player) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#2f9fa0';
    context.fillRect(0, 0, canvas.width, canvas.height);

    drawTerrain();
    drawDockTiles();
    drawGrassDetails();

    for (const renderable of getSortedRenderables(player)) {
      if (renderable.kind === 'house') {
        drawHouse(renderable.value);
      } else if (renderable.kind === 'tree') {
        drawTree(renderable.value);
      } else if (renderable.kind === 'flowerPot') {
        drawFlowerPot(renderable.value);
      } else if (renderable.kind === 'bell') {
        drawDockBell(renderable.value, timestamp);
      } else {
        drawCharacter(renderable.value, timestamp);
      }
    }

    drawOpenDoors();
    drawQuestItems(timestamp);
    drawAmbientLights(timestamp, player);
  }

  return {
    draw,
  };
}
