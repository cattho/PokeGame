import { choques } from '../../../data/choques.js';
import { collidesWithMap } from '../collision.js';
import { collidesWithHauntedScene } from '../hauntedScene.js';

const WALK_FRAME_DURATION = 0.14;

function getEntityBounds(entity, position = entity.components.transform) {
  const { collider } = entity.components;
  return {
    left: position.x - collider.width / 2,
    top: position.y - collider.height,
    width: collider.width,
    height: collider.height,
  };
}

function overlaps(first, second) {
  return (
    first.left < second.left + second.width &&
    first.left + first.width > second.left &&
    first.top < second.top + second.height &&
    first.top + first.height > second.top
  );
}

function animateWalk(movement, deltaSeconds) {
  movement.elapsed += deltaSeconds;
  if (movement.elapsed >= WALK_FRAME_DURATION) {
    const elapsedFrames = Math.floor(movement.elapsed / WALK_FRAME_DURATION);
    movement.frame = (movement.frame + elapsedFrames) % 4;
    movement.elapsed %= WALK_FRAME_DURATION;
  }
}

export function updateNpcPatrols(npcEntities, player, deltaSeconds, paused = false) {
  if (paused || deltaSeconds <= 0) {
    return;
  }

  const otherEntities = npcEntities;
  const playerBounds = getEntityBounds(player);

  for (const entity of npcEntities) {
    const { transform, movement, patrol } = entity.components;
    if (!patrol || !movement) {
      continue;
    }

    if (patrol.waitRemaining > 0) {
      patrol.waitRemaining = Math.max(0, patrol.waitRemaining - deltaSeconds);
      movement.frame = 0;
      movement.elapsed = 0;
      continue;
    }

    const waypoint = patrol.waypoints[patrol.waypointIndex];
    const deltaX = waypoint.x - transform.x;
    const deltaY = waypoint.y - transform.y;
    const distance = Math.hypot(deltaX, deltaY);
    const step = movement.speed * deltaSeconds;

    if (distance <= step) {
      transform.x = waypoint.x;
      transform.y = waypoint.y;
      patrol.waypointIndex = (patrol.waypointIndex + 1) % patrol.waypoints.length;
      patrol.waitRemaining = patrol.pauseDuration;
      movement.frame = 0;
      movement.elapsed = 0;
      continue;
    }

    movement.facing = Math.abs(deltaX) >= Math.abs(deltaY)
      ? deltaX >= 0 ? 'right' : 'left'
      : deltaY >= 0 ? 'down' : 'up';

    const nextPosition = {
      x: transform.x + (deltaX / distance) * step,
      y: transform.y + (deltaY / distance) * step,
    };
    const bounds = getEntityBounds(entity, nextPosition);
    const otherNpcs = otherEntities.filter((other) => other !== entity);
    const blocked = collidesWithMap(choques, bounds)
      || collidesWithHauntedScene(bounds, otherNpcs)
      || overlaps(bounds, playerBounds);

    if (blocked) {
      movement.frame = 0;
      movement.elapsed = 0;
      continue;
    }

    transform.x = nextPosition.x;
    transform.y = nextPosition.y;
    animateWalk(movement, deltaSeconds);
  }
}
