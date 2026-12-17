import { dijkstra } from './algorithms/dijkstra';
import { bellmanFord } from './algorithms/bellmanFord';
import { floydWarshall, getPathFromFloydWarshall } from './algorithms/floydWarshall';
import { aStar } from './algorithms/aStar';

/**
 * CPU Agent that uses pathfinding algorithms to navigate
 */
export class Agent {
  constructor(algorithm = 'dijkstra') {
    this.algorithm = algorithm;
    this.currentPath = [];
    this.pathIndex = 0;
    this.floydWarshallCache = null;
    this.lastPlanTime = 0;
    this.planInterval = 500; // ms between replans
    // Tracking for adaptive replanning and progress
    this.lastTarget = null;
    this.lastStart = null;
    this.lastDistance = Infinity;
    this.stuckCounter = 0;
    this.lastGraphFingerprint = null;
  }

  setAlgorithm(algorithm) {
    this.algorithm = algorithm;
    this.currentPath = [];
    this.pathIndex = 0;
    
    // Clear Floyd-Warshall cache when switching algorithms
    if (algorithm !== 'floyd-warshall') {
      this.floydWarshallCache = null;
    }
  }

  setPlanInterval(interval) {
    this.planInterval = interval;
  }

  shouldReplan(currentTime) {
    return currentTime - this.lastPlanTime >= this.planInterval;
  }

  // Simple fingerprint to detect graph topology changes that should invalidate caches
  fingerprintGraph(graph) {
    // Lightweight fingerprint: dimensions + obstacle count + weights count
    return `${graph.width}x${graph.height}|o${graph.obstacles.size}|w${graph.weights.size}`;
  }

  // Returns true when the currently planned next step is no longer valid
  pathBlocked(graph) {
    if (!this.currentPath || this.currentPath.length === 0) return false;
    const nextIdx = Math.min(this.pathIndex + 1, this.currentPath.length - 1);
    const next = this.currentPath[nextIdx];
    if (!next) return false;
    if (!graph.isValid(next.x, next.y)) return true;
    if (graph.isObstacle(next.x, next.y)) return true;
    return false;
  }

  plan(graph, startX, startY, targetX, targetY, forceReplan = false, options = {}) {
    const now = performance.now();

    // Adaptive plan interval: replan more often when in tight space
    try {
      const freeNeighbors = graph.getNeighbors(startX, startY).length;
      // if in danger (<=1 free neighbor) be more reactive
      if (freeNeighbors <= 1) {
        this.planInterval = Math.max(100, Math.min(300, Math.floor(this.planInterval / 2)));
      } else {
        // relax interval back toward default (500)
        this.planInterval = Math.max(300, Math.min(800, this.planInterval + 10));
      }
    } catch (e) {
      // ignore if graph helpers fail
    }

    // Replan if target changed
    const targetChanged = !this.lastTarget || this.lastTarget.x !== targetX || this.lastTarget.y !== targetY;

    // Replan if path is blocked
    const blocked = this.pathBlocked(graph);

    // Progress monitoring: measure manhattan distance to target
    const distance = Math.abs(startX - targetX) + Math.abs(startY - targetY);
    if (this.lastDistance !== Infinity && distance >= this.lastDistance) {
      this.stuckCounter++;
    } else {
      this.stuckCounter = 0;
    }

    // If stuck for a few cycles, force replan
    if (this.stuckCounter > 3) {
      forceReplan = true;
    }

    // Cache fingerprint check for Floyd-Warshall
    const fingerprint = this.fingerprintGraph(graph);
    if (fingerprint !== this.lastGraphFingerprint) {
      // graph topology changed, invalidate cached floyd-warshall
      this.floydWarshallCache = null;
      this.lastGraphFingerprint = fingerprint;
      // also consider replanning immediately
      forceReplan = true;
    }

    // If not forced and not due by timer and not blocked and target unchanged, return cached
    if (!forceReplan && !blocked && !targetChanged && !this.shouldReplan(now)) {
      return this.getCachedResult();
    }

    this.lastPlanTime = now;
    let result;
    
    try {
      // Optional: temporarily penalize the opponent area if provided
      const tempAdded = [];
      if (options && options.opponentHead) {
        const oh = options.opponentHead;
        // mark immediate neighbor cells around opponent head to discourage collision
        const neigh = [ [0,-1],[1,0],[0,1],[-1,0] ];
        for (const [dx,dy] of neigh) {
          const x = oh.x + dx;
          const y = oh.y + dy;
          if (graph.isValid(x,y) && !graph.isObstacle(x,y)) {
            graph.addObstacle(x,y);
            tempAdded.push({x,y});
          }
        }
      }
      switch (this.algorithm) {
        case 'dijkstra':
          result = dijkstra(graph, startX, startY, targetX, targetY);
          break;
          
        case 'bellman-ford':
          result = bellmanFord(graph, startX, startY, targetX, targetY);
          if (result.hasNegativeCycle) {
            console.warn('Negative cycle detected, falling back to A*');
            result = aStar(graph, startX, startY, targetX, targetY);
          }
          break;
          
        case 'floyd-warshall':
          // Cache Floyd-Warshall computation
          if (!this.floydWarshallCache || forceReplan) {
            this.floydWarshallCache = floydWarshall(graph);
          }
          
          const fwPath = getPathFromFloydWarshall(
            graph,
            this.floydWarshallCache,
            startX,
            startY,
            targetX,
            targetY
          );
          
          result = {
            ...fwPath,
            visitedSet: new Set(),
            stepsLog: [],
            planningTime: this.floydWarshallCache.planningTime,
          };
          break;
          
        case 'astar':
        default:
          result = aStar(graph, startX, startY, targetX, targetY);
          break;
      }
      
      this.currentPath = result.path || [];
      this.pathIndex = 0;

      // record last known params for progress checks
      this.lastTarget = { x: targetX, y: targetY };
      this.lastStart = { x: startX, y: startY };
      this.lastDistance = Math.abs(startX - targetX) + Math.abs(startY - targetY);

      // remove any temporary obstacles we added
      if (typeof tempAdded !== 'undefined' && tempAdded.length) {
        for (const p of tempAdded) {
          try { graph.removeObstacle(p.x, p.y); } catch (e) { /* ignore */ }
        }
      }

      return result;

    } catch (error) {
      console.error('Planning failed:', error);
      return {
        path: [],
        visitedSet: new Set(),
        stepsLog: [],
        planningTime: 0,
        pathCost: Infinity,
      };
    }
  }

  getCachedResult() {
    return {
      path: this.currentPath,
      visitedSet: new Set(),
      stepsLog: [],
      planningTime: 0,
      pathCost: 0,
      cached: true,
    };
  }

  /**
   * Get the next move based on the current path. Optionally validate against the graph
   * and a set of occupied positions (array of {x,y}). If the next step is invalid, try
   * to pick a safe neighbor (local dodge) and update the currentPath accordingly.
   */
  getNextMove(graph = null, occupiedPositions = []) {
    if (this.pathIndex >= this.currentPath.length - 1) {
      return null;
    }

    const next = this.currentPath[this.pathIndex + 1];

    const isOccupied = (pos) => {
      if (!pos) return true;
      if (graph) {
        if (!graph.isValid(pos.x, pos.y)) return true;
        if (graph.isObstacle(pos.x, pos.y)) return true;
      }
      for (const p of occupiedPositions) {
        if (p.x === pos.x && p.y === pos.y) return true;
      }
      return false;
    };

    if (!isOccupied(next)) {
      this.pathIndex++;
      return next;
    }

    // try local neighbors as a dodge
    if (graph && this.lastStart) {
      const head = this.lastStart;
      const neigh = graph.getNeighbors(head.x, head.y);
      for (const n of neigh) {
        const pos = { x: n.x, y: n.y };
        if (!isOccupied(pos)) {
          // create a short fallback path: head -> pos
          this.currentPath = [ { x: head.x, y: head.y }, pos ];
          this.pathIndex = 0;
          this.pathIndex++;
          return pos;
        }
      }
    }

    // nothing safe found; return null (stall)
    return null;
  }

  hasPath() {
    return this.currentPath.length > 0;
  }

  clearPath() {
    this.currentPath = [];
    this.pathIndex = 0;
  }

  getCurrentTarget() {
    if (this.pathIndex < this.currentPath.length) {
      return this.currentPath[this.pathIndex];
    }
    return null;
  }
}
