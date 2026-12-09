const FRAME_WIDTH = 512;
const FRAME_HEIGHT = 512;
const FRAME_COUNT = 4;
const RENDER_SIZE = 72;

function createClip(row) {
  return {
    sourceX: 0,
    sourceY: row * FRAME_HEIGHT,
    frameCount: FRAME_COUNT,
  };
}

const animationClips = {
  down: createClip(0),
  up: createClip(1),
  left: createClip(2),
  right: createClip(3),
  walkDown: createClip(0),
  walkUp: createClip(1),
  walkLeft: createClip(2),
  walkRight: createClip(3),
};

export const SOPHIA_SPRITE_LAYOUT = {
  atlasWidth: 2048,
  atlasHeight: 2048,
  frameWidth: FRAME_WIDTH,
  frameHeight: FRAME_HEIGHT,
  frameStrideX: FRAME_WIDTH,
  frameStrideY: FRAME_HEIGHT,
  renderWidth: RENDER_SIZE,
  renderHeight: RENDER_SIZE,
  animationClips,
  frameCounts: Object.fromEntries(
    Object.entries(animationClips).map(([animation, clip]) => [
      animation,
      clip.frameCount,
    ]),
  ),
};
