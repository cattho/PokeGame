import assert from 'node:assert/strict';
import test from 'node:test';
import { collidesWithMap } from '../collision.js';
import { choques } from '../../../data/choques.js';
import { createPlayerEntity } from '../ecs/entities.js';
import { DOCK_BELL, QUEST_DOOR, RUSTED_KEY_LOCATION } from '../hauntedScene.js';
import { FIRST_MEMORY } from '../story.js';
import { getInteractionPrompt } from './interactionSystem.js';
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
} from './questSystem.js';

function approachBounds({ x, y }) {
  return {
    left: x - 14,
    top: y - 20,
    width: 28,
    height: 20,
  };
}

test('key, bell and house approach are reachable on the map', () => {
  const locations = [QUEST_DOOR, RUSTED_KEY_LOCATION, DOCK_BELL];

  for (const location of locations) {
    assert.equal(
      collidesWithMap(choques, approachBounds(location)),
      false,
      `${location.id ?? 'location'} should be reachable`,
    );
  }
});

test('collects the key only after accepting the quest', () => {
  const quest = createQuestEntity();
  const player = createPlayerEntity({ x: 0, y: 0 }, {});
  const key = createKeyEntity();

  const hint = collectRustedKey(quest, player, key);
  assert.equal(key.components.collectible.active, true);
  assert.deepEqual(player.components.inventory.items, []);
  assert.match(hint.lines[0], /no sabes qué puerta/);

  startMainQuest(quest);
  const pickup = collectRustedKey(quest, player, key);
  assert.equal(key.components.collectible.active, false);
  assert.deepEqual(player.components.inventory.items, ['rusted-key']);
  assert.equal(getQuestView(quest).objective, 'Abre la caja de la campana al final del muelle.');
  assert.equal(pickup.type, 'story');
});

test('opens the bell box without spending the key, then rings it for the first memory', () => {
  const quest = createQuestEntity();
  const player = createPlayerEntity({ x: 0, y: 0 }, {});
  const key = createKeyEntity();
  const bell = createBellEntity();
  startMainQuest(quest);
  collectRustedKey(quest, player, key);

  assert.equal(getInteractionPrompt(bell, player), 'Abrir la caja de la campana');
  const opened = useDockBell(quest, player, bell);
  assert.equal(bell.components.bell.opened, true);
  assert.equal(bell.components.bell.rung, false);
  assert.deepEqual(player.components.inventory.items, ['rusted-key']);
  assert.equal(getQuestView(quest).objective, 'Haz sonar la campana.');
  assert.equal(getInteractionPrompt(bell, player), 'Hacer sonar la campana');
  assert.match(opened.lines[1], /una campana pequeña/);

  const memoryEvent = useDockBell(quest, player, bell);
  assert.equal(bell.components.bell.rung, true);
  assert.equal(memoryEvent.type, 'event');
  assert.equal(getQuestView(quest).status, 'completed');
  assert.deepEqual(player.components.inventory.items, ['rusted-key']);
  assert.equal(getInteractionPrompt(bell, player), 'Escuchar la campana');

  const view = getQuestView(quest);
  assert.deepEqual(view.memories, [FIRST_MEMORY]);
  assert.ok(view.steps.every((step) => step.done));

  const listenAgain = useDockBell(quest, player, bell);
  assert.equal(listenAgain.type, 'conversation');
  assert.match(listenAgain.lines[1], /llave sigue tibia/);
});

test('the bell stays closed with a gentle hint when the key is missing', () => {
  const quest = createQuestEntity();
  const player = createPlayerEntity({ x: 0, y: 0 }, {});
  const bell = createBellEntity();
  startMainQuest(quest);

  const hint = useDockBell(quest, player, bell);
  assert.equal(bell.components.bell.opened, false);
  assert.equal(bell.components.bell.rung, false);
  assert.match(hint.lines[0], /cerradura diminuta/);
  assert.equal(getInteractionPrompt(bell, player), 'Examinar la caja de la campana');
});

test('the path-house door remains a quiet hook after the first mission', () => {
  const quest = createQuestEntity();
  const player = createPlayerEntity({ x: 0, y: 0 }, {});
  const key = createKeyEntity();
  const door = createQuestDoorEntity();
  startMainQuest(quest);
  collectRustedKey(quest, player, key);

  const teaser = useQuestDoor(quest, player, door);
  assert.equal(door.components.door.open, false);
  assert.deepEqual(player.components.inventory.items, ['rusted-key']);
  assert.match(teaser.lines[1], /no cede todavía/);

  player.components.inventory.items = [];
  const closed = useQuestDoor(quest, player, door);
  assert.match(closed.lines[0], /cerrada/);
});
