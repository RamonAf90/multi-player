import { createGame, updateGame, getSnapshot } from "./server/game/sim.js";

// --- Step 1: Create dummy players ---
const players = [
  { id: "p1", name: "Alice" },
  { id: "p2", name: "Bob" }
];

// --- Step 2: Create game state ---
const state = createGame(players);

console.log("Initial snapshot:");
console.log(getSnapshot(state));

// --- Step 3: Simulate game updates ---
const dt = 0.1; // 100ms per tick
for (let i = 0; i < 50; i++) {
  updateGame(state, dt);

  // Example: place a bomb at player 1's position at tick 10
  if (i === 10) {
    state.bombs.push({ x: state.players[0].x, y: state.players[0].y, timer: 0 });
  }
}

// --- Step 4: Print final snapshot ---
console.log("Snapshot after 5 seconds:");
console.log(getSnapshot(state));
