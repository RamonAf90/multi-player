/**
 * Join screen logic: connect to server, join with unique name.
 */

import { io } from "https://cdn.socket.io/4.7.5/socket.io.esm.min.js";
import { EVENTS, SERVER_EVENTS } from "/shared/protocol.js";
import { showScreen } from "./screens.js";

  /**
   * Initialize the join form. Connects to server on submit, emits join with name.
   * On success, shows lobby and calls onJoined(socket, payload).
   * @param {Object} options
   * @param {(socket: import("socket.io-client").Socket, payload: any) => void} options.onJoined - called when join succeeds
   */
export function initJoinForm({ onJoined }) {
  const nameInput = document.getElementById("player-name-input");
  const joinButton = document.getElementById("join-button");

  if (!nameInput || !joinButton) return;

  joinButton.addEventListener("click", handleJoin);
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleJoin();
  });

  function handleJoin() {
    const name = nameInput?.value?.trim() || "";
    if (!name) {
      showError("Please enter your name");
      return;
    }

    setBusy(true);
    showError("");

    const serverUrl = getServerUrl();
    const socket = io(serverUrl, { autoConnect: true });

    socket.on("connect", () => {
      socket.emit(EVENTS.JOIN, { name });
    });

    socket.on(SERVER_EVENTS.JOIN_OK, (payload) => {
      setBusy(false);
      showScreen("lobby");
      onJoined(socket, payload);
    });

    socket.on(SERVER_EVENTS.JOIN_ERR, (payload) => {
      setBusy(false);
      socket.disconnect();
      showError(payload?.message || "Join failed");
    });

    socket.on("connect_error", () => {
      setBusy(false);
      socket.disconnect();
      showError("Could not connect to server");
    });
  }
}

function getServerUrl() {
  const { protocol, hostname, port } = window.location;
  return `${protocol}//${hostname}:${port || (protocol === "https:" ? 443 : 80)}`;
}

function setBusy(busy) {
  const btn = document.getElementById("join-button");
  if (btn) {
    btn.disabled = busy;
    btn.textContent = busy ? "Connecting…" : "Join";
  }
}

function showError(message) {
  let el = document.getElementById("join-error");
  if (!el) {
    el = document.createElement("p");
    el.id = "join-error";
    el.style.color = "#f44336";
    el.style.marginTop = "8px";
    const panel = document.querySelector("#screen-join .panel");
    panel?.appendChild(el);
  }
  el.textContent = message;
}
