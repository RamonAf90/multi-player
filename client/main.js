import { showScreen } from "./ui/screens.js";
import { initInput, destroyInput, isKeyPressed } from "./game/input.js";
import {
  startRenderer,
  pauseRenderer,
  resumeRenderer,
  stopRenderer,
} from "./game/renderer.js";
import { initHUD, updateHUD, resetHUD, setLives } from "./game/hud.js";
import {
  initDOMRenderer,
  setPlayerPosition,
} from "./game/domRenderer.js";
import {
  tryPlaceBomb,
  updateBomb,
  getExplosionCells,
  clearExplosion,
} from "./game/bomb.js";
import { initBlocks, getCell, CELL } from "./game/blocks.js";

/* ---------------- Game State ---------------- */

let gameRunning = false;
let paused = false;

// player cell position
let cx = 1;
let cy = 1;

// movement state
let moving = false;
let tx = 1;
let ty = 1;
let moveProgress = 0;

// player lives
let lives = 3;

// movement speed (cells per second)
const MOVE_SPEED = 6;

/* ---------------- Bootstrap ---------------- */

document.addEventListener("DOMContentLoaded", () => {
  showScreen("join");

  // -------- JOIN --------
  document.getElementById("join-button").addEventListener("click", () => {
    showScreen("lobby");
  });

  // -------- LOBBY --------
  document.getElementById("ready-button").addEventListener("click", () => {
    showScreen("game");
    startGame();
  });

  // -------- PAUSE --------
  document.getElementById("resume-button").addEventListener("click", () => {
    paused = false;
    resumeRenderer();
    showScreen("game");
  });

  document.getElementById("quit-button").addEventListener("click", () => {
    stopGame();
    showScreen("join");
  });
});

/* ---------------- Game Lifecycle ---------------- */

function startGame() {
  if (gameRunning) return;

  gameRunning = true;
  paused = false;

  // reset state
  cx = 1;
  cy = 1;
  tx = 1;
  ty = 1;
  moving = false;
  moveProgress = 0;
  lives = 3;

  // init systems (ORDER MATTERS)
  initBlocks();
  initInput();
  initHUD();
  resetHUD();
  setLives(lives);
  initDOMRenderer();

  setPlayerPosition(cx, cy);

  startRenderer(gameLoop);
}

function stopGame() {
  if (!gameRunning) return;

  gameRunning = false;
  paused = false;

  stopRenderer();
  destroyInput();
  clearExplosion();
}

/* ---------------- Movement ---------------- */

function tryStartMove(dx, dy) {
  if (moving) return;

  const nx = cx + dx;
  const ny = cy + dy;

  if (getCell(nx, ny) !== CELL.EMPTY) return;

  tx = nx;
  ty = ny;
  moveProgress = 0;
  moving = true;
}

/* ---------------- Game Loop ---------------- */

function gameLoop(dt) {
  // ---- PAUSE ----
  if (!paused && isKeyPressed("Escape")) {
    paused = true;
    pauseRenderer();
    showScreen("pause");
    return;
  }

  // ---- INPUT (grid-based) ----
  if (!moving) {
    if (isKeyPressed("ArrowUp")) tryStartMove(0, -1);
    else if (isKeyPressed("ArrowDown")) tryStartMove(0, 1);
    else if (isKeyPressed("ArrowLeft")) tryStartMove(-1, 0);
    else if (isKeyPressed("ArrowRight")) tryStartMove(1, 0);
  }

  // ---- MOVE UPDATE ----
  if (moving) {
    moveProgress += dt * MOVE_SPEED;

    if (moveProgress >= 1) {
      cx = tx;
      cy = ty;
      moving = false;
      moveProgress = 0;
      setPlayerPosition(cx, cy);
    } else {
      const ix = cx + (tx - cx) * moveProgress;
      const iy = cy + (ty - cy) * moveProgress;
      setPlayerPosition(ix, iy);
    }
  }

  // ---- BOMB PLACE ----
  if (isKeyPressed("Space")) {
    tryPlaceBomb(cx, cy);
  }

  // ---- BOMB UPDATE ----
  updateBomb(dt);

  // ---- EXPLOSION COLLISION ----
  const explosionCells = getExplosionCells();
  if (explosionCells.length > 0) {
    const hit = explosionCells.some(
      (cell) => cell.x === cx && cell.y === cy
    );

    if (hit) {
      onPlayerDeath();
      clearExplosion();
    }
  }

  // ---- HUD ----
  updateHUD(dt);
}

/* ---------------- Player Death ---------------- */

function onPlayerDeath() {
  lives--;
  setLives(lives);

  if (lives <= 0) {
    stopGame();
    showScreen("join");
    return;
  }

  // respawn
  cx = 1;
  cy = 1;
  tx = 1;
  ty = 1;
  moving = false;
  setPlayerPosition(cx, cy);
}
