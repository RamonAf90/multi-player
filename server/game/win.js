export function updateWinCondition(state) {
    if (state.phase !== "running") return;

    const alive = state.players.filter(p => p.alive);
    console.log(alive)

    // One survivor -> winner
    if (alive.length === 1) {
        state.phase = "ended";
        state.winner = alive[0].name;
        return;
    }

    // No survivors -> draw
    if (alive.length === 0) {
        state.phase = "ended";
        state.winner = null;
    }
}