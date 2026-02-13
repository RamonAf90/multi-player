//import { CELL, getGrid } from "./blocks.js";
import { CELL } from "../../shared/constants.js";
import { setLives, setScore, setTimer } from "./hud.js";
import { playSound } from "./sound.js";
//import { placeBombClient, renderExplosionClient } from "./bomb.js";

const GRID_SIZE = 11;
const CELL_SIZE = 40;

let gameRoot;
let gridEl;
// let playerEl; snapshot handles this
// let bombEl = null; server handles this

// map: "x,y" -> block element
const blockElements = new Map();

// map: playerId -> player element
const playerElements = new Map();

// map: "x,y" -> bomb element
const bombElements = new Map();

/* ---------------- Init ---------------- */

export function initDOMRenderer() {
  gameRoot = document.getElementById("game-root");
  if (!gameRoot) throw new Error("game-root not found");

  gameRoot.innerHTML = "";
  blockElements.clear();

  gridEl = document.createElement("div");
  gridEl.id = "game-grid";
  gridEl.style.width = `${GRID_SIZE * CELL_SIZE}px`;
  gridEl.style.height = `${GRID_SIZE * CELL_SIZE}px`;

  gameRoot.appendChild(gridEl);

  createGridCells();
  // renderBlocks();
  //createPlayer();
}

/* ---------------- Grid ---------------- */
// creates empty DOM cells for visual grid
function createGridCells() {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = document.createElement("div");
      cell.className = "grid-cell";
      cell.style.left = `${x * CELL_SIZE}px`;
      cell.style.top = `${y * CELL_SIZE}px`;
      gridEl.appendChild(cell);
    }
  }
}

/* ---------------- Blocks ---------------- */

function renderBlocks(grid) {
  // grid comes from snapshot.grid
  blockElements.clear();

  //const grid = getGrid();

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const type = grid[y][x];
      if (type === CELL.EMPTY) continue;

      const block = document.createElement("div");
      block.classList.add("block");

      if (type === CELL.SOLID) block.classList.add("solid");
      if (type === CELL.DESTRUCTIBLE) block.classList.add("destructible");

      block.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

      gridEl.appendChild(block);
      blockElements.set(`${x},${y}`, block);
    }
  }
}

/**
 * Remove a destructible block from DOM (after explosion)
 */
export function removeBlock(x, y) {
  console.log("remove block called")
  console.log("REMOVE BLOCK:", x, y, "map has:", [...blockElements.keys()]);
  const key = `${x},${y}`;
  const el = blockElements.get(key);
  if (!el) return;

  el.remove();
  blockElements.delete(key);
}

/* ---------------- Player ---------------- */
/* server handles this

function createPlayer(color = "green") {
  playerEl = document.createElement("div");
  playerEl.className = `player ${color}`;

  fetch("./assets/player/player.svg")
    .then(res => res.text())
    .then(svg => {
      playerEl.innerHTML = svg;
    });

  gridEl.appendChild(playerEl);
  setPlayerPosition(0, 0);
}

export function setPlayerPosition(x, y) {
  if (!playerEl) return;
  playerEl.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;
}
*/
/* ---------------- Bomb ---------------- */

/* no used anymore, server connected function below
export function placeBomb(x, y) {
  if (bombEl) return;

  bombEl = document.createElement("div");
  bombEl.id = "bomb";
  bombEl.textContent = "💣";
  bombEl.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

  gridEl.appendChild(bombEl);
}

export function explodeBomb() {
  if (!bombEl) return;
  bombEl.remove();
  bombEl = null;
}

export function hasBomb() {
  return bombEl !== null;
}
*/

// New bomb functions -> connected to server logic
export function placeBombClient(x, y) {
  const key = `${x},${y}`;
  if (bombElements.has(key)) return; // already exists

  const el = document.createElement("div");
  el.className = "bomb";
  el.textContent = "💣";
  el.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

  gridEl.appendChild(el);
  bombElements.set(key, el);

  playSound("bomb_place");
}

export function removeBombClient(x, y) {
  const key = `${x},${y}`;
  const el = bombElements.get(key);
  if (!el) return;

  el.remove();
  bombElements.delete(key);
}

//const activeExplosionCells = new Set(); // x,y
const explosionElements = new Map();
export function renderExplosionClient(cells, durationMs = 300) {
  for (const { x, y } of cells) {
    const key = `${x},${y}`;
    if (explosionElements.has(key)) continue;

    const wrapper = document.createElement("div");
    wrapper.style.position = "absolute";
    wrapper.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

    const el = document.createElement("div");
    el.className = "explosion";

    wrapper.appendChild(el);
    gridEl.appendChild(wrapper);
    explosionElements.set(key, wrapper);

    setTimeout(() => {
      wrapper.remove();
      explosionElements.delete(key);
    }, durationMs);
  }
}
/*
export function renderExplosionClient(cells, durationMs = 300) {
  if (!gridEl || !cells?.length) return;

  playSound("bomb_explode");

  const explosionEls = [];

  for (const { x, y } of cells) {
    if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) continue;

    const wrapper = document.createElement("div");
    wrapper.style.position = "absolute";
    wrapper.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

    const el = document.createElement("div");
    el.className = "explosion";

    wrapper.appendChild(el);
    gridEl.appendChild(wrapper);
    explosionEls.push(wrapper);

    // remove any bomb at this cell
    removeBombClient(x, y);
  }

  // remove explosion visuals after duration
  setTimeout(() => {
    explosionEls.forEach(el => el.remove());
  }, durationMs);
}
*/



/* ---------------- Explosion ---------------- */
/* not used anymore, server connected explosion function above
/**
 * Render explosion based on exact explosion cells.
 * @param {{x:number,y:number}[]} explosionCells
 * @param {number} durationMs
 */
/*
export function renderExplosion(explosionCells, durationMs = 300) {
  if (!gridEl) return;

  const explosionEls = [];

  for (const { x, y } of explosionCells) {
    if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) continue;
    explosionEls.push(createExplosionCell(x, y));
  }

  explosionEls.forEach((el) => gridEl.appendChild(el));

  setTimeout(() => {
    explosionEls.forEach((el) => el.remove());
  }, durationMs);
}

function createExplosionCell(x, y) {
  const wrapper = document.createElement("div");
  wrapper.style.position = "absolute";
  wrapper.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

  const el = document.createElement("div");
  el.className = "explosion";

  wrapper.appendChild(el);
  return wrapper;
}

export function setPlayerMoving(isMoving) {
  if (!playerEl) return;
  playerEl.classList.toggle("moving", isMoving);
}
*/


/**
 * Render the full game snapshot from the server
 * @param {Object} snapshot - from sim.getSnapshot()
 */
export function renderSnapshot(snapshot) {
  if (!gridEl) return;

  /** ---------------- Blocks ---------------- **/
  // Only render blocks once (they don’t move)
  if (snapshot.grid && blockElements.size === 0) {
    snapshot.grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell === CELL.EMPTY) return;

        const el = document.createElement("div");
        el.className = "block";
        el.classList.add(cell === CELL.SOLID ? "solid" : "destructible");
        el.style.position = "absolute";
        el.style.width = `${CELL_SIZE}px`;
        el.style.height = `${CELL_SIZE}px`;
        el.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

        gridEl.appendChild(el);
        blockElements.set(`${x},${y}`, el);
      });
    });
  }

  /** ---------------- Players ---------------- **/
  snapshot.players.forEach(p => {
    let el = playerElements.get(p.id);

    if (!el) {
      // create player element once
      el = document.createElement("div");
      el.className = "player";
      el.style.position = "absolute";
      el.style.width = `${CELL_SIZE}px`;
      el.style.height = `${CELL_SIZE}px`;
      //el.style.backgroundColor = "red"; // temporary color, replace with SVG if needed
      // Assign color class based on player id
      const colors = ["red", "blue", "green", "yellow"];
      const color = colors[p.id.charCodeAt(0) % colors.length];
      el.classList.add(color);

      gridEl.appendChild(el);
      playerElements.set(p.id, el);

      // fetch SVG once and insert it
      fetch("./assets/player/player.svg")
        .then(res => res.text())
        .then(svg => {
          el.innerHTML = svg;
        })
        .catch(err => {
          console.error("Failed to load player SVG:", err);
          el.style.backgroundColor = "red"; // fallback
        });
    }

    // update player position
    el.style.transform = `translate(${p.x * CELL_SIZE}px, ${p.y * CELL_SIZE}px)`;
  });

  // remove players no longer present
  for (const [id, el] of playerElements.entries()) {
    if (!snapshot.players.some(p => p.id === id)) {
      el.remove();
      playerElements.delete(id);
    }
  }

  /** ---------------- Bombs ---------------- **/
  const currentBombKeys = new Set();
  snapshot.bombs.forEach(b => {
    const key = `${b.x},${b.y}`;
    currentBombKeys.add(key);

    if (!bombElements.has(key)) {
      // create bomb
      const el = document.createElement("div");
      el.className = "bomb";
      el.textContent = "💣";
      el.style.position = "absolute";
      el.style.width = `${CELL_SIZE}px`;
      el.style.height = `${CELL_SIZE}px`;
      el.style.transform = `translate(${b.x * CELL_SIZE}px, ${b.y * CELL_SIZE}px)`;

      gridEl.appendChild(el);
      bombElements.set(key, el);

      playSound("bomb_place");
    }
  });

  // remove bombs that no longer exist
  for (const key of bombElements.keys()) {
    if (!currentBombKeys.has(key)) {
      const [x, y] = key.split(",").map(Number);
      const el = bombElements.get(key);
      if (el) el.remove();
      bombElements.delete(key);
    }
  }

  /** ---------------- Explosions ---------------- **/
  if (snapshot.explosions && snapshot.explosions.length > 0) {
  renderExplosionClient(snapshot.explosions);

  snapshot.explosions.forEach(({ x, y }) => {
    removeBlock(x, y);
  });
}

  /*
  if (snapshot.explosions) {
    console.log("explosion!")
    snapshot.explosions.forEach(({ x, y }) => {
      console.log("for loop");
      const key = `${x},${y}`;
      if (activeExplosionCells.has(key)) {
        console.log("return called")
        return;
      } 

      activeExplosionCells.add(key);

      renderExplosionClient([{ x, y }]);

      // remove destructible block visually
      removeBlock(x, y);

      // cleanup after animation
      setTimeout(() => {
        activeExplosionCells.delete(key);
      }, 300);
    });
  }
    */

  /** ---------------- HUD ---------------- **/
  if (snapshot.players) {
    const me = snapshot.players.find(p => p.id === snapshot.you);
    if (me) {
      setLives(me.lives);
      setScore(me.score);
    }
  }

  if (snapshot.timeRemaining !== undefined) {
    setTimer(snapshot.timeRemaining);
  }
}
/*
export function renderSnapshot(snapshot) {
  if (!gridEl) return;

    // only render blocks ONCE 
  if (snapshot.grid && blockElements.size === 0) {
    snapshot.grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell === CELL.EMPTY) return;

        const el = document.createElement("div");
        el.className = `block ${cell === CELL.SOLID ? "solid" : "destructible"}`;
        el.style.position = "absolute";
        el.style.width = `${CELL_SIZE}px`;
        el.style.height = `${CELL_SIZE}px`;
        el.style.transform = `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;

        gridEl.appendChild(el);
        blockElements.set(`${x},${y}`, el);
      });
    });
  }

  // players: create if not exists, then only update position
  snapshot.players.forEach(p => {
    let el = playerElements.get(p.id);

    if (!el) {
      // create element once
      el = document.createElement("div");
      el.className = "player";
      el.style.position = "absolute";
      el.style.width = `${CELL_SIZE}px`;
      el.style.height = `${CELL_SIZE}px`;
      el.style.backgroundColor = "red"; // temp

      gridEl.appendChild(el);
      playerElements.set(p.id, el);
    }
    el.style.transform = `translate(${p.x * CELL_SIZE}px, ${p.y * CELL_SIZE}px)`;
  });

  // remove players no longer present
  for (const [id, el] of playerElements.entries()) {
    if (!snapshot.players.some(p => p.id === id)) {
      el.remove();
      playerElements.delete(id);
    }
  }

  // handle bombs
  if (snapshot.bombs) {
    const currentBombKeys = new Set();

    snapshot.bombs.forEach(b => {
      const key = `${b.x},${b.y}`;
      currentBombKeys.add(key);

      if (!bombElements.has(key)) {
        placeBombClient(b.x, b.y);
      }
    });

    // remove bombs that no longer exist
    for (const key of bombElements.keys()) {
      if (!currentBombKeys.has(key)) {
        const [x, y] = key.split(",").map(Number);
        removeBombClient(x, y);
      }
    }
  }

  // handle explosions
  if (snapshot.explosions) {
    renderExplosionClient(snapshot.explosions);
  }

  // HUD

}
*/
/* OLD LAGGY VERSION
export function renderSnapshot(snapshot) {
  if (!gridEl) return;

  // Render the grid
  if (snapshot.grid) {
    renderBlocks(snapshot.grid);
  }

  // Render all players
  if (snapshot.players) {
    snapshot.players.forEach(p => {
      let el = playerElements.get(p.id);

      // Create player element if it doesn't exist
      if (!el) {
        el = document.createElement("div");
        el.className = "player";

        // Assign color based on player id hash
        const colors = ["green", "blue", "red", "yellow"];
        const color = colors[p.id.charCodeAt(0) % colors.length];
        el.classList.add(color);

        fetch("./assets/player/player.svg")
        .then(res => res.text())
        .then(svg => {
          el.innerHTML = svg;
        });
      }

      playerElements.set(p.id, el);
      gridEl.appendChild(el);

      // update position
      el.style.transform = `translate(${p.x * CELL_SIZE}px, ${p.y * CELL_SIZE}px)`;
    });
  }

  // Remove players that no longer exist
  for (const [id, el] of playerElements.entries()) {
    if (!snapshot.players.some(p => p.id === id)) {
      el.remove();
      playerElements.delete(id);
    }
  }

  // Render bombs
  const currentBombKeys = new Set();
  if (snapshot.bombs) {
    snapshot.bombs.forEach(b => {
      const key = `${b.x}, ${b.y}`;
      currentBombKeys.add(key);
      if(!bombElements.has(key)) placeBombClient(b.x, b.y);
    });
  }

  // Remove bombs that no longer exist in snapshot
  for (const key of bombElements.keys()) {
    if (!currentBombKeys.has(key)) {
      const [x, y] = key.split(",").map(Number);
      removeBombClient(x, y);
    }
  }

  // Render explosions
  if (snapshot.explosions) {
    renderExplosionClient(snapshot.explosions);
  }

  if (snapshot.players) {
    const me = snapshot.players.find(p => p.id === snapshot.you);
    if (me) {
      setLives(me.lives);
      setScore(me.score)
    }
  }

  if (snapshot.timeRemaining !== undefined) {
    setTimer(snapshot.timeRemaining);
  }
}
 */

export function resetRenderer() {
  // remove all player elements
  playerElements.forEach(el => el.remove());
  playerElements.clear();

  // remove all bombs
  bombElements.forEach(el => el.remove());
  bombElements.clear();
}
 