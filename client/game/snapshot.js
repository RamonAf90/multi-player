import { setPlayerPosition } from "./domRenderer,js";
import { setLives, setScore, setTimer } from "./hud.js";

/**
 * Apply a server snapshot to the local DOM.
 * 
 * @param {object} snapshot - server game snapshot
 * @param {string} myPlayerId - socker/player id for this client
 */
/*
export function applySnapshot(snapshot, myPlayerId) {
    if (!snapshot) return;

    // phase handling (minimal for now)
    if (snapshot.phase === "ended") {
        // later: show winner screen
        console.log("Game ended. Winner: ", snapshot.winner);
    }

    // Timer
    if (typeof snapshot.timeRemaining === "number") {
        setTimer(snapshot.timeRemaining);
    }

    // Players
    const me = snapshot.players.find((p) => p.id === myPlayerId);
    if (!me) return;

    // Position
    setPlayerPosition(me.x, me.y);

    // HUD
    setLives(me.lives);
    setScore(me.score);
}
*/