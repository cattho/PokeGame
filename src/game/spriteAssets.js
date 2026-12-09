export const CHARACTER_ATLAS = {
  frameWidth: 112,
  frameHeight: 176,
  frameStrideX: 176,
  frameStrideY: 176,
  renderWidth: 48,
  renderHeight: 68,
  directionRows: {
    down: 0,
    up: 1,
    left: 2,
    right: 3,
  },
  characters: {
    villager: { x: 416, y: 232 },
    elder: { x: 1552, y: 232 },
    fisherman: { x: 416, y: 992 },
    gardener: { x: 1552, y: 992 },
  },
};

const DIRECTION_ROWS = {
  down: 0,
  up: 1,
  left: 2,
  right: 3,
};

export const ANIMAL_ATLAS = {
  frameWidth: 96,
  frameHeight: 72,
  frameStrideX: 86,
  frameStrideY: 72,
  renderWidth: 64,
  renderHeight: 48,
  directionRows: DIRECTION_ROWS,
  animals: {
    dog: { x: 660, y: 280 },
    cat: { x: 1688, y: 280, frameStrideX: 84, frameWidth: 88 },
    chicken: { x: 660, y: 632 },
    seagull: { x: 1688, y: 632, frameStrideX: 84, frameWidth: 88 },
  },
  lantern: {
    x: 660,
    y: 1408,
    frameWidth: 96,
    frameHeight: 72,
    frameStrideX: 86,
    renderWidth: 36,
    renderHeight: 48,
  },
};

export const GHOST_ATLAS = {
  frameWidth: 148,
  frameHeight: 176,
  frameStrideX: 173,
  frameStrideY: 174,
  renderWidth: 64,
  renderHeight: 72,
  directionRows: DIRECTION_ROWS,
  ghosts: {
    reaper: { x: 392, y: 72 },
    wisp: { x: 1192, y: 72 },
    redEyes: { x: 392, y: 838 },
    skull: { x: 1192, y: 838 },
  },
  lantern: {
    x: 1600,
    y: 1552,
    frameWidth: 128,
    frameHeight: 144,
    frameStrideX: 173,
    renderWidth: 40,
    renderHeight: 52,
  },
};
