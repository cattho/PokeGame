import { useEffect, useRef, useState } from 'react';
import { startGame } from './game/engine.js';
import '../styles/indexStyles.css';

function App() {
  const canvasRef = useRef(null);
  const [dialogue, setDialogue] = useState(null);
  const [interaction, setInteraction] = useState(null);
  const [quest, setQuest] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    return startGame(canvas, {
      onDialogueChange: setDialogue,
      onInteractionChange: setInteraction,
      onQuestChange: setQuest,
    });
  }, [setDialogue, setInteraction, setQuest]);

  return (
    <main className="game">
      <canvas ref={canvasRef} aria-label="Juego de exploración estilo Pokémon" />
      <aside className="controls-panel" aria-label="Controles de Sophia">
        <p><kbd>WASD</kbd>/flechas mover</p>
        <p><kbd>E</kbd> interactuar (cerca de algo)</p>
      </aside>
      {interaction && !dialogue && (
        <div className="interaction-prompt" aria-live="polite">
          <kbd>E</kbd> {interaction.text}
        </div>
      )}
      {quest && (
        <aside className="quest-panel" aria-live="polite">
          <p className="quest-chapter">{quest.chapter}</p>
          <h2>{quest.title}</h2>
          <p className="quest-objective">{quest.objective}</p>
          <ol className="quest-steps">
            {quest.steps.map((step) => (
              <li
                key={step.id}
                className={`quest-step${step.done ? ' quest-step--done' : ''}`}
              >
                {step.text}
              </li>
            ))}
          </ol>
          {quest.memories.length > 0 && (
            <div className="quest-memory">
              <h3>Recuerdo restaurado</h3>
              {quest.memories.map((memory) => (
                <div key={memory.id}>
                  <strong>{memory.title}</strong>
                  <p>{memory.text}</p>
                </div>
              ))}
            </div>
          )}
        </aside>
      )}
      {dialogue && (
        <section
          className={`dialogue-panel${dialogue.type === 'event' ? ' dialogue-panel--event' : ''}${dialogue.type === 'intro' ? ' dialogue-panel--intro' : ''}`}
          role="dialog"
          aria-label={dialogue.type === 'event' || dialogue.type === 'intro' ? dialogue.name : `Conversación con ${dialogue.name}`}
          aria-live="polite"
        >
          <h2>{dialogue.name}</h2>
          <p>{dialogue.text}</p>
          <div className="dialogue-controls">
            <span><kbd>E</kbd> {dialogue.isLastLine ? 'Terminar' : 'Continuar'}</span>
            <span><kbd>Esc</kbd> Cerrar</span>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
