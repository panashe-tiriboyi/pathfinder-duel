/**
 * MinHeap (Priority Queue) implementation for Dijkstra and A*
 * Supports custom comparator and priority updates
 */
export class MinHeap {
  constructor(comparator = (a, b) => a.priority - b.priority) {
    this.heap = [];
    this.comparator = comparator;
  }

  size() {
    return this.heap.length;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  peek() {
    return this.heap[0];
  }

  push(item) {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  pop() {
    if (this.isEmpty()) return null;
    
    const top = this.heap[0];
    const bottom = this.heap.pop();
    
    if (!this.isEmpty()) {
      this.heap[0] = bottom;
      this.bubbleDown(0);
    }
    
    return top;
  }

  bubbleUp(index) {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      
      if (this.comparator(this.heap[index], this.heap[parentIndex]) >= 0) {
        break;
      }
      
      [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
      index = parentIndex;
    }
  }

  bubbleDown(index) {
    while (true) {
      let minIndex = index;
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;
      
      if (
        leftChild < this.heap.length &&
        this.comparator(this.heap[leftChild], this.heap[minIndex]) < 0
      ) {
        minIndex = leftChild;
      }
      
      if (
        rightChild < this.heap.length &&
        this.comparator(this.heap[rightChild], this.heap[minIndex]) < 0
      ) {
        minIndex = rightChild;
      }
      
      if (minIndex === index) break;
      
      [this.heap[index], this.heap[minIndex]] = [this.heap[minIndex], this.heap[index]];
      index = minIndex;
    }
  }

  toArray() {
    return [...this.heap];
  }
}
