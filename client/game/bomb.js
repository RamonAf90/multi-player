import {
  placeBomb,
  explodeBomb,
  hasBomb,
  renderExplosion,
  removeBlock,
} from "./domRenderer.js";
import { CELL, getCell, destroyBlock } from "./blocks.js";

/* ---------------- State ---------------- */

let timer = 0;
let active = false;

let bx = 0;
let by = 0;

const BOMB_DELAY = 3; // seconds
const EXPLOSION_RANGE = 2;

let explosionCells = [];

/* ---------------- Bomb API ---------------- */

export function tryPlaceBomb(x, y) {
  if (active || hasBomb()) return;

  bx = x;
  by = y;

  placeBomb(x, y);
  active = true;
  timer = 0;
}

export function updateBomb(dt) {
  if (!active) return;

  timer += dt;

  if (timer >= BOMB_DELAY) {
    explodeBomb();

    explosionCells = calculateExplosionCells(bx, by);
    renderExplosion(bx, by);

    active = false;
    timer = 0;
  }
}

/**
 * Cells affected by the last explosion
 * Used for collision detection
 */
export function getExplosionCells() {
  return explosionCells;
}

/**
 * Clear explosion state after it expires
 */
export function clearExplosion() {
  explosionCells = [];
}

/* ---------------- Helpers ---------------- */

function calculateExplosionCells(cx, cy) {
  const cells = [{ x: cx, y: cy }];

  const directions = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
  ];

  for (const { dx, dy } of directions) {
    for (let i = 1; i <= EXPLOSION_RANGE; i++) {
      const x = cx + dx * i;
      const y = cy + dy * i;

      const cellType = getCell(x, y);

      // solid blocks stop explosion
      if (cellType === CELL.SOLID) {
        break;
      }

      cells.push({ x, y });

      // destructible blocks get destroyed and stop explosion
      if (cellType === CELL.DESTRUCTIBLE) {
        destroyBlock(x, y);
        removeBlock(x, y);
        break;
      }
    }
  }

  return cells;
}
