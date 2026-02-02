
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
}

/* ---------------- Generators ---------------- */

function generateSolidBlocks() {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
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

      // keep spawn area clear
      if (
        (x === 1 && y === 1) ||
        (x === 1 && y === 2) ||
        (x === 2 && y === 1)
      )
        continue;

      if (Math.random() < 0.4) {
        grid[y][x] = CELL.DESTRUCTIBLE;
      }
    }
  }
}

/* ---------------- API ---------------- */

export function getCell(x, y) {
  if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) {
    return CELL.SOLID;
  }
  return grid[y][x];
}

export function destroyBlock(x, y) {
  if (grid[y][x] === CELL.DESTRUCTIBLE) {
    grid[y][x] = CELL.EMPTY;
    return true;
  }
  return false;
}

export function getGrid() {
  return grid;
}
