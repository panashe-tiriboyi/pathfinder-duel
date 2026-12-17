# Pathfinder Duel

Pathfinder Duel is a small single-page app that visualizes classical pathfinding algorithms on a grid using a "snake"-style game board. It’s designed as a learning and experimentation sandbox: swap algorithms, add obstacles or weights, and observe planning differences in real time.

Built with Vite + React + TypeScript. UI primitives come from shadcn (Tailwind CSS). The pathfinding/game logic intentionally lives as framework-free JavaScript under `src/game/` so algorithms are easy to inspect and extend.

## What you’ll see
- Two agents (snakes) planning paths on a grid using A*, Dijkstra, Bellman-Ford or Floyd-Warshall.
- Visual overlays showing visited nodes during planning and the final planned path.
- Controls to place/remove obstacles, toggle weighted edges, and switch planning algorithms.

Note: this repository currently runs as computer-vs-computer by default (both snakes are AI-controlled). The UI still exposes controls and visualizations used for development and comparison.

## Quick start (local)
1. Install dependencies:

```powershell
npm i
```

2. Start the dev server (Vite):

```powershell
npm run dev
```

3. Open the app at http://localhost:3000 and watch the agents plan live.

Helpful npm scripts (see `package.json`):

- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview a production build
- `npm run lint` — run ESLint

## Key concepts & architecture

- UI (React + TypeScript):
	- `src/components/` and `src/pages/` contain UI code. Reusable UI primitives are in `src/components/ui/` (shadcn adaptations).
	- Main page: `src/pages/Index.jsx` wires the game loop and board.

- Game logic (framework-free JavaScript):
	- `src/game/graph.js` — grid → graph model. Use `graph.nodeKey(x,y)` and `graph.getNeighbors(x,y)` when programmatically working with nodes.
	- `src/game/agent.js` — orchestrates planning and caches results (Floyd-Warshall cache). Call `agent.plan(algoName, sx, sy, tx, ty)` to run algorithms consistently.
	- `src/game/algorithms/` — contains `aStar.js`, `dijkstra.js`, `bellmanFord.js`, `floydWarshall.js`. These are pure implementations and return a stable shape (see below).

Contract: Algorithm functions return an object with at least the following fields so the UI and tooling can visualize results consistently:

```json
{ "path": [{"x":0,"y":0},...], "visitedSet": {"x:y": true, ...}, "stepsLog": [...], "planningTime": 12.3, "pathCost": 42 }
```

Keep this shape if you add or replace an algorithm.

## The AI engine (intuition layer)

To make the agents safer without changing the core algorithms, there is a small heuristic wrapper at `src/game/aiEngine.js`. It:

- Calls the existing planner (via `agent.plan`) to get a primary path.
- Validates the next step for immediate collisions (walls, self, opponent).
- If the immediate step is risky, it explores a few neighbor-starting alternate plans and scores them with a lightweight "intuition" heuristic that considers nearby obstacles and opponent proximity.
- Chooses the safest candidate by combining algorithm path cost with the intuition score.

This preserves the original algorithm outputs (so visualization still receives the same `result` object) while reducing avoidable collisions with a thin decision layer.

## How to add an algorithm
1. Create a file under `src/game/algorithms/` (e.g. `myAlgo.js`).
2. Export a function with signature `(graph, sx, sy, tx, ty)` that returns the algorithm result object (see contract above).
3. Update `src/game/agent.js` if you want the algorithm selectable by name (follow existing examples).

Avoid converting these `.js` files to TypeScript without updating `tsconfig` and running the type checks — the project mixes TS and JS intentionally.

## Developer checklist (fast)
1. Install deps: `npm i`
2. Dev server: `npm run dev` → open http://localhost:3000
3. Lint: `npm run lint`
4. Build: `npm run build`

Commands (PowerShell):
```powershell
npm i
npm run dev
npm run lint
npm run build
```

## Troubleshooting
- If TypeScript reports missing global type definitions (e.g. `estree` or `json-schema`), open `tsconfig.app.json` and ensure `typeRoots` and `types` are set appropriately. The repo includes an updated `tsconfig.app.json` that limits implicit global libs.
- If the dev server exits with a non-zero code, check the console for the first error — often a syntax issue in a recently edited `.jsx`/`.js` file will stop Vite.

## Suggested next improvements (optional)
- Visualize the `decisionLog` or candidate alternate paths in `src/components/GameBoard.jsx` / `StatsPanel.jsx` to make the intuition layer observable.
- Offload heavy planning (Floyd-Warshall on large boards) to a Web Worker to keep the UI responsive.
- Add unit tests for algorithms: small graphs with deterministic expected paths.

## Where to look in the code
- `src/pages/Index.jsx` — main game loop and integration with `aiEngine` and `agent`.
- `src/components/GameBoard.jsx` — rendering of grid, paths, and visited overlays.
- `src/game/agent.js` and `src/game/graph.js` — core logic APIs used by algorithms and the UI.
- `src/game/aiEngine.js` — heuristic/intuition decision wrapper.
