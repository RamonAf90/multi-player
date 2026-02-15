# Multi-Player DOM Game

Bomberman-style multiplayer web game for 2-4 players, built with:
- Node.js + Express
- Socket.IO
- DOM rendering (no canvas)

## Run on Render.com

Live deployment: `https://multi-player-game-aq9n.onrender.com`

Quick access steps:
1. Open the URL above.
2. Enter a unique player name and click `start`.
3. Create a room (or join with a room code from another player).
4. Share the same URL + room code with other players/reviewers.
5. Once everyone is in, the lead clicks `Start Game`.

## Run Locally

### Requirements
- Node.js 20+ (or 18+ with modern browser support)
- npm

### Install
```bash
npm install
```

### Start
```bash
npm start
```

Open `http://localhost:3000`.

## Deploy to Render.com

This repo includes a Render Blueprint at `render.yaml`.

### Option A: Deploy with Blueprint (recommended)
1. Push this repo to GitHub.
2. In Render, click **New +** -> **Blueprint**.
3. Select this repository.
4. Confirm service settings and create deploy.
5. Wait for first deploy to complete.

Render will build and run the service using:
- Build command: `npm install`
- Start command: `npm start`

### Option B: Create Web Service manually
1. In Render, click **New +** -> **Web Service**.
2. Connect this repository.
3. Set:
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Deploy.

## How to Use the Hosted Game

1. Open your Render service URL (for example `https://your-service.onrender.com`) in browser tab 1.
2. Enter player name and join.
3. Create a room and copy the room code.
4. Share the same URL + room code with other players.
5. Other players open the same URL in their own browsers/computers, join with unique names, and enter room code.
6. Lead player starts game once everyone is ready.

## Notes for Render

- Render injects `PORT`; server already uses `process.env.PORT`.
- Free tier can sleep after inactivity. First request after sleep may take some time.
- Use the HTTPS Render URL when sharing with other players.