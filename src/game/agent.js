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

  plan(graph, startX, startY, targetX, targetY, forceReplan = false) {
    const now = performance.now();
    
    // Check if replanning is needed
    if (!forceReplan && !this.shouldReplan(now)) {
      return this.getCachedResult();
    }
    
    this.lastPlanTime = now;
    let result;
    
    try {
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
      
      this.currentPath = result.path;
      this.pathIndex = 0;
      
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

  getNextMove() {
    if (this.pathIndex >= this.currentPath.length - 1) {
      return null;
    }
    
    this.pathIndex++;
    return this.currentPath[this.pathIndex];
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
