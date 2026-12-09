import {
  BLOCKED_TILE,
  MAP_COLUMNS,
  MAP_ROWS,
  TILE_SIZE,
} from './collision.js';
import {
  BIOME,
  getHouseRenderSize,
  HOUSE_CROPS,
  TERRAIN_SOURCE_TILE,
} from './mapAssets.js';

const ISLAND = Object.freeze({
  centerColumn: 80,
  centerRow: 50,
  radiusX: 48,
  radiusY: 36,
});

const TOWN = Object.freeze({
  left: 65,
  right: 97,
  top: 42,
  bottom: 60,
});

const PLAZA = Object.freeze({
  left: 77,
  right: 83,
  top: 49,
  bottom: 53,
});

const PLAYER_SPAWN = Object.freeze({ column: 80, row: 58 });

const NPC_DEFINITIONS = Object.freeze([
  {
    id: 'mara',
    name: 'Mara',
    dialogue: [
      'El muelle está al sur. Sigue las cintas azules.',
      'La campana solo despierta con la llave.',
    ],
    spriteId: 'villager',
    start: [75, 52],
    patrol: [[75, 52], [78, 52], [78, 55], [75, 55]],
  },
  {
    id: 'elias',
    name: 'Don Elías',
    dialogue: [
      'La marea devuelve cosas.',
      'A veces, lo que uno no sabía que había perdido.',
    ],
    spriteId: 'elder',
    start: [84, 48],
    patrol: [[84, 48], [87, 48], [87, 51], [84, 51]],
  },
  {
    id: 'ines',
    name: 'Inés',
    dialogue: [
      'Vi un brillo bajo las tablas del muelle.',
      'Pensé que era una estrella caída.',
    ],
    spriteId: 'gardener',
    start: [78, 57],
    patrol: [[78, 57], [81, 57], [81, 60], [78, 60]],
  },
  {
    id: 'vigia',
    name: 'El Vigía',
    dialogue: [
      'Desde aquí se ve toda la isla.',
      'Si la campana suena, no corras. Escucha.',
    ],
    spriteId: 'fisherman',
    start: [80, 44],
    patrol: [[80, 44], [83, 44], [83, 46], [80, 46]],
  },
]);

const HOUSE_PLACEMENTS = Object.freeze([
  { id: 'quest-house', crop: 'cottage-a', column: 69, row: 49 },
  { id: 'manor', crop: 'manor-a', column: 91, row: 49 },
  { id: 'cottage-south', crop: 'cottage-b', column: 70, row: 58 },
  { id: 'hut-east', crop: 'hut-b', column: 93, row: 58 },
  { id: 'hut-north', crop: 'hut-a', column: 66, row: 44 },
]);

const AMBIENT_ZONES = Object.freeze([
  { id: 'meadow', column: 58, row: 52, animals: 3, ghosts: 2, lanterns: 1 },
  { id: 'east-forest', column: 104, row: 46, animals: 3, ghosts: 3, lanterns: 1 },
  { id: 'south-beach', column: 96, row: 72, animals: 2, ghosts: 3, lanterns: 1 },
  { id: 'north-ridge', column: 78, row: 30, animals: 2, ghosts: 2, lanterns: 2 },
  { id: 'pond', column: 68, row: 66, animals: 2, ghosts: 2, lanterns: 1 },
]);

const FLOWER_POT_LOCATIONS = Object.freeze([
  [72, 48], [73, 48],
  [88, 48], [88, 49],
  [68, 57], [68, 58],
  [94, 57], [94, 58],
  [68, 44], [68, 45],
]);

function hash2(column, row, salt = 0) {
  let value = (
    Math.imul(column, 374761393)
    + Math.imul(row, 668265263)
    + Math.imul(salt, 1442695041)
  ) >>> 0;
  value = Math.imul(value ^ (value >>> 13), 1274126177) >>> 0;
  value = (value ^ (value >>> 16)) >>> 0;
  return value / 4294967296;
}

function smoothNoise(x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const top = hash2(x0, y0, 11) * (1 - sx) + hash2(x0 + 1, y0, 11) * sx;
  const bottom = hash2(x0, y0 + 1, 11) * (1 - sx) + hash2(x0 + 1, y0 + 1, 11) * sx;
  return top * (1 - sy) + bottom * sy;
}

function isInsideTown(column, row) {
  return (
    column >= TOWN.left
    && column <= TOWN.right
    && row >= TOWN.top
    && row <= TOWN.bottom
  );
}

function isInsidePlaza(column, row) {
  return (
    column >= PLAZA.left
    && column <= PLAZA.right
    && row >= PLAZA.top
    && row <= PLAZA.bottom
  );
}

function isLandCell(column, row) {
  if (
    column < 2
    || row < 2
    || column >= MAP_COLUMNS - 2
    || row >= MAP_ROWS - 2
  ) {
    return false;
  }
  if (isInsideTown(column, row)) {
    return true;
  }

  const nx = (column - ISLAND.centerColumn) / ISLAND.radiusX;
  const ny = (row - ISLAND.centerRow) / ISLAND.radiusY;
  const distance = Math.sqrt(nx * nx + ny * ny);
  const wobble = (smoothNoise(column / 13 + 4.2, row / 13 - 2.8) - 0.5) * 0.34;
  return distance + wobble < 1;
}

function getSouthCoast(column) {
  for (let row = MAP_ROWS - 3; row > 0; row -= 1) {
    if (isLandCell(column, row)) {
      return row;
    }
  }
  return Math.floor(ISLAND.centerRow + ISLAND.radiusY * 0.8);
}

function tilePosition(column, row) {
  return {
    x: (column + 0.5) * TILE_SIZE,
    y: (row + 0.88) * TILE_SIZE,
  };
}

function sampleTileLine(start, end) {
  const tiles = [];
  const distance = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const steps = Math.max(1, Math.ceil(distance * 2));
  for (let step = 0; step <= steps; step += 1) {
    const column = Math.round(start[0] + ((end[0] - start[0]) * step) / steps);
    const row = Math.round(start[1] + ((end[1] - start[1]) * step) / steps);
    tiles.push([column, row]);
  }
  return tiles;
}

function buildBiomes(southCoast) {
  const pathCells = new Set();
  const plazaCells = new Set();

  for (let row = PLAZA.top; row <= PLAZA.bottom; row += 1) {
    for (let column = PLAZA.left; column <= PLAZA.right; column += 1) {
      plazaCells.add(`${column},${row}`);
    }
  }

  const southAvenueBottom = southCoast - 2;
  for (let row = PLAZA.bottom + 1; row <= southAvenueBottom; row += 1) {
    for (let column = 79; column <= 81; column += 1) {
      pathCells.add(`${column},${row}`);
    }
  }
  for (let row = 50; row <= 52; row += 1) {
    for (let column = 62; column <= 76; column += 1) {
      pathCells.add(`${column},${row}`);
    }
    for (let column = 84; column <= 101; column += 1) {
      pathCells.add(`${column},${row}`);
    }
  }

  const biome = new Uint8Array(MAP_COLUMNS * MAP_ROWS);
  const land = new Uint8Array(MAP_COLUMNS * MAP_ROWS);

  for (let row = 0; row < MAP_ROWS; row += 1) {
    for (let column = 0; column < MAP_COLUMNS; column += 1) {
      const index = row * MAP_COLUMNS + column;
      const isLand = isLandCell(column, row);
      land[index] = isLand ? 1 : 0;

      if (!isLand) {
        biome[index] = BIOME.WATER;
        continue;
      }
      if (plazaCells.has(`${column},${row}`)) {
        biome[index] = BIOME.PLAZA;
        continue;
      }
      if (pathCells.has(`${column},${row}`)) {
        biome[index] = BIOME.PATH;
        continue;
      }

      let nearWater = false;
      for (let dy = -2; dy <= 2 && !nearWater; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const neighborColumn = column + dx;
          const neighborRow = row + dy;
          if (
            neighborColumn < 0
            || neighborRow < 0
            || neighborColumn >= MAP_COLUMNS
            || neighborRow >= MAP_ROWS
            || !isLandCell(neighborColumn, neighborRow)
          ) {
            nearWater = true;
            break;
          }
        }
      }

      biome[index] = nearWater ? BIOME.SAND : BIOME.GRASS;
    }
  }

  return { biome, land };
}

function buildHouses(collision) {
  return HOUSE_PLACEMENTS.map((placement) => {
    const crop = HOUSE_CROPS[placement.crop];
    const render = getHouseRenderSize(crop, TILE_SIZE);
    const widthTiles = Math.max(2, Math.round(crop.width / TERRAIN_SOURCE_TILE));
    const heightTiles = Math.max(2, Math.round(crop.height / TERRAIN_SOURCE_TILE));
    const left = placement.column - Math.floor(widthTiles / 2);
    const top = placement.row - heightTiles + 1;

    for (let row = top; row <= placement.row; row += 1) {
      for (let column = left; column < left + widthTiles; column += 1) {
        if (column < 0 || row < 0 || column >= MAP_COLUMNS || row >= MAP_ROWS) {
          continue;
        }
        collision[row * MAP_COLUMNS + column] = BLOCKED_TILE;
      }
    }

    return {
      id: placement.id,
      kind: 'house',
      sheet: crop.sheet,
      crop,
      tileX: placement.column,
      tileY: placement.row,
      renderWidth: render.width,
      renderHeight: render.height,
      footprint: {
        left,
        top,
        width: widthTiles,
        height: heightTiles,
      },
    };
  });
}

function buildTrees(biome) {
  const trees = [];
  for (let row = 3; row < MAP_ROWS - 3; row += 1) {
    for (let column = 3; column < MAP_COLUMNS - 3; column += 1) {
      if (biome[row * MAP_COLUMNS + column] !== BIOME.GRASS) {
        continue;
      }
      if (isInsideTown(column, row) || isInsidePlaza(column, row)) {
        continue;
      }
      const forest = smoothNoise(column / 8 + 21, row / 8 - 13);
      if (forest <= 0.6 || hash2(column, row, 7) < 0.35) {
        continue;
      }
      const size = 0.85 + hash2(column, row, 19) * 0.5;
      trees.push({
        id: `tree-${column}-${row}`,
        kind: 'tree',
        column,
        row,
        size,
      });
    }
  }
  return trees;
}

function markTreesCollision(trees, collision) {
  for (const tree of trees) {
    collision[tree.row * MAP_COLUMNS + tree.column] = BLOCKED_TILE;
  }
}

function buildFlowerPots(biome, collision) {
  return FLOWER_POT_LOCATIONS.map(([column, row]) => {
    const index = row * MAP_COLUMNS + column;
    if (biome[index] !== BIOME.GRASS || collision[index] === BLOCKED_TILE) {
      throw new Error(`La jardinera en ${column},${row} no tiene una ubicación libre.`);
    }
    collision[index] = BLOCKED_TILE;
    return { column, row };
  });
}

function markOccupied(occupied, column, row, radius = 1) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      occupied.add(`${column + dx},${row + dy}`);
    }
  }
}

function createWalkableTest(collision) {
  return (column, row) => {
    if (
      column < 1
      || row < 1
      || column >= MAP_COLUMNS - 1
      || row >= MAP_ROWS - 1
    ) {
      return false;
    }
    return collision[row * MAP_COLUMNS + column] !== BLOCKED_TILE;
  };
}

function findSquareRoute(anchorColumn, anchorRow, size, isWalkable, occupied) {
  for (let radius = 0; radius <= 16; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) {
          continue;
        }
        const column = anchorColumn + dx;
        const row = anchorRow + dy;
        let free = true;
        for (let tileRow = row; tileRow <= row + size && free; tileRow += 1) {
          for (let tileColumn = column; tileColumn <= column + size; tileColumn += 1) {
            if (
              !isWalkable(tileColumn, tileRow)
              || occupied.has(`${tileColumn},${tileRow}`)
            ) {
              free = false;
              break;
            }
          }
        }
        if (!free) {
          continue;
        }
        for (let tileRow = row; tileRow <= row + size; tileRow += 1) {
          for (let tileColumn = column; tileColumn <= column + size; tileColumn += 1) {
            occupied.add(`${tileColumn},${tileRow}`);
          }
        }
        return [
          tilePosition(column, row),
          tilePosition(column + size, row),
          tilePosition(column + size, row + size),
          tilePosition(column, row + size),
        ];
      }
    }
  }
  return null;
}

function findLanternSpot(anchorColumn, anchorRow, isWalkable, occupied) {
  for (let radius = 0; radius <= 16; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) {
          continue;
        }
        const column = anchorColumn + dx;
        const row = anchorRow + dy;
        if (
          isWalkable(column, row)
          && !occupied.has(`${column},${row}`)
        ) {
          occupied.add(`${column},${row}`);
          return tilePosition(column, row);
        }
      }
    }
  }
  return null;
}

function buildAmbientSpawns(biome, collision) {
  const isWalkable = createWalkableTest(collision);
  const isLandWalkable = (column, row) => (
    isWalkable(column, row)
    && biome[row * MAP_COLUMNS + column] !== BIOME.WATER
  );
  const occupied = new Set();
  const spawns = [];
  let animalIndex = 0;
  let ghostIndex = 0;
  let lanternIndex = 0;

  for (const npc of NPC_DEFINITIONS) {
    for (let index = 0; index < npc.patrol.length; index += 1) {
      const start = npc.patrol[index];
      const end = npc.patrol[(index + 1) % npc.patrol.length];
      for (const [column, row] of sampleTileLine(start, end)) {
        markOccupied(occupied, column, row, 1);
      }
    }
  }
  markOccupied(occupied, PLAYER_SPAWN.column, PLAYER_SPAWN.row, 2);

  for (const zone of AMBIENT_ZONES) {
    for (let index = 0; index < zone.animals; index += 1) {
      animalIndex += 1;
      const route = findSquareRoute(
        zone.column,
        zone.row,
        2,
        isLandWalkable,
        occupied,
      );
      if (!route) {
        throw new Error(`No hay ruta transitable para el animal de ${zone.id}.`);
      }
      spawns.push({
        id: `animal-${animalIndex}`,
        kind: 'animal',
        variant: animalIndex - 1,
        waypoints: route,
        speed: 38 + hash2(animalIndex, zone.column, 3) * 12,
        pauseDuration: 0.5 + hash2(animalIndex, zone.row, 5) * 0.8,
        phase: hash2(animalIndex, zone.row, 9) * 4,
      });
    }

    for (let index = 0; index < zone.ghosts; index += 1) {
      ghostIndex += 1;
      const route = findSquareRoute(
        zone.column,
        zone.row,
        2,
        isWalkable,
        occupied,
      );
      if (!route) {
        throw new Error(`No hay ruta transitable para el fantasma de ${zone.id}.`);
      }
      spawns.push({
        id: `ghost-${ghostIndex}`,
        kind: 'ghost',
        variant: ghostIndex - 1,
        waypoints: route,
        speed: 30 + hash2(ghostIndex, zone.column, 13) * 10,
        pauseDuration: 0.6 + hash2(ghostIndex, zone.row, 17) * 1.1,
        phase: hash2(ghostIndex, zone.row, 23) * 4,
      });
    }

    for (let index = 0; index < zone.lanterns; index += 1) {
      lanternIndex += 1;
      const position = findLanternSpot(
        zone.column,
        zone.row,
        isWalkable,
        occupied,
      );
      if (!position) {
        throw new Error(`No hay ubicación para el farol de ${zone.id}.`);
      }
      spawns.push({
        id: `lantern-${lanternIndex}`,
        kind: 'lantern',
        position,
        color: lanternIndex % 2 === 0 ? '187, 139, 255' : '244, 157, 83',
        phase: hash2(lanternIndex, zone.column, 29) * 4,
      });
    }
  }

  return spawns;
}

function buildNpcSpawns() {
  return NPC_DEFINITIONS.map((npc) => ({
    ...npc,
    x: tilePosition(npc.start[0], npc.start[1]).x,
    y: tilePosition(npc.start[0], npc.start[1]).y,
    patrol: {
      speed: 54,
      pauseDuration: 0.65,
      waypoints: npc.patrol.map(([column, row]) => tilePosition(column, row)),
    },
  }));
}

export function buildWorldMap() {
  const southCoast = getSouthCoast(ISLAND.centerColumn);
  const { biome } = buildBiomes(southCoast);

  const collision = new Uint16Array(MAP_COLUMNS * MAP_ROWS);
  for (let index = 0; index < biome.length; index += 1) {
    if (biome[index] === BIOME.WATER) {
      collision[index] = BLOCKED_TILE;
    }
  }

  const houses = buildHouses(collision);
  const trees = buildTrees(biome);
  markTreesCollision(trees, collision);
  const flowerPots = buildFlowerPots(biome, collision);

  const dockColumns = [79, 80, 81];
  const dockTop = southCoast - 1;
  const dockBottom = Math.min(MAP_ROWS - 4, southCoast + 4);
  const dockTiles = [];
  for (let row = dockTop; row <= dockBottom; row += 1) {
    for (const column of dockColumns) {
      collision[row * MAP_COLUMNS + column] = 0;
      dockTiles.push({ column, row });
    }
  }

  const playerSpawn = tilePosition(PLAYER_SPAWN.column, PLAYER_SPAWN.row);
  const playerIndex = PLAYER_SPAWN.row * MAP_COLUMNS + PLAYER_SPAWN.column;
  collision[playerIndex] = 0;

  const npcSpawns = buildNpcSpawns();
  const ambientSpawns = buildAmbientSpawns(biome, collision);

  const questHouse = houses.find((house) => house.id === 'quest-house');
  const questDoor = {
    id: 'path-house-door',
    name: 'Casa del sendero',
    x: (questHouse.tileX + 0.5) * TILE_SIZE,
    y: (questHouse.tileY + 1.55) * TILE_SIZE,
    visualX: questHouse.tileX + 0.5,
  };

  const keyPosition = tilePosition(80, dockBottom - 2);
  const bellPosition = tilePosition(80, dockBottom);

  return {
    columns: MAP_COLUMNS,
    rows: MAP_ROWS,
    tileSize: TILE_SIZE,
    biome,
    collision,
    houses,
    trees,
    flowerPots,
    dock: {
      id: 'south-dock',
      columns: dockColumns,
      top: dockTop,
      bottom: dockBottom,
      tiles: dockTiles,
    },
    playerSpawn,
    npcSpawns,
    ambientSpawns,
    questDoor,
    rustedKey: keyPosition,
    dockBell: {
      id: 'dock-bell',
      name: 'Campana del muelle',
      ...bellPosition,
    },
    zones: {
      town: TOWN,
      plaza: PLAZA,
      island: ISLAND,
      southCoast,
    },
  };
}

export const WORLD_MAP = buildWorldMap();
