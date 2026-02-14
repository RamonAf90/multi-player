/**
 * Join screen logic: connect to server, register session with name.
 * After successful JOIN, switches to lobby screen.
 */

import { io } from "https://cdn.socket.io/4.7.5/socket.io.esm.min.js";
import { EVENTS, SERVER_EVENTS } from "/shared/protocol.js";
import { showScreen } from "./screens.js";

export function initJoinForm({ onJoined }) {
  const nameInput = document.getElementById("player-name-input");
  const joinButton = document.getElementById("join-button");
  const logoWrapper = document.querySelector(".logo-wrapper");

  if (!nameInput || !joinButton) return;

  const defaultLabel = joinButton.textContent || "start";

  joinButton.addEventListener("click", handleJoin);
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleJoin();
  });

  function handleJoin() {
    const name = nameInput.value.trim();

    if (!name) {
      showError("Please enter your name");
      return;
    }

    setBusy(true);
    showError("");

    // --- Trigger animation ---
    if (logoWrapper) {
      logoWrapper.classList.add("fast");

      setTimeout(() => {
        logoWrapper.classList.add("fade-out");
      }, 1400);
    }

    // Delay connection until animation finishes
    setTimeout(() => {
      connectToServer(name);
    }, 1990);
  }

  function connectToServer(name) {
    const serverUrl = getServerUrl();
    const socket = io(serverUrl, { autoConnect: true });

    socket.on("connect", () => {
      socket.emit(EVENTS.JOIN, { name });
    });

    socket.on(SERVER_EVENTS.JOIN_OK, (payload) => {
      socket.__sessionName = String(payload?.name || "").trim();
      resetLogo();
      setBusy(false);
      // Only session registration happened here.
      // Room create/join happens in lobby screen.
      showScreen("lobby");
      onJoined(socket, payload);
    });

    socket.on(SERVER_EVENTS.JOIN_ERR, (payload) => {
      resetLogo();
      setBusy(false);
      socket.disconnect();
      showError(payload?.message || "Join failed");
    });

    socket.on("connect_error", () => {
      resetLogo();
      setBusy(false);
      socket.disconnect();
      showError("Could not connect to server");
    });
  }

  function resetLogo() {
    if (!logoWrapper) return;
    logoWrapper.classList.remove("fast");
    logoWrapper.classList.remove("fade-out");
  }

  function setBusy(busy) {
    joinButton.disabled = busy;
    joinButton.textContent = busy ? "Connecting…" : defaultLabel;
  }
}

function getServerUrl() {
  const { protocol, hostname, port } = window.location;
  return `${protocol}//${hostname}:${port || (protocol === "https:" ? 443 : 80)}`;
}

function showError(message) {
  let el = document.getElementById("join-error");
  if (!el) {
    el = document.createElement("p");
    el.id = "join-error";
    el.className = "error";
    const panel = document.querySelector("#screen-join .panel");
    panel?.appendChild(el);
  }
  el.textContent = message;
}
