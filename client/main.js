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
import { initSounds, unlockSounds, playSound } from "./game/sound.js";
import { initJoinForm } from "./ui/join.js";
import { initLobby } from "./ui/lobby.js";
import { SERVER_EVENTS } from "/shared/protocol.js";

/* ---------------- Game State ---------------- */

let gameRunning = false;
let paused = false;
let gameSocket = null;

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

/* ---------------- Game Loop ---------------- */

function gameLoop(dt) {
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

// Server handles moving

  updateHUD(dt);
}

/* ---------------- Player Death ---------------- */
// handling moved to dom renderer (visual) and server (logic)

/* ---------------- Helpers ---------------- */
/*
function generateRoomCode() {
  return Math.random().toString(36).substring(2, 7).toUpperCase();
}
*/