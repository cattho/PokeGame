export function findNearbyInteractable(player, entities) {
  const playerPosition = player.components.transform;
  let closestEntity = null;
  let closestDistance = Infinity;

  for (const entity of entities) {
    const { interactable, transform } = entity.components;
    if (!interactable || interactable.enabled === false) {
      continue;
    }

    const distance = Math.hypot(
      transform.x - playerPosition.x,
      transform.y - playerPosition.y,
    );
    if (distance <= interactable.radius && distance < closestDistance) {
      closestEntity = entity;
      closestDistance = distance;
    }
  }

  return closestEntity;
}

export function getInteractionPrompt(entity, player) {
  const { interactable, door, bell } = entity.components;
  switch (interactable.kind) {
    case 'npc':
      return `Hablar con ${interactable.name}`;
    case 'item':
      return `Recoger ${interactable.name}`;
    case 'bell':
      if (bell.rung) {
        return 'Escuchar la campana';
      }
      if (bell.opened) {
        return 'Hacer sonar la campana';
      }
      if (player.components.inventory.items.includes(bell.keyId)) {
        return 'Abrir la caja de la campana';
      }
      return 'Examinar la caja de la campana';
    case 'door':
      if (door.open) {
        return `Entrar en ${interactable.name}`;
      }
      if (player.components.inventory.items.includes(door.keyId)) {
        return `Abrir ${interactable.name}`;
      }
      return `Examinar ${interactable.name}`;
    default:
      throw new Error(`Tipo de interacción desconocido: ${interactable.kind}`);
  }
}

export function advanceDialogue(dialogue, targetEntity) {
  if (!dialogue) {
    if (!targetEntity) {
      return null;
    }
    return { entity: targetEntity, lineIndex: 0 };
  }

  const nextLineIndex = dialogue.lineIndex + 1;
  if (nextLineIndex >= dialogue.entity.components.interactable.dialogue.length) {
    return null;
  }

  return { ...dialogue, lineIndex: nextLineIndex };
}

export function getDialogueView(dialogue) {
  if (!dialogue) {
    return null;
  }

  const { interactable } = dialogue.entity.components;
  const line = interactable.dialogue[dialogue.lineIndex];
  const isObjectLine = typeof line === 'object' && line !== null;

  return {
    name: isObjectLine ? (line.speaker ?? interactable.name) : interactable.name,
    text: isObjectLine ? line.text : line,
    isLastLine: dialogue.lineIndex === interactable.dialogue.length - 1,
    type: dialogue.type ?? 'conversation',
  };
}
