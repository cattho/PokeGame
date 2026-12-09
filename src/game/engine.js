import { choques } from '../../data/choques.js';
import {
  MAP_COLUMNS,
  MAP_ROWS,
} from './collision.js';
import { createNpcEntities, createPlayerEntity } from './ecs/entities.js';
import { createAmbientEntities } from './ecs/ambientEntities.js';
import {
  advanceDialogue,
  findNearbyInteractable,
  getDialogueView,
  getInteractionPrompt,
} from './systems/interactionSystem.js';
import { updateCamera } from './systems/cameraSystem.js';
import {
  clearPlayerInput,
  updatePlayerMovement,
} from './systems/movementSystem.js';
import {
  updatePlayerAnimation,
} from './systems/playerAnimationSystem.js';
import { updateNpcPatrols } from './systems/patrolSystem.js';
import {
  collectRustedKey,
  createBellEntity,
  createKeyEntity,
  createQuestDoorEntity,
  createQuestEntity,
  getQuestView,
  startMainQuest,
  useDockBell,
  useQuestDoor,
} from './systems/questSystem.js';
import { createRenderSystem } from './systems/renderSystem.js';
import { TERRAIN_SHEET_FILE, TERRAIN_SHEET_URL } from './mapAssets.js';
import { getMaraDialogue, INTRO_MONOLOGUE } from './story.js';
import { WORLD_MAP } from './worldMap.js';

const VIEW_WIDTH = 1600;
const VIEW_HEIGHT = 900;

export function startGame(
  canvas,
  {
    onDialogueChange = () => {},
    onInteractionChange = () => {},
    onQuestChange = () => {},
  } = {},
) {
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('No se pudo crear el contexto 2D del canvas.');
  }
  if (choques.length !== MAP_COLUMNS * MAP_ROWS) {
    throw new Error('Los datos de colisión no coinciden con las dimensiones del mapa.');
  }

  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;

  const terrainSheet = new Image();
  terrainSheet.decoding = 'async';
  terrainSheet.addEventListener('error', () => {
    console.error(`No se pudo cargar el tileset de terreno: ${TERRAIN_SHEET_FILE}`);
  }, { once: true });
  terrainSheet.src = TERRAIN_SHEET_URL;

  const housesSheet = new Image();
  housesSheet.src = new URL('../../Game Assets/casas1.png', import.meta.url).href;

  const housesAltSheet = new Image();
  housesAltSheet.src = new URL('../../Game Assets/casas2.png', import.meta.url).href;

  const characterAtlas = new Image();
  characterAtlas.src = new URL('../../Game Assets/personajes.png', import.meta.url).href;

  const animalAtlas = new Image();
  animalAtlas.src = new URL('../../Game Assets/animals.png', import.meta.url).href;

  const ghostAtlas = new Image();
  ghostAtlas.src = new URL('../../Game Assets/fantasmas.png', import.meta.url).href;

  const camera = { x: 0, y: 0 };
  const sophiaAtlas = new Image();
  const handleSophiaError = () => {
    throw new Error('No se pudo cargar Game Assets/sophia.png.');
  };
  sophiaAtlas.addEventListener('error', handleSophiaError, { once: true });
  sophiaAtlas.src = new URL('../../Game Assets/sophia.png', import.meta.url).href;
  const player = createPlayerEntity(
    { x: WORLD_MAP.playerSpawn.x, y: WORLD_MAP.playerSpawn.y },
    sophiaAtlas,
  );
  updateCamera(camera, player, canvas);
  const npcEntities = createNpcEntities(characterAtlas);
  const ambientEntities = createAmbientEntities({
    animalAtlas,
    ghostAtlas,
    npcEntities,
    player,
  });
  const patrolEntities = [
    ...npcEntities,
    ...ambientEntities.filter((entity) => entity.components.patrol),
  ];
  const keyEntity = createKeyEntity();
  const bellEntity = createBellEntity();
  const doorEntity = createQuestDoorEntity();
  const questEntity = createQuestEntity();
  const interactableEntities = [...npcEntities, keyEntity, bellEntity, doorEntity];
  const entities = [...interactableEntities, ...ambientEntities, player];
  const renderer = createRenderSystem({
    canvas,
    context,
    camera,
    entities,
    images: {
      terreno: terrainSheet,
      casas1: housesSheet,
      casas2: housesAltSheet,
    },
    map: WORLD_MAP,
  });

  let animationFrameId;
  let lastFrameTime = 0;
  let activeDialogue = null;
  let nearbyEntity = null;
  let lastPromptText = null;

  onQuestChange(getQuestView(questEntity));
  showSystemDialogue({
    title: 'Sophia',
    type: 'intro',
    lines: [...INTRO_MONOLOGUE],
  });
  onDialogueChange(getDialogueView(activeDialogue));

  function refreshInteractionPrompt() {
    nearbyEntity = activeDialogue
      ? null
      : findNearbyInteractable(player, interactableEntities);
    const promptText = nearbyEntity
      ? getInteractionPrompt(nearbyEntity, player)
      : null;
    if (promptText !== lastPromptText) {
      lastPromptText = promptText;
      onInteractionChange(promptText ? { text: promptText } : null);
    }
  }

  function showSystemDialogue(result) {
    const storyEntity = {
      id: 'story-dialogue',
      components: {
        interactable: {
          kind: 'narrative',
          name: result.title,
          dialogue: result.lines,
        },
      },
    };
    activeDialogue = {
      ...advanceDialogue(null, storyEntity),
      type: result.type,
    };
  }

  function beginNpcDialogue(npc) {
    const isQuestGiver = npc.components.questGiver?.questId === questEntity.id;
    if (!isQuestGiver) {
      activeDialogue = advanceDialogue(null, npc);
      return;
    }

    const dialogue = getMaraDialogue(questEntity.components.quest.status);
    activeDialogue = advanceDialogue(null, {
      ...npc,
      components: {
        ...npc.components,
        interactable: {
          ...npc.components.interactable,
          dialogue,
        },
      },
    });
  }

  function interactWithNearbyEntity() {
    const { interactable } = nearbyEntity.components;
    if (interactable.kind === 'npc') {
      beginNpcDialogue(nearbyEntity);
      return;
    }

    const result = interactable.kind === 'item'
      ? collectRustedKey(questEntity, player, nearbyEntity)
      : interactable.kind === 'bell'
        ? useDockBell(questEntity, player, nearbyEntity)
        : useQuestDoor(questEntity, player, nearbyEntity);
    if (result) {
      showSystemDialogue(result);
      onQuestChange(getQuestView(questEntity));
    }
  }

  function handleInteractionKey() {
    if (activeDialogue) {
      const completedDialogue = activeDialogue;
      activeDialogue = advanceDialogue(activeDialogue, null);
      if (
        !activeDialogue &&
        completedDialogue.entity.components.questGiver?.questId === questEntity.id
      ) {
        if (startMainQuest(questEntity)) {
          onQuestChange(getQuestView(questEntity));
        }
      }
    } else if (nearbyEntity) {
      interactWithNearbyEntity();
    }

    clearPlayerInput(player);
    onDialogueChange(getDialogueView(activeDialogue));
    refreshInteractionPrompt();
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (key === 'e') {
      event.preventDefault();
      if (!event.repeat) {
        handleInteractionKey();
      }
      return;
    }

    if (key === 'escape' && activeDialogue) {
      event.preventDefault();
      activeDialogue = null;
      clearPlayerInput(player);
      onDialogueChange(null);
      refreshInteractionPrompt();
      return;
    }

    const { input } = player.components;
    if (activeDialogue) {
      if (event.key.startsWith('Arrow')) {
        event.preventDefault();
      }
      return;
    }
    if (Object.prototype.hasOwnProperty.call(input.keys, event.key)) {
      input.keys[event.key] = true;
      input.lastKey = event.key;
      if (event.key.startsWith('Arrow')) {
        event.preventDefault();
      }
    }
  }

  function handleKeyUp(event) {
    const { keys } = player.components.input;
    if (Object.prototype.hasOwnProperty.call(keys, event.key)) {
      keys[event.key] = false;
    }
  }

  function handleWindowBlur() {
    clearPlayerInput(player);
  }

  function animate(timestamp) {
    const deltaSeconds = lastFrameTime
      ? Math.min((timestamp - lastFrameTime) / 1000, 0.05)
      : 0;
    lastFrameTime = timestamp;

    const moved = updatePlayerMovement(player, patrolEntities, deltaSeconds);
    updatePlayerAnimation(player, moved, deltaSeconds);
    if (moved) {
      updateCamera(camera, player, canvas);
    }

    updateNpcPatrols(patrolEntities, player, deltaSeconds, Boolean(activeDialogue));
    refreshInteractionPrompt();
    renderer.draw(timestamp, player);
    animationFrameId = window.requestAnimationFrame(animate);
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleWindowBlur);
  animationFrameId = window.requestAnimationFrame(animate);

  return () => {
    sophiaAtlas.removeEventListener('error', handleSophiaError);
    window.cancelAnimationFrame(animationFrameId);
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    window.removeEventListener('blur', handleWindowBlur);
  };
}
