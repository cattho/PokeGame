import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FIRST_MEMORY,
  getMaraDialogue,
  INTRO_MONOLOGUE,
  JOURNAL_STEPS,
  MISSION,
  MARA_DIALOGUE,
} from './story.js';

test('opens with a short, quiet four-line monologue', () => {
  assert.equal(INTRO_MONOLOGUE.length, 4);
  assert.match(INTRO_MONOLOGUE[0], /sol en los bigotes/);
  assert.match(INTRO_MONOLOGUE[3], /espérame/);
});

test('Mara changes her words as the first mission advances', () => {
  assert.equal(getMaraDialogue('inactive'), MARA_DIALOGUE.first);
  assert.equal(getMaraDialogue('find-key'), MARA_DIALOGUE.reminder);
  assert.equal(getMaraDialogue('key-found'), MARA_DIALOGUE.bell);
  assert.equal(getMaraDialogue('bell-open'), MARA_DIALOGUE.bell);
  assert.equal(getMaraDialogue('completed'), MARA_DIALOGUE.after);

  assert.ok(
    MARA_DIALOGUE.first.some(({ speaker }) => speaker === 'Sophia'),
    'the first conversation gives Sophia a voice too',
  );
  assert.ok(
    MARA_DIALOGUE.after.some(({ text }) => /llave sigue tibia/.test(text)),
    'the epilogue leaves the key as a hook for the next mission',
  );
});

test('keeps the mission and the first memory coherent', () => {
  assert.equal(MISSION.title, 'La llave del muelle');
  assert.equal(JOURNAL_STEPS.length, 5);
  assert.equal(JOURNAL_STEPS.at(-1).text, 'Escucha.');
  assert.equal(FIRST_MEMORY.title, 'La mano que sabía mi nombre');
  assert.match(FIRST_MEMORY.text, /mano tibia/);
  assert.match(FIRST_MEMORY.text, /volvería por mí/);
});
