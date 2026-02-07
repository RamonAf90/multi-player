import { showScreen } from "./ui/screens.js";
import { initInput, destroyInput, isKeyPressed } from "./game/input.js";
import {
  startRenderer,
  pauseRenderer,
  resumeRenderer,
  stopRenderer,
} from "./game/renderer.js";
import { initHUD, updateHUD, resetHUD, setLives } from "./game/hud.js";
import { initDOMRenderer, setPlayerPosition } from "./game/domRenderer.js";
import {
  tryPlaceBomb,
  updateBomb,
  getExplosionCells,
  clearExplosion,
} from "./game/bomb.js";
import { initBlocks, getCell, CELL } from "./game/blocks.js";
import { initSounds, unlockSounds, playSound } from "./game/sound.js";
import { setPlayerMoving } from "./game/domRenderer.js";


/* ---------------- Game State ---------------- */

let gameRunning = false;
let paused = false;

// player cell position (last committed)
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

 document.getElementById("join-button").addEventListener("click", () => {
    unlockSounds();

    const logo = document.querySelector(".logo-wrapper");

    if (logo) {
      // speed up pulse
      logo.classList.add("fast");

      // fade out after a short delay
      setTimeout(() => {
        logo.classList.add("fade-out");
      }, 1400);
    }

    // switch screen after animation finishes
    setTimeout(() => {
      showScreen("lobby");
    }, 1900);
  });

  document.getElementById("ready-button").addEventListener("click", () => {
    showScreen("game");
    startGame();
  });

  document.getElementById("resume-button").addEventListener("click", () => {
    paused = false;
    resumeRenderer();
    showScreen("game");
  });

  document.getElementById("quit-button").addEventListener("click", () => {
    onGameEnd("quit");
  });
});

/* ---------------- Game Lifecycle ---------------- */

function startGame() {
  if (gameRunning) return;

  gameRunning = true;
  paused = false;

  cx = 0;
  cy = 0;
  tx = 0;
  ty = 0;
  moving = false;
  moveProgress = 0;
  lives = 3;

  initBlocks();
  initInput();
  initSounds();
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

function onGameEnd(reason) {
  console.log("Game ended:", reason);
  stopGame();
  showScreen("join");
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
  setPlayerMoving(true);
}

function getPlayerCell() {
  if (moving) return { x: tx, y: ty };
  return { x: cx, y: cy };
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
      setPlayerMoving(false);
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
    const { x, y } = getPlayerCell();

    const hit = explosionCells.some((cell) => cell.x === x && cell.y === y);

    if (hit) {
      onPlayerDeath();
      // stop repeated deaths from the same explosion
      clearExplosion();
    }
  }

  // ---- HUD ----
  updateHUD(dt);
}

/* ---------------- Player Death ---------------- */

function onPlayerDeath() {
  playSound("player_die");
  lives--;
  setLives(lives);

  if (lives <= 0) {
    onGameEnd("lose");
    return;
  }

  // respawn
  cx = 0;
  cy = 0;
  tx = 0;
  ty = 0;
  moving = false;
  moveProgress = 0;
  setPlayerPosition(cx, cy);
}
