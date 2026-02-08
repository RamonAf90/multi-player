/**
 * Lobby screen logic: player list + lead start button.
 */

import { EVENTS, SERVER_EVENTS } from "/shared/protocol.js";
import { showScreen } from "./screens.js";

/**
 * Initialize the lobby UI. Renders player list, handles start button.
 * Dispatches 'game:start' custom event when server sends game:start (Person C listens).
 * @param {import("socket.io-client").Socket} socket
 */
export function initLobby(socket) {
  const playerList = document.getElementById("player-list");
  const readyButton = document.getElementById("ready-button");

  if (!playerList || !readyButton) return;

  ensureLobbyWrapper(playerList, readyButton);
  readyButton.textContent = "Start Game";
  readyButton.style.display = "none";
  readyButton.style.display = "none";

  socket.on(SERVER_EVENTS.LOBBY_STATE, (state) => {
    renderPlayerList(playerList, state.players);
    const canStart = state.canStart;
    readyButton.style.display = canStart ? "block" : "none";
    readyButton.disabled = !canStart;
  });

  readyButton.addEventListener("click", () => {
    socket.emit(EVENTS.START);
  });

  socket.on(SERVER_EVENTS.GAME_START, (payload) => {
    showScreen("game");
    window.dispatchEvent(
      new CustomEvent("game:start", { detail: { socket, snapshot: payload.snapshot } })
    );
  });

  socket.on(SERVER_EVENTS.JOIN_ERR, (payload) => {
    console.error("Lobby error:", payload?.message);
  });

  socket.on("disconnect", () => {
    showScreen("join");
  });
}

function ensureLobbyWrapper(playerList, readyButton) {
  if (playerList.closest(".lobby-content")) return;
  const wrapper = document.createElement("div");
  wrapper.className = "lobby-content";
  const parent = playerList.parentElement;
  parent.insertBefore(wrapper, playerList);
  wrapper.appendChild(playerList);
  if (readyButton.parentElement === parent) wrapper.appendChild(readyButton);
}

function renderPlayerList(container, players) {
  container.innerHTML = "";
  for (const p of players || []) {
    const li = document.createElement("li");
    li.textContent = p.isLead ? `${p.name} (lead)` : p.name;
    if (p.isLead) li.classList.add("lead");
    container.appendChild(li);
  }
}
