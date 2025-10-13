/**
 * Floyd-Warshall all-pairs shortest path algorithm
 * Time: O(V³), Space: O(V²)
 * Computes shortest paths between all pairs of nodes
 * Efficient for multiple queries on static graphs
 */
export function floydWarshall(graph) {
  const startTime = performance.now();
  const allNodes = graph.getAllNodes();
  const n = allNodes.length;
  
  // Create node index mapping
  const nodeIndex = new Map();
  const indexNode = new Map();
  
  allNodes.forEach((node, i) => {
    const key = graph.nodeKey(node.x, node.y);
    nodeIndex.set(key, i);
    indexNode.set(i, key);
  });
  
  // Initialize distance and next matrices
  const dist = Array(n).fill(null).map(() => Array(n).fill(Infinity));
  const next = Array(n).fill(null).map(() => Array(n).fill(null));
  
  // Set diagonal to 0
  for (let i = 0; i < n; i++) {
    dist[i][i] = 0;
    next[i][i] = i;
  }
  
  // Initialize with direct edges
  for (const node of allNodes) {
    const nodeKey = graph.nodeKey(node.x, node.y);
    const i = nodeIndex.get(nodeKey);
    const neighbors = graph.getNeighbors(node.x, node.y);
    
    for (const neighbor of neighbors) {
      const neighborKey = graph.nodeKey(neighbor.x, neighbor.y);
      const j = nodeIndex.get(neighborKey);
      dist[i][j] = neighbor.weight;
      next[i][j] = j;
    }
  }
  
  // Floyd-Warshall triple loop
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          next[i][j] = next[i][k];
        }
      }
    }
  }
  
  const endTime = performance.now();
  
  return {
    dist,
    next,
    nodeIndex,
    indexNode,
    planningTime: endTime - startTime,
  };
}

/**
 * Extract path from Floyd-Warshall result
 */
export function getPathFromFloydWarshall(graph, fwResult, startX, startY, targetX, targetY) {
  const startKey = graph.nodeKey(startX, startY);
  const targetKey = graph.nodeKey(targetX, targetY);
  
  const startIdx = fwResult.nodeIndex.get(startKey);
  const targetIdx = fwResult.nodeIndex.get(targetKey);
  
  if (startIdx === undefined || targetIdx === undefined) {
    return { path: [], pathCost: Infinity };
  }
  
  const pathCost = fwResult.dist[startIdx][targetIdx];
  
  if (pathCost === Infinity) {
    return { path: [], pathCost: Infinity };
  }
  
  const path = [];
  let current = startIdx;
  
  while (current !== targetIdx) {
    const key = fwResult.indexNode.get(current);
    const node = graph.parseNode(key);
    path.push(node);
    current = fwResult.next[current][targetIdx];
  }
  
  const targetNode = graph.parseNode(fwResult.indexNode.get(targetIdx));
  path.push(targetNode);
  
  return { path, pathCost };
}
