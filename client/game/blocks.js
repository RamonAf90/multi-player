const GRID_SIZE = 11;

export const CELL = {
  EMPTY: 0,
  SOLID: 1,
  DESTRUCTIBLE: 2,
};

let grid = [];

/* ---------------- Init ---------------- */

export function initBlocks() {
  grid = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(CELL.EMPTY)
  );

  generateSolidBlocks();
  generateDestructibleBlocks();
  ensureSpawnIsPlayable();
}

/* ---------------- Generators ---------------- */

function generateSolidBlocks() {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      // classic bomberman: pillars at odd,odd
      if (x % 2 === 1 && y % 2 === 1) {
        grid[y][x] = CELL.SOLID;
      }
    }
  }
}

function generateDestructibleBlocks() {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (grid[y][x] !== CELL.EMPTY) continue;

      // we'll enforce spawn safety after generation, so keep this simple
      if (Math.random() < 0.4) {
        grid[y][x] = CELL.DESTRUCTIBLE;
      }
    }
  }
}

/**
 * Guarantees that the spawn area is not a death trap.
 * We clear a small "safe zone" around (1,1) so the player can always escape.
 */
function ensureSpawnIsPlayable() {
  const safeCells = [
    // spawn
    [1, 1],

    // immediate exits (classic bomberman)
    [1, 2],
    [2, 1],

    // add a bit more breathing room so random destructibles don't trap you
    [1, 0],
    [0, 1],
    [2, 2],
    [2, 0],
    [0, 2],
  ];

  for (const [x, y] of safeCells) {
    if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) continue;
    // never override SOLID pillars, but clear destructibles
    if (grid[y][x] === CELL.DESTRUCTIBLE) grid[y][x] = CELL.EMPTY;
    if (grid[y][x] === CELL.EMPTY) continue;
    // if somehow it's SOLID (shouldn't happen for these coords), leave it
  }

  // Extra guarantee: make sure at least one of the two main exits is empty
  // (in case future changes accidentally place something there)
  if (getCell(1, 2) !== CELL.EMPTY) grid[2][1] = CELL.EMPTY;
  if (getCell(2, 1) !== CELL.EMPTY) grid[1][2] = CELL.EMPTY;
}

/* ---------------- API ---------------- */

export function getCell(x, y) {
  if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) {
    return CELL.SOLID; // treat outside as walls
  }
  return grid[y][x];
}

export function destroyBlock(x, y) {
  if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) return false;

  if (grid[y][x] === CELL.DESTRUCTIBLE) {
    grid[y][x] = CELL.EMPTY;
    return true;
  }
  return false;
}

export function getGrid() {
  return grid;
}
