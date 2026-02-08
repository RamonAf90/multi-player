/**
 * Socket event names and payload conventions.
 * Single source of truth for client <-> server contracts.
 */

// --- Client -> Server ---
export const EVENTS = {
  // Lobby
  JOIN: "join",
  START: "start",
  // Game input (Person C / Person B)
  INPUT: "input",
  // Menu (Person C)
  PAUSE: "pause",
  RESUME: "resume",
  QUIT: "quit",
};

// --- Server -> Client ---
export const SERVER_EVENTS = {
  // Lobby
  JOIN_OK: "join:ok",
  JOIN_ERR: "join:err",
  LOBBY_STATE: "lobby:state",
  // Match lifecycle
  GAME_START: "game:start",
  GAME_STATE: "game:state",
  GAME_END: "game:end",
  // Disconnect / reconnect
  PLAYER_LEFT: "player:left",
  PLAYER_JOINED: "player:joined",
};

// --- Payload shapes ---

/** @typedef {{ name: string }} JoinPayload */
/** @typedef {{ message: string }} JoinErrPayload */
/** @typedef {{ playerId: string, name: string }} JoinOkPayload */

/**
 * @typedef {Object} LobbyPlayer
 * @property {string} id
 * @property {string} name
 * @property {boolean} isLead
 */

/**
 * @typedef {Object} LobbyStatePayload
 * @property {LobbyPlayer[]} players
 * @property {boolean} canStart - true if 2-4 players and current client is lead
 */

/**
 * @typedef {Object} GameStartPayload
 * @property {Object} snapshot - initial game state from sim
 * @property {string} playerId - this client's player id
 */
