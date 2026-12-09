import { collidesWithMap } from '../collision.js';
import { choques } from '../../../data/choques.js';
import { collidesWithHauntedScene } from '../hauntedScene.js';

const DIRECTIONS = {
  w: { x: 0, y: -1, facing: 'up' },
  ArrowUp: { x: 0, y: -1, facing: 'up' },
  s: { x: 0, y: 1, facing: 'down' },
  ArrowDown: { x: 0, y: 1, facing: 'down' },
  a: { x: -1, y: 0, facing: 'left' },
  ArrowLeft: { x: -1, y: 0, facing: 'left' },
  d: { x: 1, y: 0, facing: 'right' },
  ArrowRight: { x: 1, y: 0, facing: 'right' },
};

function getPlayerBounds(player, position) {
  const { collider } = player.components;
  return {
    left: position.x - collider.width / 2,
    top: position.y - collider.height,
    width: collider.width,
    height: collider.height,
  };
}

export function updatePlayerMovement(player, npcEntities, deltaSeconds) {
  const { transform, movement, input } = player.components;
  const activeKey = input.keys[input.lastKey]
    ? input.lastKey
    : Object.keys(input.keys).find((key) => input.keys[key]);

  if (!activeKey) {
    input.lastKey = '';
    return false;
  }

  input.lastKey = activeKey;
  const direction = DIRECTIONS[activeKey];
  movement.facing = direction.facing;
  const distance = movement.speed * deltaSeconds;
  if (distance === 0) {
    return false;
  }

  const nextPosition = {
    x: transform.x + direction.x * distance,
    y: transform.y + direction.y * distance,
  };
  const bounds = getPlayerBounds(player, nextPosition);
  if (
    collidesWithMap(choques, bounds) ||
    collidesWithHauntedScene(bounds, npcEntities)
  ) {
    return false;
  }

  transform.x = nextPosition.x;
  transform.y = nextPosition.y;
  return true;
}

export function clearPlayerInput(player) {
  const { input, movement } = player.components;
  Object.keys(input.keys).forEach((key) => {
    input.keys[key] = false;
  });
  input.lastKey = '';
  movement.frame = 0;
  movement.elapsed = 0;
  movement.animationKey = movement.facing;
}
