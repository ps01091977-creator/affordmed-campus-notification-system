import { ScoredNotification } from "./types";
import { Log } from "./services/logger";

/**
 * MinHeap implementation for maintaining Top K Notifications.
 * Keeping the *smallest* of the Top K at the root allows us to 
 * easily compare incoming notifications and replace the root 
 * if the incoming notification is larger.
 */
export class MinHeap {
  private heap: ScoredNotification[] = [];

  constructor(private maxSize: number) {}

  /**
   * Compares two scored notifications.
   * Returns positive if a > b (a is higher priority)
   * Returns negative if a < b (b is higher priority)
   * Returns 0 if equal.
   */
  private compare(a: ScoredNotification, b: ScoredNotification): number {
    if (a.score !== b.score) {
      return a.score - b.score;
    }
    // If weights are equal, the more recent one has higher priority
    return a.timestamp - b.timestamp;
  }

  private parent(index: number): number {
    return Math.floor((index - 1) / 2);
  }

  private leftChild(index: number): number {
    return 2 * index + 1;
  }

  private rightChild(index: number): number {
    return 2 * index + 2;
  }

  private swap(i: number, j: number) {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }

  private heapifyUp(index: number) {
    let currentIndex = index;
    // While not root and current is smaller than parent (for Min Heap)
    while (
      currentIndex > 0 &&
      this.compare(this.heap[currentIndex], this.heap[this.parent(currentIndex)]) < 0
    ) {
      this.swap(currentIndex, this.parent(currentIndex));
      currentIndex = this.parent(currentIndex);
    }
  }

  private heapifyDown(index: number) {
    let currentIndex = index;
    const size = this.heap.length;

    while (this.leftChild(currentIndex) < size) {
      let smallestChildIndex = this.leftChild(currentIndex);
      const right = this.rightChild(currentIndex);

      // If right child exists and is smaller than left child
      if (
        right < size &&
        this.compare(this.heap[right], this.heap[smallestChildIndex]) < 0
      ) {
        smallestChildIndex = right;
      }

      // If current is smaller or equal to the smallest child, we are done
      if (this.compare(this.heap[currentIndex], this.heap[smallestChildIndex]) <= 0) {
        break;
      }

      this.swap(currentIndex, smallestChildIndex);
      currentIndex = smallestChildIndex;
    }
  }

  /**
   * Inserts a new notification into the heap.
   * Complexity: O(log K) where K is maxSize.
   */
  public insert(item: ScoredNotification) {
    Log('backend', 'debug', 'service', `Heap insert called for Notification ID: ${item.notification.id}`);
    if (this.heap.length < this.maxSize) {
      this.heap.push(item);
      this.heapifyUp(this.heap.length - 1);
      Log('backend', 'debug', 'service', `Inserted into Heap (Size: ${this.heap.length})`);
    } else {
      // If heap is full, compare with the smallest in the Top K (the root)
      // If incoming is larger than the smallest, replace the root
      if (this.compare(item, this.heap[0]) > 0) {
        Log('backend', 'debug', 'service', `Heap is full. Replacing root with higher priority Notification ID: ${item.notification.id}`);
        this.heap[0] = item;
        this.heapifyDown(0);
      }
    }
  }

  /**
   * Returns the array sorted in descending order (highest priority first).
   * Note: Destroys the heap structure if we pop, so we just sort a copy.
   * Complexity: O(K log K) where K is the max size (constant time for K=10).
   */
  public getTopItems(): ScoredNotification[] {
    // Return a sorted copy (Highest priority first)
    return [...this.heap].sort((a, b) => this.compare(b, a));
  }
}
