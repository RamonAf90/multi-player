/* SERVER NEEDS TO HANDLE BOMBS
import { placeBomb, renderExplosion } from "./domRenderer.js";
import { playSound } from "./sound.js";


/**
 * Render a bomb at a position (called from server snapshot)
 

export function placeBombClient(x, y) {
  playSound("bomb_place");
  placeBomb(x, y);
}

/**
 * Render an explosion at the given cells (called from server snapshot)
 

export function renderExplosionClient(cells) {
  playSound("bomb_explode");
  renderExplosion(cells);
}

/* server handles timers and explosion calculations

import {
  placeBomb,
  explodeBomb,
  hasBomb,
  renderExplosion,
  removeBlock,
} from "./domRenderer.js";
import { CELL, getCell, destroyBlock } from "./blocks.js";
import { playSound } from "./sound.js";

 ---------------- State ---------------- 

const BOMB_DELAY = 3; // seconds
const EXPLOSION_RANGE = 2;
const EXPLOSION_DURATION_MS = 300;

let bombTimer = 0;
let bombActive = false;

let bx = 0;
let by = 0;

let explosionCells = [];
let explosionTimerMs = 0;
let explosionActive = false;

 ---------------- Bomb API ---------------- 

export function tryPlaceBomb(x, y) {
  if (bombActive || hasBomb()) return;

  bx = x;
  by = y;
  playSound("bomb_place");
  placeBomb(x, y);
  bombActive = true;
  bombTimer = 0;
}

export function updateBomb(dt) {
  // dt is seconds

  // ticking bomb
  if (bombActive) {
    bombTimer += dt;

    if (bombTimer >= BOMB_DELAY) {
      explodeBomb();
      playSound("bomb_explode");

      explosionCells = calculateExplosionCells(bx, by);
      renderExplosion(explosionCells, EXPLOSION_DURATION_MS);

      bombActive = false;
      bombTimer = 0;

      explosionActive = true;
      explosionTimerMs = 0;
    }
  }

  // explosion lifecycle (auto clear)
  if (explosionActive) {
    explosionTimerMs += dt * 1000;

    if (explosionTimerMs >= EXPLOSION_DURATION_MS) {
      explosionActive = false;
      explosionTimerMs = 0;
      explosionCells = [];
    }
  }
}


 * Cells affected by the last explosion (for collision)

export function getExplosionCells() {
  return explosionCells;
}


 * Clear explosion collision immediately (used if player already died),
 * visuals are already handled by DOM timeout.

export function clearExplosion() {
  explosionCells = [];
  // don't touch explosionActive timers; visuals still fade out naturally
}

 ---------------- Helpers ---------------- 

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
      if (cellType === CELL.SOLID) break;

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
} */
