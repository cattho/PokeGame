import { NPCS } from '../hauntedScene.js';
import { CHARACTER_ATLAS } from '../spriteAssets.js';
import { SOPHIA_SPRITE_LAYOUT } from '../sophiaSprite.js';

const MOVEMENT_KEYS = [
  'w',
  's',
  'a',
  'd',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
];

export function createPlayerEntity(position, sophiaAtlas) {
  return {
    id: 'player',
    name: 'Sophia',
    components: {
      transform: { ...position },
      sprite: {
        atlas: sophiaAtlas,
        ...SOPHIA_SPRITE_LAYOUT,
      },
      collider: { width: 28, height: 20 },
      movement: {
        speed: 270,
        facing: 'down',
        animationKey: 'down',
        frame: 0,
        elapsed: 0,
      },
      input: {
        keys: Object.fromEntries(MOVEMENT_KEYS.map((key) => [key, false])),
        lastKey: '',
      },
      inventory: { items: [] },
    },
  };
}

export function createNpcEntities(characterAtlas) {
  return NPCS.map((npc) => {
    const character = CHARACTER_ATLAS.characters[npc.spriteId];
    if (!character) {
      throw new Error(`No hay sprites configurados para el personaje "${npc.id}".`);
    }
    if (npc.patrol.waypoints.length < 2) {
      throw new Error(`La patrulla del personaje "${npc.id}" necesita al menos dos puntos.`);
    }

    return {
      id: npc.id,
      components: {
        transform: { x: npc.x, y: npc.y },
        sprite: {
          atlas: characterAtlas,
          sourceX: character.x,
          sourceY: character.y,
          frameWidth: CHARACTER_ATLAS.frameWidth,
          frameHeight: CHARACTER_ATLAS.frameHeight,
          frameStrideX: CHARACTER_ATLAS.frameStrideX,
          frameStrideY: CHARACTER_ATLAS.frameStrideY,
          renderWidth: CHARACTER_ATLAS.renderWidth,
          renderHeight: CHARACTER_ATLAS.renderHeight,
          directionRows: CHARACTER_ATLAS.directionRows,
          imageKey: 'down',
        },
        collider: { width: 24, height: 18 },
        movement: {
          speed: npc.patrol.speed,
          facing: 'down',
          frame: 0,
          elapsed: 0,
        },
        patrol: {
          waypoints: npc.patrol.waypoints,
          waypointIndex: 1,
          pauseDuration: npc.patrol.pauseDuration,
          waitRemaining: 0.5,
        },
        interactable: {
          kind: 'npc',
          name: npc.name,
          dialogue: npc.dialogue,
          radius: 110,
        },
        ...(npc.id === 'mara' ? { questGiver: { questId: 'main-quest' } } : {}),
      },
    };
  });
}
