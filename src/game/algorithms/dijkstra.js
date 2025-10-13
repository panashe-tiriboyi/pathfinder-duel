import { MinHeap } from '../utils/heap';

/**
 * Dijkstra's shortest path algorithm
 * Time: O((V + E) log V), Space: O(V)
 * Works only with non-negative edge weights
 */
export function dijkstra(graph, startX, startY, targetX, targetY) {
  const startTime = performance.now();
  const startKey = graph.nodeKey(startX, startY);
  const targetKey = graph.nodeKey(targetX, targetY);
  
  const distances = new Map();
  const previous = new Map();
  const visited = new Set();
  const stepsLog = [];
  
  // Initialize distances
  distances.set(startKey, 0);
  
  const heap = new MinHeap((a, b) => a.priority - b.priority);
  heap.push({ node: startKey, priority: 0 });
  
  stepsLog.push({ type: 'init', node: startKey, distance: 0 });
  
  while (!heap.isEmpty()) {
    const { node: currentKey, priority: currentDist } = heap.pop();
    
    if (visited.has(currentKey)) continue;
    
    visited.add(currentKey);
    stepsLog.push({ type: 'visit', node: currentKey, distance: currentDist });
    
    // Early exit if target reached
    if (currentKey === targetKey) break;
    
    const current = graph.parseNode(currentKey);
    const neighbors = graph.getNeighbors(current.x, current.y);
    
    for (const neighbor of neighbors) {
      const neighborKey = graph.nodeKey(neighbor.x, neighbor.y);
      
      if (visited.has(neighborKey)) continue;
      
      const newDist = currentDist + neighbor.weight;
      const oldDist = distances.get(neighborKey) ?? Infinity;
      
      if (newDist < oldDist) {
        distances.set(neighborKey, newDist);
        previous.set(neighborKey, currentKey);
        heap.push({ node: neighborKey, priority: newDist });
        
        stepsLog.push({
          type: 'update',
          node: neighborKey,
          distance: newDist,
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
    distances,
    planningTime: endTime - startTime,
    pathCost: distances.get(targetKey) ?? Infinity,
  };
}
