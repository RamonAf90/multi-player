# 📌 PROJECT PLAN — Bomberman-lite (DOM-only Multiplayer)

**Team Size:** 3  
**Structure:** 3 vertical slices (Lobby, Core Gameplay, Menu/HUD+Audio) to keep work even and independent  
**Game:** Grid-based Bomberman-lite (2–4 players, real-time, non turn-based)

---

## 👥 TEAM ROLES (even split)

### Person A — Lobby & Match Lifecycle (vertical slice)
**Responsibilities**
- Join flow (URL → join screen), unique names, 2–4 players, lead player start
- Lobby state broadcasting + reconnect/disconnect handling
- Match lifecycle: lobby → running → ended (start conditions + reset)
- “Available over internet” runbook (ngrok/deploy steps) as part of the feature

**Primary files**
- `server/index.js`
- `server/runtime/gameServer.js`
- `server/lobby/lobby.js`
- `client/ui/join.js`
- `client/ui/lobby.js`
- `client/ui/screens.js`

---

### Person B — Core Gameplay Simulation (bombs, explosions, win condition) (vertical slice)
**Responsibilities**
- Authoritative gameplay rules: movement on grid, bomb placement, fuse, blast propagation
- Collision rules: walls, bombs, explosions, player hit → lives/score updates
- Timer/winner logic (score/lives tie-breaks) as part of gameplay
- State snapshot shape for rendering (players/bombs/explosions/map)

**Primary files**
- `shared/constants.js`
- `server/game/sim.js`
- (coordinates with Person A) updates to `shared/protocol.js` if new events are needed

---

### Person C — Client Play Experience (input, menu, HUD, audio) (vertical slice)
**Responsibilities**
- Keyboard controls (no long-press glitches), input sending strategy
- DOM-only rendering performance at 60 FPS (RAF loop + minimal layout thrash)
- In-game menu: pause/resume/quit (UI + server integration) + system messages display
- HUD: live scores/lives + shared timer + winner display
- Sound effects for key actions (start, place, explode, hit, win, pause/resume)

**Primary files**
- `client/index.html`
- `client/styles.css`
- `client/main.js`
- `client/game/input.js`
- `client/game/hud.js`
- `client/game/renderer.js`
- `server/menu/menu.js`
- `client/assets/*` (sounds)

---

## ✅ Review checklist mapping (from `task/testing.txt`)

### Game choice & fairness
- **The chosen game is appropriate (not words/numbers)** → **Person B** (rules/design)
- **Playable characters are equal** → **Person B**

### Multiplayer & joining
- **Supports 2/3/4 players** → **Person A**
- **Each player can see all others + actions in real-time** → **Person C** (render) + **Person B** (state shape)
- **Each player can join from their own computer (browser)** → **Person A**
- **Join from a URL/IP available from the internet** → **Person A**
- **Player can select/type a name** → **Person A**
- **Chosen name is unique** → **Person A**
- **Lead player can start when 2–4 players present** → **Person A**

### Stability & performance (60 FPS, RAF, DOM-only)
- **Runs without crashing** → **Person A** (server) + **Person C** (client)
- **Stable throughout sessions** → **Person A**
- **No dropped frames / minimum 60 FPS** → **Person C**
- **Smooth animation with proper `requestAnimationFrame`** → **Person C**
- **HTML canvas is not in use** → **Person C**

### Menu (pause/resume/quit)
- **Pause menu exists (pause/resume/quit)** → **Person C**
- **When pause/resume/quit, player name shown to others** → **Person C** (UI) + **Person A** (wiring into state)
- **No dropped frames when pausing** → **Person C**
- **RAF smooth, unaffected by pausing** → **Person C**

### Scoring / lives / winner
- **Scoring or lives system implemented** → **Person B**
- **All players can see scores/lives of all opponents** → **Person C**
- **Score/lives updates in real time** → **Person B** (state) + **Person C** (display)
- **Winner displayed at end** → **Person B** (compute) + **Person C** (display)

### Timer
- **Timer counts up/down** → **Person B** (authoritative in sim)
- **All players see the same timer** → **Person B** (authoritative) + **Person C** (display)

### Extra requirements
- **Keyboard controls smooth (no delays / long-press glitches)** → **Person C**
- **Range of sound effects** → **Person C**

### “Bonus/grade” items
- **Performs significantly beyond minimum** → **Person C**
- **Minimal lag/delay** → **Person A** (net) + **Person B** (render/input) + **Person C** (measure)
- **Visually pleasing/creative** → **Person C**
- **Gameplay enjoyable** → **Person C**
- **Additional features (power-ups/modes/etc)** → **Person C**

---

## 🧭 File ownership map (who owns what)

### Person A — Lobby slice
- `server/lobby/lobby.js` — unique names, 2–4 players, lead selection
- `shared/protocol.js` — event names/payload contracts (single owner to reduce churn)
- `client/ui/join.js` — join form UX
- `client/ui/lobby.js` — lobby list + lead start button
- `client/ui/screens.js` — screen transitions

### Person B — Gameplay slice
- `server/game/sim.js` — movement, bombs/explosions, lives/score, timer/winner
- `shared/constants.js` — gameplay constants
- (coordinates with Person A) proposes changes to `shared/protocol.js` when gameplay needs new events

### Person C — Menu/HUD/Audio slice
- `server/menu/menu.js` — pause/resume/quit behavior + messages
- `client/game/input.js` — keyboard input + input sending strategy
- `client/game/hud.js` — scoreboard/timer/winner display
- `client/game/renderer.js` — DOM rendering (60 FPS) for entities
- `client/index.html` + `client/styles.css` — menu overlay + UI polish
- `client/assets/*` — sounds

