# Historia y misiones — notas de continuidad

Documento para retomar la escritura y la implementación sin perder el tono.
Última actualización: misión 1 implementada.

---

## 1. Canon y tono

- El juego es un homenaje íntimo a **Sophia**, la gata del autor, fallecida el **11 de octubre de 2026**.
- En el canon **Sophia no muere**: despierta en otro mundo/plano justo después de partir.
- Su recorrido consiste en **restaurar poco a poco su memoria** y recordar cuánto la amaba su humano.
- La muerte queda fuera de plano. El respawn o los reintentos **no son muerte canónica**.
- Atmósfera: melancolía, duelo y calma, con un misterio suave. Nunca crueldad ni desesperanza.
- El misterio es **niebla, no acertijo**: sin castigos, cronómetros ni decisiones "correctas".

### Reglas de escritura

- Sophia no sabe que murió. Sabe que despertó, que algo le falta y que hay una voz que no logra recordar.
- Los textos no explican la emoción: la escena, el sonido y los objetos la sostienen.
- Diálogos breves, con buen ritmo y espacio para el silencio.
- El respawn se narra así: **«La marea me devolvió a la orilla.»**

---

## 2. Misión 1 — La llave del muelle (implementada)

**Duración estimada:** 8–12 minutos.
**Zonas:** aldea inicial → plaza → sendero sur → costa → muelle.
**Personajes:** Mara; Elías, Inés y El Vigía como pistas opcionales.

### 2.1 El despertar

Sophia despierta al borde del sendero sur, donde la piedra empieza a volverse arena.

**Lo que sabe:**
- Su nombre.
- Que alguien la llamaba con cariño.
- Que el olor a lluvia y a madera le resulta familiar.

**Lo que no sabe:**
- Dónde está.
- Quién era esa voz.
- Por qué su collar tiene una placa lisa, gastada por el roce de un pulgar.

**Lo que siente:**
- Calma.
- Una pena sin forma, como una habitación vacía que alguna vez estuvo llena.
- La certeza difusa de que hay un lugar al que debe volver.

**Monólogo inicial (4 líneas):**

> Desperté con el sol en los bigotes y sal en la lengua.
> No recordaba el camino hasta aquí.
> Solo una mano entre mis orejas.
> Y una voz que decía: «espérame».

### 2.2 Mara y las pistas

Diálogo inicial con Mara (los hablantes se muestran por línea):

- **Mara:** Llegas con la marea. Eso no es mala señal.
- **Sophia:** No recuerdo cómo llegué.
- **Mara:** El mar devuelve lo que se le pierde. A veces tarda.
- **Sophia:** Busco algo. No sé qué.
- **Mara:** El muelle lleva días callado. Su campana solo despierta con la llave.
- **Sophia:** ¿Dónde está la llave?
- **Mara:** La dejé en el muelle. Es pequeña; tiene un once en el óxido.
- **Mara:** Si la encuentras, no corras. Escucha.
- **Mara:** Sigue el sendero al sur. Las cintas azules te dirán dónde doblar.

Pistas del mapa:

| Pista | Lugar | Texto breve | Función |
|---|---|---|---|
| Cinta azul | Poste de la plaza | «El viento tira de ella hacia el sur.» | Orienta sin marcador |
| Cartel viejo | Salida del pueblo | «MUELLE. Alguien dibujó una huella pequeña bajo la flecha.» | Confirma el destino |
| Gaviotas | Costa | «Giran sobre las tablas viejas, como si esperaran algo.» | Señala el muelle |
| Tablones | Muelle | «La madera cruje como si recordara pasos.» | Ambiente |
| Llave | Muelle | «Está fría. En el óxido hay un once pequeño, casi borrado.» | Objeto de misión |
| Caja de latón | Poste del muelle | «Una cerradura diminuta. La llave encaja.» | Completar misión |

Pistas opcionales ya escritas en el juego:

- **Inés:** «Vi un brillo bajo las tablas del muelle. Pensé que era una estrella caída.»
- **Don Elías:** «La marea devuelve cosas. A veces, lo que uno no sabía que había perdido.»
- **El Vigía:** «Si la campana suena, no corras. Escucha.»

### 2.3 Objetivo y recuerdo

**Objetivo:** encuentra la llave que Mara dejó en el muelle y haz sonar la campana.

**Pasos del diario:**

1. Habla con Mara en la plaza.
2. Sigue el sendero sur hasta el muelle.
3. Encuentra la llave del muelle.
4. Abre la caja de la campana.
5. Escucha.

**Al encontrar la llave:**

> La llave está fría. En el óxido hay un once pequeño, casi borrado.
> Pesa como si alguien la hubiera sostenido hace poco.
> Al tocarla, la placa del collar se entibia.

**Al abrir la caja:**

> La llave gira dentro de una cerradura diminuta.
> La caja se abre. Dentro, una campana pequeña espera.
> La llave sigue tibia entre tus patas.

**Al hacer sonar la campana (evento):**

> La campana suena una sola vez.
> El viento se detiene. El mar parece escuchar.
> Una mano te levanta del suelo. Huele a lluvia y a madera.
> Un pulgar roza la placa del collar. Alguien dice tu nombre.
> Y luego: «Siempre vuelvo por ti».

**Recuerdo restaurado 1:**

> **La mano que sabía mi nombre**
> «No recuerdo una cara. Recuerdo una mano tibia, una llave girando y la certeza de que alguien volvería por mí.»

**Recompensas narrativas:**

- Se abre el primer espacio del álbum/collar de recuerdos.
- La placa del collar queda tibia.
- Mara dice: «La campana ha despertado algo en el sendero. La llave sigue tibia.»

### 2.4 Estado técnico actual

- La llave **no se consume** al abrir la campana ni al hacerla sonar.
- Estados de misión:
  `inactive → find-key → key-found → bell-open → completed`
- La campana está al final del muelle; la llave queda un poco antes, separadas para que sus interacciones no se solapen.
- La casa del sendero ya existe y la llave encaja, pero la puerta **no cede todavía**: es el gancho de la misión 2.
- Los textos viven en `src/game/story.js`.
- La lógica vive en `src/game/systems/questSystem.js`.
- La campana se dibuja en `src/game/systems/renderSystem.js`.

---

## 3. Misión 2 — La casa del sendero (pendiente de diseñar)

Gancho ya sembrado:

- La misma llave abre la casa del sendero.
- La llave queda como **primer objeto con memoria**.
- La puerta responde: «La llave encaja en la cerradura. Pero la puerta no cede todavía. Algo la sostiene desde dentro.»
- La placa del collar se entibia: todavía no es el momento.

Ideas por explorar:

- Qué hay dentro de la casa y qué recuerdo guarda.
- Cómo se relaciona la voz que dice «Por fin volviste» con el humano de Sophia.
- Qué objeto cotidiano del humano funciona como segundo ancla de memoria (¿una manta, una taza, una ventana, una foto?).
- Cómo mantener el misterio sin convertirlo en tensión o miedo.

---

## 4. Detalle de homenaje (opcional y discreto)

- La llave puede tener un **11** grabado en el óxido, casi borrado.
- No se explica en la primera misión: quien lo sepa, lo sentirá; quien no, verá solo una llave vieja.
- Alternativas si se prefiere aún más discreto: una muesca en la placa del collar o una flor blanca que no se marchita al final del muelle.

---

## 5. Pendientes técnicos (notas del autor)

> Espacio reservado para anotar aquí las cosas técnicas que faltan.
> Añadir debajo cuando se retome la conversación.

- [ ] _(pendiente)_
- [ ] _(pendiente)_
- [ ] _(pendiente)_

### Próximos pasos sugeridos

- [ ] Diseñar la misión 2 completa: estado inicial, escena, pistas, recuerdo y cierre.
- [ ] Decidir si la campana se puede volver a escuchar o si queda en silencio tras el recuerdo.
- [ ] Añadir las pistas físicas del mapa (cintas azules, cartel viejo, gaviotas) como objetos interactuables.
- [ ] Revisar si el diario debe ocultarse durante la introducción.
- [ ] Definir el sistema de recuerdos/álbum del collar para las siguientes misiones.
