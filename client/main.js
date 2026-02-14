import { showScreen } from "./ui/screens.js";
import { initInput, destroyInput, isKeyPressed } from "./game/input.js";
import {
  startRenderer,
  pauseRenderer,
  //resumeRenderer,
  stopRenderer,
} from "./game/renderer.js";
import { initHUD, updateHUD, resetHUD } from "./game/hud.js";
import { initDOMRenderer, renderSnapshot, resetRenderer } from "./game/domRenderer.js";
/* OLD BOMB LOGIC import {
  tryPlaceBomb,
  updateBomb,
  getExplosionCells,
  clearExplosion,
} from "./game/bomb.js";
 */
// import { initBlocks, getCell, CELL } from "./game/blocks.js";
import { initSounds, unlockSounds, playSound } from "./game/sound.js";
//import { setPlayerMoving } from "./game/domRenderer.js";
import { initJoinForm } from "./ui/join.js";
import { initLobby } from "./ui/lobby.js";
import { SERVER_EVENTS } from "/shared/protocol.js";

/* ---------------- Game State ---------------- */

let gameRunning = false;
let paused = false;
let gameSocket = null;

/* Server determines positions, lives and speed
// player cell position
let cx = 1;
let cy = 1;

// movement state
let moving = false;
let tx = 1;
let ty = 1;
let moveProgress = 0;

// movement speed
const MOVE_SPEED = 6;

// player lives
let lives = 3;
*/

/* ---------------- Bootstrap ---------------- */

document.addEventListener("DOMContentLoaded", () => {
  showScreen("join");

  // Server-backed join + lobby flow
  initJoinForm({
    onJoined: (socket) => {
      // join.js already does showScreen("lobby");
      initLobby(socket);
    },
  });

  // When server starts game, lobby dispatches this event
  window.addEventListener("game:start", (e) => {
    const { socket, snapshot, playerId } = e.detail;
    startGame(socket, snapshot, playerId);
  });

  // Copy room code button
  const roomCodeEl = document.getElementById("room-code");
  const copyBtn = document.getElementById("copy-room-code");

  if (copyBtn && roomCodeEl) {
    copyBtn.addEventListener("click", async () => {
      const code = roomCodeEl.textContent?.trim();
      if (!code || code === ".....") return;

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(code);
        } else {
          // Fallback for older browsers
          const tmp = document.createElement("textarea");
          tmp.value = code;
          tmp.style.position = "fixed";
          tmp.style.left = "-9999px";
          document.body.appendChild(tmp);
          tmp.focus();
          tmp.select();
          document.execCommand("copy");
          document.body.removeChild(tmp);
        }

        const original = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = original || "Copy";
        }, 1500);
      } catch (err) {
        console.error("Failed to copy room code", err);
      }
    });
  }
});

/* ---------------- Game Lifecycle ---------------- */

function startGame(socket, snapshot, playerId) {
  if (gameRunning) return;

  gameRunning = true;
  paused = false;
  gameSocket = socket;
  gameSocket.playerId = playerId;

  showScreen("game");

  /*
  cx = 0;
  cy = 0;
  tx = 0;
  ty = 0;
  moving = false;
  moveProgress = 0;
  lives = 3;
  */

  // reset renderer state

  resetRenderer();
  //initBlocks();
  initInput();
  initSounds();
  initHUD();
  resetHUD();
  //setLives(lives); server handles lives
  initDOMRenderer();

  // Listen to authoratice server updates
  socket.on(SERVER_EVENTS.GAME_STATE, ({ snapshot }) => {
    // console.log("Snapshot arrived", snapshot);
    // snapshot contains all players, bombs, explosions
    renderSnapshot(snapshot);
  })

  socket.on(SERVER_EVENTS.GAME_END, ({ snapshot }) => {
    onGameEnd(snapshot.winner);
  });

  //setPlayerPosition(cx, cy);

  // Render initial state immidiately
  renderSnapshot(snapshot);
  startRenderer(gameLoop);
}

function stopGame() {
  if (!gameRunning) return;

  gameRunning = false;
  paused = false;

  stopRenderer();
  destroyInput();
  // clearExplosion(); -> no need anymore, snapshot driven
}

/* -------------- Game End ----------------- */

function onGameEnd(winner) {
  console.log("Game ended:. Winner:", winner);
  stopGame();
  showScreen("join");
}

/* ---------------- Movement ---------------- */
/*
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
  return moving ? { x: tx, y: ty } : { x: cx, y: cy };
}
*/
/* ---------------- Game Loop ---------------- */

let frameCount = 0; // temporary
function gameLoop(dt) {
  console.log("gameloop called");
 // frameCount++;
  //if (frameCount % 60 === 0) console.log("Frame:", frameCount);
  if (!gameSocket || paused) return;

  // collect input
  const inputPayload = {
    playerId: gameSocket.playerId,
    move: null,
    placeBomb: false,
  };

  if (isKeyPressed("ArrowUp")) inputPayload.move = "up";
  else if (isKeyPressed("ArrowDown")) inputPayload.move = "down";
  else if (isKeyPressed("ArrowLeft")) inputPayload.move = "left";
  else if (isKeyPressed("ArrowRight")) inputPayload.move = "right";

  if (isKeyPressed("Space")) inputPayload.placeBomb = true;

  // Send input to server
  gameSocket.emit("input", inputPayload);

  // Handle pause
  if (!paused && isKeyPressed("Escape")) {
    paused = true;
    pauseRenderer();
    showScreen("pause");
    return;
  }

/* Server handles this
  if (!moving) {
    if (isKeyPressed("ArrowUp")) tryStartMove(0, -1);
    else if (isKeyPressed("ArrowDown")) tryStartMove(0, 1);
    else if (isKeyPressed("ArrowLeft")) tryStartMove(-1, 0);
    else if (isKeyPressed("ArrowRight")) tryStartMove(1, 0);
  }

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
      setPlayerPosition(
        cx + (tx - cx) * moveProgress,
        cy + (ty - cy) * moveProgress
      );
    }
  }

  if (isKeyPressed("Space")) {
    tryPlaceBomb(cx, cy);
  }

  updateBomb(dt);

  const explosionCells = getExplosionCells();
  if (explosionCells.length > 0) {
    const { x, y } = getPlayerCell();
    if (explosionCells.some((c) => c.x === x && c.y === y)) {
      onPlayerDeath();
      clearExplosion();
    }
  }
  */
  updateHUD(dt);
}

/* ---------------- Player Death ---------------- */

/* Server handles this
function onPlayerDeath() {
  playSound("player_die");
  lives--;
  setLives(lives);

  if (lives <= 0) {
    onGameEnd("lose");
    return;
  }

  cx = 0;
  cy = 0;
  tx = 0;
  ty = 0;
  moving = false;
  moveProgress = 0;
  setPlayerPosition(cx, cy);
}
*/
/* ---------------- Helpers ---------------- */
/*
function generateRoomCode() {
  return Math.random().toString(36).substring(2, 7).toUpperCase();
}
*/