import { CELL, getGrid } from "./blocks.js";

const GRID_SIZE = 11;
const CELL_SIZE = 40;

let gameRoot;
let gridEl;
let playerEl;
let bombEl = null;

// map: "x,y" -> block element
const blockElements = new Map();

/* ---------------- Init ---------------- */

export function initDOMRenderer() {
  gameRoot = document.getElementById("game-root");
  if (!gameRoot) throw new Error("game-root not found");

  gameRoot.innerHTML = "";
  blockElements.clear();

  gridEl = document.createElement("div");
  gridEl.id = "game-grid";
  gridEl.style.width = `${GRID_SIZE * CELL_SIZE}px`;
  gridEl.style.height = `${GRID_SIZE * CELL_SIZE}px`;

  gameRoot.appendChild(gridEl);

  createGridCells();
  renderBlocks();
  createPlayer();
}

/* ---------------- Grid ---------------- */

function createGridCells() {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = document.createElement("div");
      cell.className = "grid-cell";
      cell.style.left = `${x * CELL_SIZE}px`;
      cell.style.top = `${y * CELL_SIZE}px`;
      gridEl.appendChild(cell);
    }
  }
}

/* ---------------- Blocks ---------------- */

function renderBlocks() {
  const grid = getGrid();

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const type = grid[y][x];
      if (type === CELL.EMPTY) continue;

      const block = document.createElement("div");
      block.classList.add("block");

      if (type === CELL.SOLID) block.classList.add("solid");
      if (type === CELL.DESTRUCTIBLE) block.classList.add("destructible");

      block.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

      gridEl.appendChild(block);
      blockElements.set(`${x},${y}`, block);
    }
  }
}

/**
 * Remove a destructible block from DOM (after explosion)
 */
export function removeBlock(x, y) {
  const key = `${x},${y}`;
  const el = blockElements.get(key);
  if (!el) return;

  el.remove();
  blockElements.delete(key);
}

/* ---------------- Player ---------------- */

function createPlayer(color = "green") {
  playerEl = document.createElement("div");
  playerEl.className = `player ${color}`;

  fetch("./assets/player/player.svg")
    .then(res => res.text())
    .then(svg => {
      playerEl.innerHTML = svg;
    });

  gridEl.appendChild(playerEl);
  setPlayerPosition(0, 0);
}

export function setPlayerPosition(x, y) {
  if (!playerEl) return;
  playerEl.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;
}

/* ---------------- Bomb ---------------- */

export function placeBomb(x, y) {
  if (bombEl) return;

  bombEl = document.createElement("div");
  bombEl.id = "bomb";
  bombEl.textContent = "💣";
  bombEl.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

  gridEl.appendChild(bombEl);
}

export function explodeBomb() {
  if (!bombEl) return;
  bombEl.remove();
  bombEl = null;
}

export function hasBomb() {
  return bombEl !== null;
}

/* ---------------- Explosion ---------------- */

/**
 * Render explosion based on exact explosion cells.
 * @param {{x:number,y:number}[]} explosionCells
 * @param {number} durationMs
 */
export function renderExplosion(explosionCells, durationMs = 300) {
  if (!gridEl) return;

  const explosionEls = [];

  for (const { x, y } of explosionCells) {
    if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) continue;
    explosionEls.push(createExplosionCell(x, y));
  }

  explosionEls.forEach((el) => gridEl.appendChild(el));

  setTimeout(() => {
    explosionEls.forEach((el) => el.remove());
  }, durationMs);
}

function createExplosionCell(x, y) {
  const wrapper = document.createElement("div");
  wrapper.style.position = "absolute";
  wrapper.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

  const el = document.createElement("div");
  el.className = "explosion";

  wrapper.appendChild(el);
  return wrapper;
}

export function setPlayerMoving(isMoving) {
  if (!playerEl) return;
  playerEl.classList.toggle("moving", isMoving);
}
