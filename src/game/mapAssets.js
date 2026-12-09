// Configuración de recortes para las hojas de arte del mapa.
//
// `Map/tileset.png` es la hoja de terreno: una rejilla de 16x12 celdas de
// 144x144 px. El tamaño real se confirma en tiempo de ejecución leyendo
// naturalWidth/naturalHeight con `resolveTerrainLayout`, para que el recorte
// siempre use la hoja que realmente se cargó.
//
// `casas1.png` y `casas2.png` son hojas de sprites: cada casa es un bloque
// suelto sobre fondo transparente. Los recortes son las cajas envolventes
// detectadas automáticamente sobre el canal alfa.

export const TERRAIN_SHEET_FILE = 'tileset.png';
// Vite reescribe esta URL hacia el asset final durante el build.
export const TERRAIN_SHEET_URL = new URL('../../Map/tileset.png', import.meta.url).href;

export const TERRAIN_SOURCE_TILE = 144;
export const TERRAIN_SHEET_COLUMNS = 16;
export const TERRAIN_SHEET_ROWS = 12;

export const BIOME = Object.freeze({
  WATER: 0,
  SAND: 1,
  GRASS: 2,
  PATH: 3,
  PLAZA: 4,
});

export const BIOME_LABELS = Object.freeze({
  [BIOME.WATER]: 'agua',
  [BIOME.SAND]: 'arena',
  [BIOME.GRASS]: 'césped',
  [BIOME.PATH]: 'camino',
  [BIOME.PLAZA]: 'plaza',
});

// Coordenada principal de cada tipo de terreno dentro de Map/tileset.png.
// Sirve como referencia legible y como respaldo de `getTerrainTileSource`.
export const TERRAIN_TILES = Object.freeze({
  [BIOME.WATER]: { column: 1, row: 6, label: 'agua' },
  [BIOME.SAND]: { column: 1, row: 3, label: 'arena' },
  [BIOME.GRASS]: { column: 2, row: 0, label: 'césped' },
  [BIOME.PATH]: { column: 1, row: 3, label: 'camino horizontal' },
  [BIOME.PLAZA]: { column: 10, row: 3, label: 'plaza empedrada' },
});

export const TERRAIN_BLOCKS = Object.freeze({
  pathHorizontal: { column: 1, row: 3, width: 1, height: 1, label: 'camino horizontal' },
  pathVertical: { column: 4, row: 3, width: 1, height: 1, label: 'camino vertical' },
  stairs: { column: 7, row: 8, width: 3, height: 2, label: 'escaleras y meseta' },
  cliff: { column: 0, row: 8, width: 5, height: 2, label: 'borde de acantilado' },
  flowers: { column: 10, row: 10, width: 1, height: 1, label: 'jardinera con flores' },
});

// Variantes [columna, fila] dentro de Map/tileset.png.
const BIOME_VARIANTS = Object.freeze({
  [BIOME.WATER]: [[1, 6], [0, 7], [1, 7], [2, 7], [0, 6], [2, 6]],
  [BIOME.SAND]: [[1, 3], [7, 6]],
  [BIOME.GRASS]: [[2, 0], [5, 0], [1, 0], [0, 0], [8, 0], [6, 0]],
  [BIOME.PLAZA]: [[10, 3]],
});

// Sprites sueltos de la hoja que no son suelo.
export const SHEET_SPRITES = Object.freeze({
  dock: { column: 13, row: 6, label: 'tablones del muelle' },
  tree: { column: 12, row: 1, label: 'vegetación alta' },
  detail: { column: 11, row: 0, label: 'hierba decorativa' },
  flowers: { column: 10, row: 10, label: 'jardinera con flores' },
});

export const MAP_SHEETS = Object.freeze({
  terreno: {
    file: TERRAIN_SHEET_FILE,
    url: TERRAIN_SHEET_URL,
    columns: TERRAIN_SHEET_COLUMNS,
    rows: TERRAIN_SHEET_ROWS,
    tileSize: TERRAIN_SOURCE_TILE,
  },
  casas1: {
    file: 'casas1.png',
    columns: 0,
    rows: 0,
    tileSize: 0,
  },
  casas2: {
    file: 'casas2.png',
    columns: 0,
    rows: 0,
    tileSize: 0,
  },
});

// Casas listas para colocar. `tile` es la celda de anclaje inferior-central.
export const HOUSE_CROPS = Object.freeze({
  'cottage-a': {
    sheet: 'casas1',
    x: 216,
    y: 201,
    width: 497,
    height: 470,
  },
  'cottage-b': {
    sheet: 'casas1',
    x: 949,
    y: 776,
    width: 405,
    height: 448,
  },
  'hut-a': {
    sheet: 'casas1',
    x: 1651,
    y: 749,
    width: 355,
    height: 468,
  },
  'manor-a': {
    sheet: 'casas2',
    x: 178,
    y: 56,
    width: 533,
    height: 613,
  },
  'manor-b': {
    sheet: 'casas2',
    x: 872,
    y: 777,
    width: 563,
    height: 455,
  },
  'hut-b': {
    sheet: 'casas2',
    x: 1650,
    y: 744,
    width: 357,
    height: 473,
  },
});

export function hashCell(column, row, salt = 0) {
  let value = (
    Math.imul(column, 374761393)
    + Math.imul(row, 668265263)
    + Math.imul(salt, 2147483647)
  ) >>> 0;
  value = Math.imul(value ^ (value >>> 13), 1274126177) >>> 0;
  value = (value ^ (value >>> 16)) >>> 0;
  return value / 4294967296;
}

export function getTerrainTileSource(
  biome,
  column,
  row,
  tileSize = TERRAIN_SOURCE_TILE,
  map = null,
) {
  if (biome === BIOME.PATH) {
    const hasPath = (x, y) => (
      map?.biome?.[y * map.columns + x] === BIOME.PATH
    );
    const hasHorizontal = hasPath(column - 1, row) || hasPath(column + 1, row);
    const hasVertical = hasPath(column, row - 1) || hasPath(column, row + 1);
    const pathTile = hasVertical && !hasHorizontal
      ? TERRAIN_BLOCKS.pathVertical
      : TERRAIN_BLOCKS.pathHorizontal;
    return {
      sheet: 'terreno',
      column: pathTile.column,
      row: pathTile.row,
      x: pathTile.column * tileSize,
      y: pathTile.row * tileSize,
      width: tileSize,
      height: tileSize,
    };
  }

  const variants = BIOME_VARIANTS[biome];
  if (!variants || variants.length === 0) {
    return null;
  }
  const index = Math.floor(hashCell(column, row, biome) * variants.length);
  const [sourceColumn, sourceRow] = variants[Math.min(index, variants.length - 1)];
  return {
    sheet: 'terreno',
    column: sourceColumn,
    row: sourceRow,
    x: sourceColumn * tileSize,
    y: sourceRow * tileSize,
    width: tileSize,
    height: tileSize,
  };
}

export function getSheetCrop(sprite, tileSize = TERRAIN_SOURCE_TILE) {
  return {
    x: sprite.column * tileSize,
    y: sprite.row * tileSize,
    width: tileSize,
    height: tileSize,
  };
}

// Lee las dimensiones reales de la imagen cargada y devuelve la rejilla exacta.
// Así el recorte no depende de una constante si la hoja cambia de tamaño.
export function resolveTerrainLayout(image) {
  const width = image?.naturalWidth ?? image?.width ?? 0;
  const height = image?.naturalHeight ?? image?.height ?? 0;
  if (width <= 0 || height <= 0) {
    return null;
  }
  const tileSize = Math.round(width / TERRAIN_SHEET_COLUMNS);
  if (tileSize <= 0) {
    return null;
  }
  const columns = Math.round(width / tileSize);
  const rows = Math.round(height / tileSize);
  return {
    width,
    height,
    tileSize,
    columns,
    rows,
    exact: width === columns * tileSize && height === rows * tileSize,
  };
}

// Coordenadas (sx, sy, sw, sh) que usa cada tipo de tile. Se imprime una vez
// en consola desde el render para poder verificar la asignación.
export function getTerrainTileSources(tileSize = TERRAIN_SOURCE_TILE) {
  const sources = [];
  for (const biome of Object.values(BIOME)) {
    const tile = TERRAIN_TILES[biome];
    if (!tile) {
      continue;
    }
    sources.push({
      tipo: tile.label,
      biome,
      columna: tile.column,
      fila: tile.row,
      sx: tile.column * tileSize,
      sy: tile.row * tileSize,
      sw: tileSize,
      sh: tileSize,
    });
  }
  for (const [block, definition] of Object.entries(TERRAIN_BLOCKS)) {
    sources.push({
      tipo: definition.label,
      block,
      columna: definition.column,
      fila: definition.row,
      sx: definition.column * tileSize,
      sy: definition.row * tileSize,
      sw: definition.width * tileSize,
      sh: definition.height * tileSize,
    });
  }
  for (const [sprite, definition] of Object.entries(SHEET_SPRITES)) {
    sources.push({
      tipo: definition.label,
      sprite,
      columna: definition.column,
      fila: definition.row,
      sx: definition.column * tileSize,
      sy: definition.row * tileSize,
      sw: tileSize,
      sh: tileSize,
    });
  }
  return sources;
}

export function getHouseRenderSize(crop, tileSize) {
  const scale = tileSize / TERRAIN_SOURCE_TILE;
  return {
    width: crop.width * scale,
    height: crop.height * scale,
  };
}
