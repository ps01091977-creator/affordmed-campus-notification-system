"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchNotifications = fetchNotifications;
/**
 * Fetches notifications from the evaluation service endpoint.
 * Since an authorization token is required but not provided in the evaluation prompt,
 * this function accepts a token and falls back to a locally generated mock array
 * if fetching fails or no token is provided, to ensure the Priority Queue
 * logic can still be demonstrated and verified.
 */
async function fetchNotifications(token) {
    const url = "http://4.224.186.213/evaluation-service/notifications";
    if (token) {
        try {
            const response = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                // Assuming the response is an array of notifications or contains a data array
                return Array.isArray(data) ? data : data.data;
            }
            else {
                console.warn(`⚠️ Failed to fetch from API (${response.status}). Falling back to mock data.`);
            }
        }
        catch (error) {
            console.warn("⚠️ Network error while fetching from API. Falling back to mock data.");
        }
    }
    else {
        console.warn("⚠️ No AUTH_TOKEN provided. Falling back to mock data to demonstrate functionality.");
    }
    // Fallback mock data to demonstrate the system
    return generateMockNotifications();
}
function generateMockNotifications() {
    const notifications = [];
    const types = ["Placement", "Result", "Event"];
    // Generate 25 random mock notifications
    for (let i = 1; i <= 25; i++) {
        const type = types[Math.floor(Math.random() * types.length)];
        // Random past dates within the last 30 days
        const randomDate = new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000));
        notifications.push({
            id: `uuid-${i}`,
            type: type,
            title: `Mock ${type} Notification ${i}`,
            message: `This is an auto-generated ${type} notification for testing purposes.`,
            // Approximately 80% unread
            isRead: Math.random() > 0.8,
            createdAt: randomDate.toISOString()
        });
    }
    return notifications;
}
