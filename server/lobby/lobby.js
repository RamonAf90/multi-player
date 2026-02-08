/**
 * Lobby manager: unique names, 2–4 players, lead selection.
 */

import { randomUUID } from "crypto";

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 4;

/**
 * @typedef {Object} LobbyPlayer
 * @property {string} id
 * @property {string} name
 * @property {string} socketId
 * @property {boolean} isLead
 */

export class LobbyManager {
  constructor() {
    /** @type {Map<string, LobbyPlayer>} */
    this.players = new Map();
    this.leadId = null;
  }

  /**
   * Add a player with a unique name. Returns error message if invalid.
   * @param {string} socketId
   * @param {string} name
   * @returns {{ ok: true, player: LobbyPlayer } | { ok: false, message: string }}
   */
  addPlayer(socketId, name) {
    const trimmed = String(name || "").trim();
    if (!trimmed) {
      return { ok: false, message: "Name is required" };
    }

    if (trimmed.length > 20) {
      return { ok: false, message: "Name must be 20 characters or less" };
    }

    const nameLower = trimmed.toLowerCase();
    for (const p of this.players.values()) {
      if (p.name.toLowerCase() === nameLower) {
        return { ok: false, message: "Name is already taken" };
      }
    }

    if (this.players.size >= MAX_PLAYERS) {
      return { ok: false, message: "Lobby is full (max 4 players)" };
    }

    const isFirst = this.players.size === 0;
    const player = {
      id: randomUUID(),
      name: trimmed,
      socketId,
      isLead: isFirst,
    };

    this.players.set(socketId, player);
    if (isFirst) {
      this.leadId = socketId;
    }

    return { ok: true, player };
  }

  /**
   * Remove a player by socket id. Reassigns lead if needed.
   * @param {string} socketId
   * @returns {LobbyPlayer | null} the removed player, or null
   */
  removePlayer(socketId) {
    const player = this.players.get(socketId);
    if (!player) return null;

    this.players.delete(socketId);

    if (this.leadId === socketId) {
      const first = this.players.values().next().value;
      this.leadId = first ? first.socketId : null;
      if (first) {
        first.isLead = true;
      }
    }

    return player;
  }

  /**
   * Get player by socket id.
   * @param {string} socketId
   * @returns {LobbyPlayer | undefined}
   */
  getPlayer(socketId) {
    return this.players.get(socketId);
  }

  /**
   * Check if the given socket is the lead player.
   * @param {string} socketId
   */
  isLead(socketId) {
    return this.leadId === socketId;
  }

  /**
   * Check if we can start (2–4 players and caller is lead).
   * @param {string} socketId
   */
  canStart(socketId) {
    const count = this.players.size;
    return (
      count >= MIN_PLAYERS &&
      count <= MAX_PLAYERS &&
      this.isLead(socketId)
    );
  }

  /**
   * Get lobby state for broadcasting.
   * @param {string} [clientSocketId] - if provided, canStart is computed for this client
   */
  getState(clientSocketId) {
    const players = Array.from(this.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      isLead: p.isLead,
    }));

    const canStart = clientSocketId
      ? this.canStart(clientSocketId)
      : false;

    return { players, canStart };
  }

  /**
   * Get all players as array for game sim (id, name).
   */
  getPlayersForGame() {
    return Array.from(this.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      socketId: p.socketId,
    }));
  }

  get playerCount() {
    return this.players.size;
  }
}
