import { createGameState } from "./state.js";
import { generateGrid } from "./grid.js"
import { updateBombs, tryPlaceBomb } from "./bombs.js";
import { updateWinCondition } from "./win.js";
import { movePlayer } from "./movements.js";
import { updateTimer } from "./timer.js";

export function createGame(players) {
    const state = createGameState(players);

    state.grid.cells = generateGrid(state.grid.width, state.grid.height);
    return state;
}

export function updateGame(state, dt) {
    if (state.phase !== "running") return;

    updateBombs(state, dt);
    updateTimer(state, dt);
    updateWinCondition(state);
}

export function getSnapshot(state) {
    return {
        phase: state.phase,
        timeRemaining: Math.max(
            0,
            state.timeLimit - (Date.now() - state.startedAt) / 1000
        ),

        players: state.players.map(p => ({
            id: p.id,
            name: p.name,
            x: p.x,
            y: p.y,
            lives: p.lives,
            score: p.score,
            alive: p.alive
        })),

        bombs: state.bombs.map(b => ({ ...b })),
        explosions: state.explosions.map(e => ({
            cells: e.cells,
            timer: e.timer
        })),
        grid: state.grid.cells,
        winner: state.winner
    };
}

export function applyPlayerInput(state, playerId, input) {
    if (state.phase !== "running") return;

    const player = state.players.find(p => p.id === playerId);
    if (!player || !player.alive) return;

    if (input.move) {
        movePlayer(state, player, input.move);
    }

    if (input.placeBomb) {
        tryPlaceBomb(state, player);
    }
}





