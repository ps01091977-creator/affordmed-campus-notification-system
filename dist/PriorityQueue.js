"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MinHeap = void 0;
/**
 * MinHeap implementation for maintaining Top K Notifications.
 * Keeping the *smallest* of the Top K at the root allows us to
 * easily compare incoming notifications and replace the root
 * if the incoming notification is larger.
 */
class MinHeap {
    maxSize;
    heap = [];
    constructor(maxSize) {
        this.maxSize = maxSize;
    }
    /**
     * Compares two scored notifications.
     * Returns positive if a > b (a is higher priority)
     * Returns negative if a < b (b is higher priority)
     * Returns 0 if equal.
     */
    compare(a, b) {
        if (a.score !== b.score) {
            return a.score - b.score;
        }
        // If weights are equal, the more recent one has higher priority
        return a.timestamp - b.timestamp;
    }
    parent(index) {
        return Math.floor((index - 1) / 2);
    }
    leftChild(index) {
        return 2 * index + 1;
    }
    rightChild(index) {
        return 2 * index + 2;
    }
    swap(i, j) {
        const temp = this.heap[i];
        this.heap[i] = this.heap[j];
        this.heap[j] = temp;
    }
    heapifyUp(index) {
        let currentIndex = index;
        // While not root and current is smaller than parent (for Min Heap)
        while (currentIndex > 0 &&
            this.compare(this.heap[currentIndex], this.heap[this.parent(currentIndex)]) < 0) {
            this.swap(currentIndex, this.parent(currentIndex));
            currentIndex = this.parent(currentIndex);
        }
    }
    heapifyDown(index) {
        let currentIndex = index;
        const size = this.heap.length;
        while (this.leftChild(currentIndex) < size) {
            let smallestChildIndex = this.leftChild(currentIndex);
            const right = this.rightChild(currentIndex);
            // If right child exists and is smaller than left child
            if (right < size &&
                this.compare(this.heap[right], this.heap[smallestChildIndex]) < 0) {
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
    insert(item) {
        if (this.heap.length < this.maxSize) {
            this.heap.push(item);
            this.heapifyUp(this.heap.length - 1);
        }
        else {
            // If heap is full, compare with the smallest in the Top K (the root)
            // If incoming is larger than the smallest, replace the root
            if (this.compare(item, this.heap[0]) > 0) {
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
    getTopItems() {
        // Return a sorted copy (Highest priority first)
        return [...this.heap].sort((a, b) => this.compare(b, a));
    }
}
exports.MinHeap = MinHeap;
