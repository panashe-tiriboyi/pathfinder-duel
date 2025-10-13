/**
 * Graph model for the game grid
 * Converts 2D grid to graph representation with weighted edges
 */

export class Graph {
  constructor(width, height, allowNegativeWeights = false) {
    this.width = width;
    this.height = height;
    this.allowNegativeWeights = allowNegativeWeights;
    this.obstacles = new Set();
    this.weights = new Map(); // edge weights (default 1)
  }

  nodeKey(x, y) {
    return `${x},${y}`;
  }

  parseNode(key) {
    const [x, y] = key.split(',').map(Number);
    return { x, y };
  }

  isValid(x, y) {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  isObstacle(x, y) {
    return this.obstacles.has(this.nodeKey(x, y));
  }

  addObstacle(x, y) {
    this.obstacles.add(this.nodeKey(x, y));
  }

  removeObstacle(x, y) {
    this.obstacles.delete(this.nodeKey(x, y));
  }

  setEdgeWeight(x1, y1, x2, y2, weight) {
    const key = `${this.nodeKey(x1, y1)}->${this.nodeKey(x2, y2)}`;
    this.weights.set(key, weight);
  }

  getEdgeWeight(x1, y1, x2, y2) {
    const key = `${this.nodeKey(x1, y1)}->${this.nodeKey(x2, y2)}`;
    return this.weights.get(key) || 1;
  }

  getNeighbors(x, y) {
    const directions = [
      { dx: 0, dy: -1 }, // up
      { dx: 1, dy: 0 },  // right
      { dx: 0, dy: 1 },  // down
      { dx: -1, dy: 0 }, // left
    ];

    const neighbors = [];
    
    for (const { dx, dy } of directions) {
      const nx = x + dx;
      const ny = y + dy;
      
      if (this.isValid(nx, ny) && !this.isObstacle(nx, ny)) {
        neighbors.push({
          x: nx,
          y: ny,
          weight: this.getEdgeWeight(x, y, nx, ny),
        });
      }
    }
    
    return neighbors;
  }

  getAllNodes() {
    const nodes = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (!this.isObstacle(x, y)) {
          nodes.push({ x, y });
        }
      }
    }
    return nodes;
  }

  getNodeCount() {
    return this.width * this.height - this.obstacles.size;
  }

  generateRandomWeights(min = 1, max = 5) {
    const nodes = this.getAllNodes();
    
    for (const node of nodes) {
      const neighbors = this.getNeighbors(node.x, node.y);
      
      for (const neighbor of neighbors) {
        let weight = Math.floor(Math.random() * (max - min + 1)) + min;
        
        if (this.allowNegativeWeights && Math.random() < 0.1) {
          weight = -weight;
        }
        
        this.setEdgeWeight(node.x, node.y, neighbor.x, neighbor.y, weight);
      }
    }
  }

  clear() {
    this.obstacles.clear();
    this.weights.clear();
  }
}
