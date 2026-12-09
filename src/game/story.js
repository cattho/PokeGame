// Textos de la historia. Están juntos aquí para poder ajustar el tono sin
// tocar la lógica de la misión ni el motor.

export const MISSION = Object.freeze({
  id: 'main-quest',
  chapter: 'Capítulo I',
  title: 'La llave del muelle',
});

export const INTRO_MONOLOGUE = Object.freeze([
  'Desperté con el sol en los bigotes y sal en la lengua.',
  'No recordaba el camino hasta aquí.',
  'Solo una mano entre mis orejas.',
  'Y una voz que decía: «espérame».',
]);

export const JOURNAL_STEPS = Object.freeze([
  { id: 'talk-to-mara', text: 'Habla con Mara en la plaza.' },
  { id: 'follow-path', text: 'Sigue el sendero sur hasta el muelle.' },
  { id: 'find-key', text: 'Encuentra la llave del muelle.' },
  { id: 'open-box', text: 'Abre la caja de la campana.' },
  { id: 'listen', text: 'Escucha.' },
]);

export const FIRST_MEMORY = Object.freeze({
  id: 'hand-that-knew-my-name',
  title: 'La mano que sabía mi nombre',
  text: 'No recuerdo una cara. Recuerdo una mano tibia, una llave girando y la certeza de que alguien volvería por mí.',
});

export const MARA_DIALOGUE = Object.freeze({
  first: Object.freeze([
    { speaker: 'Mara', text: 'Llegas con la marea. Eso no es mala señal.' },
    { speaker: 'Sophia', text: 'No recuerdo cómo llegué.' },
    { speaker: 'Mara', text: 'El mar devuelve lo que se le pierde. A veces tarda.' },
    { speaker: 'Sophia', text: 'Busco algo. No sé qué.' },
    { speaker: 'Mara', text: 'El muelle lleva días callado. Su campana solo despierta con la llave.' },
    { speaker: 'Sophia', text: '¿Dónde está la llave?' },
    { speaker: 'Mara', text: 'La dejé en el muelle. Es pequeña; tiene un once en el óxido.' },
    { speaker: 'Mara', text: 'Si la encuentras, no corras. Escucha.' },
    { speaker: 'Mara', text: 'Sigue el sendero al sur. Las cintas azules te dirán dónde doblar.' },
  ]),
  reminder: Object.freeze([
    { speaker: 'Mara', text: 'El muelle está al sur. Sigue las cintas azules.' },
    { speaker: 'Mara', text: 'No hace falta prisa. El mar espera.' },
  ]),
  bell: Object.freeze([
    { speaker: 'Mara', text: 'La campana espera al final del muelle.' },
    { speaker: 'Mara', text: 'Cuando la tengas, no corras. Escucha.' },
  ]),
  after: Object.freeze([
    { speaker: 'Mara', text: 'La campana ha despertado algo en el sendero. La llave sigue tibia.' },
    { speaker: 'Sophia', text: 'No recuerdo una cara. Pero recuerdo que alguien volvía por mí.' },
    { speaker: 'Mara', text: 'Eso ya es un comienzo. Ve cuando quieras. El mundo puede esperar.' },
  ]),
});

export function getMaraDialogue(status) {
  switch (status) {
    case 'find-key':
      return MARA_DIALOGUE.reminder;
    case 'key-found':
    case 'bell-open':
      return MARA_DIALOGUE.bell;
    case 'completed':
      return MARA_DIALOGUE.after;
    default:
      return MARA_DIALOGUE.first;
  }
}
