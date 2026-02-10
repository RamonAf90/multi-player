/**
 * Orchestrates lobby + sim + menu; wires socket events.
 */

import { EVENTS, SERVER_EVENTS } from "../../shared/protocol.js";
import { LobbyManager } from "../lobby/lobby.js";

// Dynamic import: sim may fail until Person B adds grid.js, bombs.js, win.js
let sim = null;
try {
  sim = await import("../game/sim.js");
} catch (e) {
  console.warn("Game sim not available:", e.message);
}

/** @type {import("socket.io").Server} */
let io = null;

/** @type {LobbyManager} */
let lobby = null;

/** @type {Object | null} - current game state from sim */
let gameState = null;

/** @type {ReturnType<typeof setInterval> | null} */
let gameLoopId = null;

const TICK_MS = 50; // ~20 ticks/sec

export function createGameServer(socketServer) {
  io = socketServer;
  lobby = new LobbyManager();

  io.on("connection", (socket) => {
    socket.on(EVENTS.JOIN, (payload) => handleJoin(socket, payload));
    socket.on(EVENTS.START, () => handleStart(socket));
    socket.on("disconnect", () => handleDisconnect(socket));
  });
}

function handleJoin(socket, payload) {
  if (gameState) {
    socket.emit(SERVER_EVENTS.JOIN_ERR, {
      message: "Game already in progress",
    });
    return;
  }

  const name = payload?.name;
  const result = lobby.addPlayer(socket.id, name);

  if (!result.ok) {
    socket.emit(SERVER_EVENTS.JOIN_ERR, { message: result.message });
    return;
  }

  // Send initial lobby state directly with JOIN_OK so the client
  // can render its own name immediately.
  const state = lobby.getState(socket.id);

  socket.emit(SERVER_EVENTS.JOIN_OK, {
    playerId: result.player.id,
    name: result.player.name,
    players: state.players,
    canStart: state.canStart,
  });

  broadcastLobbyState();
}

function handleStart(socket) {
  if (gameState) {
    return;
  }

  if (!lobby.canStart(socket.id)) {
    socket.emit(SERVER_EVENTS.JOIN_ERR, {
      message: "Only the lead player can start when 2–4 players are present",
    });
    return;
  }

  if (!sim) {
    socket.emit(SERVER_EVENTS.JOIN_ERR, {
      message: "Game simulation not ready",
    });
    return;
  }

  const players = lobby.getPlayersForGame().map((p) => ({
    id: p.id,
    name: p.name,
  }));

  try {
    gameState = sim.createGame(players);
  } catch (e) {
    console.error("createGame failed:", e);
    socket.emit(SERVER_EVENTS.JOIN_ERR, {
      message: "Failed to create game",
    });
    return;
  }

  const snapshot = sim.getSnapshot(gameState);

  io.emit(SERVER_EVENTS.GAME_START, {
    snapshot,
  });

  gameLoopId = setInterval(tick, TICK_MS);
}

function tick() {
  if (!gameState || !sim) return;

  sim.updateGame(gameState, TICK_MS / 1000);
  const snapshot = sim.getSnapshot(gameState);

  io.emit(SERVER_EVENTS.GAME_STATE, { snapshot });

  if (gameState.phase === "ended") {
    stopGame();
  }
}

function stopGame() {
  if (gameLoopId) {
    clearInterval(gameLoopId);
    gameLoopId = null;
  }
  gameState = null;
  io.emit(SERVER_EVENTS.GAME_END, {});
}

function handleDisconnect(socket) {
  const player = lobby.removePlayer(socket.id);
  if (player) {
    broadcastLobbyState();
  }
}

function broadcastLobbyState() {
  for (const [socketId, player] of lobby.players) {
    const state = lobby.getState(socketId);
    io.to(socketId).emit(SERVER_EVENTS.LOBBY_STATE, state);
  }
}
