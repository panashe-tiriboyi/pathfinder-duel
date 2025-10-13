/**
 * Bellman-Ford shortest path algorithm
 * Time: O(VE), Space: O(V)
 * Works with negative edge weights and detects negative cycles
 */
export function bellmanFord(graph, startX, startY, targetX, targetY) {
  const startTime = performance.now();
  const startKey = graph.nodeKey(startX, startY);
  const targetKey = graph.nodeKey(targetX, targetY);
  
  const distances = new Map();
  const previous = new Map();
  const visited = new Set();
  const stepsLog = [];
  
  // Initialize distances
  const allNodes = graph.getAllNodes();
  for (const node of allNodes) {
    const key = graph.nodeKey(node.x, node.y);
    distances.set(key, Infinity);
  }
  distances.set(startKey, 0);
  
  stepsLog.push({ type: 'init', node: startKey, distance: 0 });
  
  // Relax edges V-1 times
  for (let i = 0; i < allNodes.length - 1; i++) {
    let updated = false;
    
    for (const node of allNodes) {
      const nodeKey = graph.nodeKey(node.x, node.y);
      const nodeDist = distances.get(nodeKey);
      
      if (nodeDist === Infinity) continue;
      
      visited.add(nodeKey);
      const neighbors = graph.getNeighbors(node.x, node.y);
      
      for (const neighbor of neighbors) {
        const neighborKey = graph.nodeKey(neighbor.x, neighbor.y);
        const newDist = nodeDist + neighbor.weight;
        const oldDist = distances.get(neighborKey);
        
        if (newDist < oldDist) {
          distances.set(neighborKey, newDist);
          previous.set(neighborKey, nodeKey);
          updated = true;
          
          stepsLog.push({
            type: 'update',
            node: neighborKey,
            distance: newDist,
            from: nodeKey,
            iteration: i + 1,
          });
        }
      }
    }
    
    // Early termination if no updates
    if (!updated) break;
  }
  
  // Check for negative cycles
  let hasNegativeCycle = false;
  for (const node of allNodes) {
    const nodeKey = graph.nodeKey(node.x, node.y);
    const nodeDist = distances.get(nodeKey);
    
    if (nodeDist === Infinity) continue;
    
    const neighbors = graph.getNeighbors(node.x, node.y);
    
    for (const neighbor of neighbors) {
      const neighborKey = graph.nodeKey(neighbor.x, neighbor.y);
      const newDist = nodeDist + neighbor.weight;
      
      if (newDist < distances.get(neighborKey)) {
        hasNegativeCycle = true;
        stepsLog.push({
          type: 'negative_cycle',
          node: neighborKey,
          from: nodeKey,
        });
        break;
      }
    }
    
    if (hasNegativeCycle) break;
  }
  
  // Reconstruct path
  const path = [];
  let current = targetKey;
  
  if (!hasNegativeCycle && (previous.has(targetKey) || targetKey === startKey)) {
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
    hasNegativeCycle,
  };
}
