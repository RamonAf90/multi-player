import { createGameState } from "./state";
import { generateGrid } from "./grid.js"
import { updateBombs } from "./bombs.js";
import { updateWinCondition, updateTimer } from "./win.js";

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

        bombs: state.bombs,
        explosions: state.explosions,
        grid: state.grid.cells,
        winner: state.winner
    };
}

 





