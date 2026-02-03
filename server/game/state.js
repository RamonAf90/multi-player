export function createGameState(players) {
    return {
        phase: "running", // lobby | running | paused | ended
        startedAt: Date.now(),
        timeLimit: 180, // seconds

        grid: {
            width: 11,
            height: 11,
            cells: [] // filled next
        },

        players: players.map((p, index) => ({
            id: p.id,
            name: p.name,

            // temp spawn -> will be improved later
            x: index === 0 ? 1 : 9,
            y: index === 0 ? 1 : 9,
            
            lives: 3,
            score: 0,
            alive: true
        })),

        bombs: [],
        explosions: [],

        winner: null
    };
}