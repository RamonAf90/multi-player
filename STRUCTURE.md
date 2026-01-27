# Project structure (skeleton)

```text
multi-player/
  .gitignore              # ignore rules (keep as-is)
  PLAN.md                 # team responsibilities + review checklist mapping (keep as-is)
  STRUCTURE.md            # this file

  client/                 # browser app (DOM-only)
    index.html            # join/lobby/game layout
    styles.css            # styles
    main.js               # client bootstrap; wiring between modules
    ui/
      join.js             # join screen logic
      lobby.js            # lobby screen logic + lead start button
      screens.js          # screen switching helpers
    game/
      input.js            # keyboard input + input sending
      hud.js              # timer + scoreboard + system messages rendering
      renderer.js         # arena rendering (players/bombs/explosions) via DOM
    assets/
      .gitkeep            # keep folder in repo

  server/                 # game server (Socket.IO + HTTP)
    index.js              # server bootstrap (serves client + socket server)
    runtime/
      gameServer.js       # orchestrates lobby + sim + menu; wires socket events
    lobby/
      lobby.js            # unique names, 2–4 players, lead selection, lobby state
    game/
      sim.js              # authoritative gameplay rules + snapshots
    menu/
      menu.js             # pause/resume/quit rules + broadcast messages

  shared/                 # shared contracts (client <-> server)
    protocol.js           # socket event names + payload conventions
    constants.js          # gameplay constants (grid size, timers, speeds)

  docs/
    .gitkeep              # keep folder in repo

```

