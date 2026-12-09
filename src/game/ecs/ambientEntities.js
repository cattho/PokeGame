import { WORLD_MAP } from '../worldMap.js';
import { ANIMAL_ATLAS, GHOST_ATLAS } from '../spriteAssets.js';

// Los puntos de aparición son fijos y vienen del generador del mundo. Esto
// mantiene las patrullas repartidas por zonas y reproducibles entre partidas.

const COLLIDER = { width: 24, height: 18 };

const ANIMAL_TYPES = Object.keys(ANIMAL_ATLAS.animals);
const GHOST_TYPES = Object.keys(GHOST_ATLAS.ghosts);

function createAtlasSprite(image, layout, source, phase = 0) {
  return {
    atlas: image,
    sourceX: source.x,
    sourceY: source.y,
    frameWidth: source.frameWidth ?? layout.frameWidth,
    frameHeight: source.frameHeight ?? layout.frameHeight,
    frameStrideX: source.frameStrideX ?? layout.frameStrideX,
    frameStrideY: source.frameStrideY ?? layout.frameStrideY ?? 0,
    renderWidth: source.renderWidth ?? layout.renderWidth,
    renderHeight: source.renderHeight ?? layout.renderHeight,
    directionRows: layout.directionRows,
    imageKey: 'down',
    phase,
  };
}

function createCreature({ spawn, image, layout, source }) {
  const [firstWaypoint] = spawn.waypoints;
  return {
    id: spawn.id,
    components: {
      transform: { ...firstWaypoint },
      sprite: createAtlasSprite(image, layout, source, spawn.phase),
      collider: COLLIDER,
      movement: {
        speed: spawn.speed,
        facing: 'down',
        frame: 0,
        elapsed: 0,
      },
      patrol: {
        waypoints: spawn.waypoints,
        waypointIndex: 1,
        pauseDuration: spawn.pauseDuration,
        waitRemaining: spawn.phase * 0.2,
      },
    },
  };
}

function createLantern({ spawn, index, animalAtlas, ghostAtlas }) {
  const usesGhostAtlas = index % 2 === 1;
  const image = usesGhostAtlas ? ghostAtlas : animalAtlas;
  const layout = usesGhostAtlas ? GHOST_ATLAS : ANIMAL_ATLAS;
  return {
    id: spawn.id,
    components: {
      transform: { ...spawn.position },
      sprite: createAtlasSprite(image, layout, layout.lantern, spawn.phase),
      light: {
        radius: 105,
        intensity: 0.18,
        color: spawn.color,
      },
    },
  };
}

export function createAmbientEntities({ animalAtlas, ghostAtlas }) {
  let lanternIndex = 0;

  return WORLD_MAP.ambientSpawns.map((spawn) => {
    if (spawn.kind === 'lantern') {
      lanternIndex += 1;
      return createLantern({ spawn, index: lanternIndex, animalAtlas, ghostAtlas });
    }

    const isAnimal = spawn.kind === 'animal';
    const types = isAnimal ? ANIMAL_TYPES : GHOST_TYPES;
    const type = types[spawn.variant % types.length];
    const layout = isAnimal ? ANIMAL_ATLAS : GHOST_ATLAS;
    const image = isAnimal ? animalAtlas : ghostAtlas;

    return createCreature({
      spawn,
      image,
      layout,
      source: isAnimal ? ANIMAL_ATLAS.animals[type] : GHOST_ATLAS.ghosts[type],
    });
  });
}
