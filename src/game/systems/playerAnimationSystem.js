export function updatePlayerAnimation(player, isMoving, deltaSeconds) {
  const { movement, sprite } = player.components;
  const direction = `${movement.facing[0].toUpperCase()}${movement.facing.slice(1)}`;
  const animationKey = isMoving ? `walk${direction}` : movement.facing;

  if (animationKey !== movement.animationKey) {
    movement.animationKey = animationKey;
    movement.frame = 0;
    movement.elapsed = 0;
  }

  if (!isMoving) {
    movement.frame = 0;
    movement.elapsed = 0;
    return;
  }

  const frameCount = sprite.frameCounts[animationKey] ?? 1;
  if (frameCount <= 1) {
    movement.frame = 0;
    movement.elapsed = 0;
    return;
  }

  movement.elapsed += deltaSeconds;
  while (movement.elapsed >= 0.12) {
    movement.frame = (movement.frame + 1) % frameCount;
    movement.elapsed -= 0.12;
  }
}
