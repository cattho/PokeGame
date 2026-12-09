import { DOCK_BELL, QUEST_DOOR, RUSTED_KEY_LOCATION } from '../hauntedScene.js';
import {
  FIRST_MEMORY,
  JOURNAL_STEPS,
  MISSION,
} from '../story.js';

export const RUSTED_KEY_ID = 'rusted-key';

// Cuántos pasos del diario quedan completados en cada estado.
const COMPLETED_STEPS = Object.freeze({
  inactive: 0,
  'find-key': 1,
  'key-found': 3,
  'bell-open': 4,
  completed: 5,
});

export function createQuestEntity() {
  return {
    id: MISSION.id,
    components: {
      quest: {
        title: MISSION.title,
        chapter: MISSION.chapter,
        status: 'inactive',
        objective: 'Habla con Mara en la plaza.',
        memories: [],
      },
    },
  };
}

export function createKeyEntity() {
  return {
    id: RUSTED_KEY_ID,
    components: {
      transform: { ...RUSTED_KEY_LOCATION },
      collectible: { itemId: RUSTED_KEY_ID, active: true },
      interactable: {
        kind: 'item',
        name: 'Llave del muelle',
        radius: 90,
      },
    },
  };
}

export function createBellEntity() {
  return {
    id: DOCK_BELL.id,
    components: {
      transform: { x: DOCK_BELL.x, y: DOCK_BELL.y },
      bell: {
        opened: false,
        rung: false,
        keyId: RUSTED_KEY_ID,
      },
      interactable: {
        kind: 'bell',
        name: DOCK_BELL.name,
        radius: 105,
      },
    },
  };
}

export function createQuestDoorEntity() {
  return {
    id: QUEST_DOOR.id,
    components: {
      transform: { x: QUEST_DOOR.x, y: QUEST_DOOR.y },
      door: {
        open: false,
        entered: false,
        keyId: RUSTED_KEY_ID,
      },
      interactable: {
        kind: 'door',
        name: QUEST_DOOR.name,
        radius: 115,
      },
    },
  };
}

export function startMainQuest(questEntity) {
  const quest = questEntity.components.quest;
  if (quest.status !== 'inactive') {
    return false;
  }

  quest.status = 'find-key';
  quest.objective = 'Sigue el sendero sur hasta el muelle.';
  return true;
}

export function collectRustedKey(questEntity, player, keyEntity) {
  const collectible = keyEntity.components.collectible;
  if (!collectible.active) {
    return null;
  }
  if (questEntity.components.quest.status === 'inactive') {
    return {
      title: 'Llave del muelle',
      type: 'conversation',
      lines: ['Parece importante, pero todavía no sabes qué puerta podría abrir.'],
    };
  }

  collectible.active = false;
  keyEntity.components.interactable.enabled = false;
  player.components.inventory.items.push(collectible.itemId);
  questEntity.components.quest.status = 'key-found';
  questEntity.components.quest.objective =
    'Abre la caja de la campana al final del muelle.';

  return {
    title: 'La llave del muelle',
    type: 'story',
    lines: [
      'La llave está fría. En el óxido hay un once pequeño, casi borrado.',
      'Pesa como si alguien la hubiera sostenido hace poco.',
      'Al tocarla, la placa del collar se entibia.',
    ],
  };
}

export function useDockBell(questEntity, player, bellEntity) {
  const { bell, interactable } = bellEntity.components;
  const { inventory } = player.components;
  const quest = questEntity.components.quest;

  if (bell.rung) {
    return {
      title: interactable.name,
      type: 'conversation',
      lines: [
        'La campana está callada.',
        'Pero la llave sigue tibia entre tus patas.',
      ],
    };
  }

  if (!bell.opened) {
    if (!inventory.items.includes(bell.keyId)) {
      return {
        title: interactable.name,
        type: 'conversation',
        lines: [
          'Una cerradura diminuta guarda la campana.',
          'La llave debe de estar cerca.',
        ],
      };
    }

    bell.opened = true;
    quest.status = 'bell-open';
    quest.objective = 'Haz sonar la campana.';

    return {
      title: 'La caja de la campana',
      type: 'story',
      lines: [
        'La llave gira dentro de una cerradura diminuta.',
        'La caja se abre. Dentro, una campana pequeña espera.',
        'La llave sigue tibia entre tus patas.',
      ],
    };
  }

  bell.rung = true;
  quest.status = 'completed';
  quest.objective = 'La campana ha sonado. Un recuerdo ha vuelto.';
  if (!quest.memories.some((memory) => memory.id === FIRST_MEMORY.id)) {
    quest.memories.push(FIRST_MEMORY);
  }

  return {
    title: 'La campana',
    type: 'event',
    lines: [
      'La campana suena una sola vez.',
      'El viento se detiene. El mar parece escuchar.',
      'Una mano te levanta del suelo. Huele a lluvia y a madera.',
      'Un pulgar roza la placa del collar. Alguien dice tu nombre.',
      'Y luego: «Siempre vuelvo por ti».',
    ],
  };
}

export function useQuestDoor(questEntity, player, doorEntity) {
  const { interactable } = doorEntity.components;
  const { inventory } = player.components;

  if (!inventory.items.includes(RUSTED_KEY_ID)) {
    return {
      title: interactable.name,
      type: 'conversation',
      lines: ['La puerta está cerrada. La cerradura parece antigua.'],
    };
  }

  return {
    title: interactable.name,
    type: 'conversation',
    lines: [
      'La llave encaja en la cerradura.',
      'Pero la puerta no cede todavía. Algo la sostiene desde dentro.',
      'La placa del collar se entibia. Todavía no es el momento.',
    ],
  };
}

export function getQuestView(questEntity) {
  const { title, chapter, status, objective, memories } = questEntity.components.quest;
  const completedSteps = COMPLETED_STEPS[status] ?? 0;

  return {
    title,
    chapter,
    status,
    objective,
    steps: JOURNAL_STEPS.map((step, index) => ({
      ...step,
      done: index < completedSteps,
    })),
    memories: [...memories],
  };
}
