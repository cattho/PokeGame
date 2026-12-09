// Datos de colisión derivados del mapa del mundo (160x100 celdas).
// Se mantiene este módulo como punto de importación estable para el motor.
import { WORLD_MAP } from '../src/game/worldMap.js';

export const choques = WORLD_MAP.collision;
