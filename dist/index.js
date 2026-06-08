"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require("./api");
const PriorityQueue_1 = require("./PriorityQueue");
const WEIGHTS = {
    Placement: 3,
    Result: 2,
    Event: 1,
};
async function main() {
    console.log("Starting Priority Inbox Processing...\n");
    // Fetch notifications
    const token = process.env.AUTH_TOKEN;
    const notifications = await (0, api_1.fetchNotifications)(token);
    // Filter unread notifications
    const unreadNotifications = notifications.filter(n => !n.isRead);
    // Initialize MinHeap for Top 10 Priority Notifications
    const MAX_TOP_NOTIFICATIONS = 10;
    const priorityQueue = new PriorityQueue_1.MinHeap(MAX_TOP_NOTIFICATIONS);
    console.log(`Fetched ${notifications.length} total notifications.`);
    console.log(`Found ${unreadNotifications.length} unread notifications.\n`);
    console.log(`Computing Priority Inbox (Top ${MAX_TOP_NOTIFICATIONS})...\n`);
    // Process notifications efficiently using MinHeap -> O(N log K)
    for (const notification of unreadNotifications) {
        const weight = WEIGHTS[notification.type] || 0;
        const timestamp = new Date(notification.createdAt).getTime();
        // Priority = notification weight + recency
        const scoredItem = {
            notification,
            score: weight, // Base weight
            timestamp: timestamp, // Recency
        };
        priorityQueue.insert(scoredItem);
    }
    // Retrieve Top K results
    const topNotifications = priorityQueue.getTopItems();
    console.log("=== TOP 10 PRIORITY INBOX ===");
    topNotifications.forEach((item, index) => {
        const { type, title, createdAt } = item.notification;
        const dateStr = new Date(createdAt).toLocaleString();
        console.log(`${index + 1}. [${type}] ${title} (Score: ${item.score}, Date: ${dateStr})`);
    });
    console.log("\nProcessing complete.");
}
main().catch(err => {
    console.error("An error occurred during execution:", err);
});
