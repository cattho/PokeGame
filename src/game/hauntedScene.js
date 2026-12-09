import { TILE_SIZE } from './collision.js';
import { WORLD_MAP } from './worldMap.js';

// El mundo nuevo ya coloca las casas y los NPC dentro de worldMap.js. Este
// módulo conserva la API que consumen el resto de sistemas (movimiento,
// patrullas, misión) para que no dependan directamente del generador.

export const EXTRA_HOUSES = WORLD_MAP.houses.map((house) => ({
  id: house.id,
  x: house.footprint.left,
  y: house.footprint.top,
  width: house.footprint.width,
  height: house.footprint.height,
}));

export const QUEST_DOOR = { ...WORLD_MAP.questDoor };

export const RUSTED_KEY_LOCATION = { ...WORLD_MAP.rustedKey };

export const DOCK_BELL = { ...WORLD_MAP.dockBell };

export const NPCS = WORLD_MAP.npcSpawns;

function overlaps(first, second) {
  return (
    first.left < second.left + second.width &&
    first.left + first.width > second.left &&
    first.top < second.top + second.height &&
    first.top + first.height > second.top
  );
}

export function collidesWithHauntedScene(bounds, npcEntities = []) {
  const houseCollision = EXTRA_HOUSES.some((house) =>
    overlaps(bounds, {
      left: house.x * TILE_SIZE,
      top: house.y * TILE_SIZE,
      width: house.width * TILE_SIZE,
      height: house.height * TILE_SIZE,
    }),
  );
  const npcCollision = npcEntities.some((entity) => {
    const { transform, collider } = entity.components;
    if (!transform || !collider) {
      return false;
    }
    return overlaps(bounds, {
      left: transform.x - collider.width / 2,
      top: transform.y - collider.height,
      width: collider.width,
      height: collider.height,
    });
  });

  return houseCollision || npcCollision;
}
