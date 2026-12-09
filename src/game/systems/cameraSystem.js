import { MAP_HEIGHT, MAP_WIDTH } from '../collision.js';

export function updateCamera(camera, player, canvas) {
  const { transform, sprite } = player.components;
  camera.x = Math.max(
    canvas.width - MAP_WIDTH,
    Math.min(0, canvas.width / 2 - transform.x),
  );
  camera.y = Math.max(
    canvas.height - MAP_HEIGHT,
    Math.min(0, canvas.height / 2 + sprite.renderHeight / 2 - transform.y),
  );
}
