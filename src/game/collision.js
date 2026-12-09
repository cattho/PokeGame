export const MAP_COLUMNS = 160;
export const MAP_ROWS = 100;
export const TILE_SIZE = 66;
export const MAP_WIDTH = MAP_COLUMNS * TILE_SIZE;
export const MAP_HEIGHT = MAP_ROWS * TILE_SIZE;

export const BLOCKED_TILE = 1025;

export function collidesWithMap(collisionData, bounds) {
  const right = bounds.left + bounds.width;
  const bottom = bounds.top + bounds.height;

  if (
    bounds.left < 0 ||
    bounds.top < 0 ||
    right > MAP_WIDTH ||
    bottom > MAP_HEIGHT
  ) {
    return true;
  }

  const firstColumn = Math.floor(bounds.left / TILE_SIZE);
  const lastColumn = Math.ceil(right / TILE_SIZE) - 1;
  const firstRow = Math.floor(bounds.top / TILE_SIZE);
  const lastRow = Math.ceil(bottom / TILE_SIZE) - 1;

  for (let row = firstRow; row <= lastRow; row += 1) {
    for (let column = firstColumn; column <= lastColumn; column += 1) {
      if (collisionData[row * MAP_COLUMNS + column] === BLOCKED_TILE) {
        return true;
      }
    }
  }

  return false;
}
