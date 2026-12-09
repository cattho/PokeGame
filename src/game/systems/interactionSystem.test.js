import assert from 'node:assert/strict';
import test from 'node:test';
import { createNpcEntities, createPlayerEntity } from '../ecs/entities.js';
import {
  advanceDialogue,
  findNearbyInteractable,
  getDialogueView,
} from './interactionSystem.js';

test('finds the closest nearby NPC and ignores those outside interaction range', () => {
  const player = createPlayerEntity({ x: 100, y: 100 }, {});
  const npcs = createNpcEntities({});
  npcs[0].components.transform = { x: 180, y: 100 };
  npcs[1].components.transform = { x: 140, y: 100 };
  npcs[2].components.transform = { x: 500, y: 100 };
  npcs[3].components.transform = { x: 700, y: 100 };

  assert.equal(findNearbyInteractable(player, npcs), npcs[1]);
  player.components.transform.x = 0;
  assert.equal(findNearbyInteractable(player, npcs), null);
});

test('advances dialogue one line at a time and ends after the final line', () => {
  const npc = createNpcEntities({})[0];
  const firstLine = advanceDialogue(null, npc);
  const secondLine = advanceDialogue(firstLine, null);

  assert.equal(getDialogueView(firstLine).text, npc.components.interactable.dialogue[0]);
  assert.equal(getDialogueView(secondLine).text, npc.components.interactable.dialogue[1]);
  assert.equal(getDialogueView(secondLine).isLastLine, true);
  assert.equal(advanceDialogue(secondLine, null), null);
});

test('shows the speaker of each line when the dialogue names characters', () => {
  const mara = {
    components: {
      interactable: {
        kind: 'npc',
        name: 'Mara',
        dialogue: [
          { speaker: 'Mara', text: 'Llegas con la marea.' },
          { speaker: 'Sophia', text: 'No recuerdo cómo llegué.' },
        ],
      },
    },
  };

  const firstLine = advanceDialogue(null, mara);
  const secondLine = advanceDialogue(firstLine, null);

  assert.equal(getDialogueView(firstLine).name, 'Mara');
  assert.equal(getDialogueView(secondLine).name, 'Sophia');
  assert.equal(getDialogueView(secondLine).text, 'No recuerdo cómo llegué.');
});
