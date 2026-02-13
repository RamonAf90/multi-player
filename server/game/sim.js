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

    for (const player of state.players) {
        if (!player.alive) continue;

        // cooldown handling
        if (player.moveCooldown > 0) {
            player.moveCooldown -= dt;
        }

        //movement
        //console.log("Trying move:", player.id, player.input.move, player.moveCooldown);
        if (player.moveCooldown <= 0 && player.input.move) {
            console.log("here");
            movePlayer(state, player, player.input.move);
            console.log("SERVER MOVED: ", player.id, player.x, player.y, "input:", player.input.move);
            player.moveCooldown = 0.15; // 150 ms per step
        }

        // bomb placement
        if (player.input.placeBomb) {
            tryPlaceBomb(state, player);
            player.input.placeBomb = false;
        }
    }

    updateBombs(state, dt);
    updateTimer(state, dt);
    updateWinCondition(state);
}

export function getSnapshot(state, viewerId) {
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
        explosions: state.explosions.flatMap(e => e.cells),
        grid: state.grid.cells,
        winner: state.winner,
        you: viewerId
    };
}

export function applyPlayerInput(state, input) {
    if (state.phase !== "running") return;
    
    //console.log("input: ", input);
    const { playerId, move, placeBomb } = input;
    
    //console.log("APPLY INPUT:", playerId, input);
    const player = state.players.find(p => p.id === playerId);
    if (!player) {
        console.log("player not found!", playerId);
        return;
    }
    if (!player.alive) {
        console.log("player not alive", playerId);
        return
    }
    //} || !player.alive) return;
    /*
    if (input.move) {
        movePlayer(state, player, input.move);
    }

    if (input.placeBomb) {
        tryPlaceBomb(state, player);
    } */

    player.input.move = input.move;
    //console.log("player.input.move:");
    //console.log(player.input.move);
    player.input.placeBomb = input.placeBomb
}





