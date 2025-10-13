import { MinHeap } from '../utils/heap';

/**
 * A* shortest path algorithm
 * Time: O(E log V), Space: O(V)
 * Uses Manhattan distance heuristic for grid graphs
 */
export function aStar(graph, startX, startY, targetX, targetY) {
  const startTime = performance.now();
  const startKey = graph.nodeKey(startX, startY);
  const targetKey = graph.nodeKey(targetX, targetY);
  
  // Manhattan distance heuristic
  const heuristic = (x, y) => {
    return Math.abs(x - targetX) + Math.abs(y - targetY);
  };
  
  const gScore = new Map(); // Cost from start to node
  const fScore = new Map(); // gScore + heuristic
  const previous = new Map();
  const visited = new Set();
  const stepsLog = [];
  
  gScore.set(startKey, 0);
  fScore.set(startKey, heuristic(startX, startY));
  
  const heap = new MinHeap((a, b) => a.priority - b.priority);
  heap.push({ node: startKey, priority: fScore.get(startKey) });
  
  stepsLog.push({
    type: 'init',
    node: startKey,
    gScore: 0,
    fScore: fScore.get(startKey),
  });
  
  while (!heap.isEmpty()) {
    const { node: currentKey } = heap.pop();
    
    if (visited.has(currentKey)) continue;
    
    visited.add(currentKey);
    
    const currentG = gScore.get(currentKey);
    stepsLog.push({
      type: 'visit',
      node: currentKey,
      gScore: currentG,
      fScore: fScore.get(currentKey),
    });
    
    // Early exit if target reached
    if (currentKey === targetKey) break;
    
    const current = graph.parseNode(currentKey);
    const neighbors = graph.getNeighbors(current.x, current.y);
    
    for (const neighbor of neighbors) {
      const neighborKey = graph.nodeKey(neighbor.x, neighbor.y);
      
      if (visited.has(neighborKey)) continue;
      
      const tentativeG = currentG + neighbor.weight;
      const oldG = gScore.get(neighborKey) ?? Infinity;
      
      if (tentativeG < oldG) {
        gScore.set(neighborKey, tentativeG);
        const h = heuristic(neighbor.x, neighbor.y);
        const f = tentativeG + h;
        fScore.set(neighborKey, f);
        previous.set(neighborKey, currentKey);
        
        heap.push({ node: neighborKey, priority: f });
        
        stepsLog.push({
          type: 'update',
          node: neighborKey,
          gScore: tentativeG,
          fScore: f,
          heuristic: h,
          from: currentKey,
        });
      }
    }
  }
  
  // Reconstruct path
  const path = [];
  let current = targetKey;
  
  if (previous.has(targetKey) || targetKey === startKey) {
    while (current) {
      const node = graph.parseNode(current);
      path.unshift(node);
      current = previous.get(current);
    }
  }
  
  const endTime = performance.now();
  
  return {
    path,
    visitedSet: visited,
    stepsLog,
    gScore,
    fScore,
    planningTime: endTime - startTime,
    pathCost: gScore.get(targetKey) ?? Infinity,
  };
}
