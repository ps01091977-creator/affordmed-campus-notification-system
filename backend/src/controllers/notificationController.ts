import { Request, Response } from 'express';
import { fetchNotifications } from '../services/notificationService';
import NotificationState from '../models/NotificationState';
import { MinHeap } from '../PriorityQueue';
import { NotificationType, ScoredNotification } from '../types';
import { Log } from '../services/logger';

const WEIGHTS: Record<NotificationType, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

// Helper to merge local read state with remote data
async function getMergedNotifications() {
  const rawNotifications = await fetchNotifications();
  
  // Fetch local states
  const localStates = await NotificationState.find();
  const readSet = new Set(localStates.filter(s => s.isRead).map(s => s.notificationId));

  // Merge
  return rawNotifications.map(n => ({
    ...n,
    isRead: readSet.has(n.id) || n.isRead // If marked read locally or from remote
  }));
}

export const getAllNotifications = async (req: Request, res: Response) => {
  try {
    const merged = await getMergedNotifications();
    res.json(merged);
  } catch (error) {
    Log('backend', 'error', 'controller', 'Failed to fetch all notifications');
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

export const getPriorityInbox = async (req: Request, res: Response) => {
  try {
    Log('backend', 'info', 'controller', 'Computing Priority Inbox');
    const merged = await getMergedNotifications();
    const unreadNotifications = merged.filter(n => !n.isRead);

    const MAX_TOP_NOTIFICATIONS = 10;
    const priorityQueue = new MinHeap(MAX_TOP_NOTIFICATIONS);

    for (const notification of unreadNotifications) {
      const weight = WEIGHTS[notification.type] || 0;
      const timestamp = new Date(notification.createdAt).getTime();

      const scoredItem: ScoredNotification = {
        notification,
        score: weight,
        timestamp: timestamp,
      };

      priorityQueue.insert(scoredItem);
    }

    const topItems = priorityQueue.getTopItems();
    
    // Map to specific structure required by PDF
    const responsePayload = topItems.map(item => ({
      id: item.notification.id,
      type: item.notification.type,
      message: item.notification.message,
      timestamp: item.notification.createdAt,
      priorityScore: item.score // The type-based priority weight
    }));

    Log('backend', 'info', 'controller', `Successfully returned ${responsePayload.length} top notifications`);
    res.json(responsePayload);
  } catch (error) {
    Log('backend', 'error', 'controller', 'Failed to compute Priority Inbox');
    res.status(500).json({ error: 'Failed to compute Priority Inbox' });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Upsert local state to true
    await NotificationState.findOneAndUpdate(
      { notificationId: id },
      { isRead: true },
      { upsert: true, new: true }
    );

    Log('backend', 'info', 'controller', `Marked notification ${id} as read locally`);
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    Log('backend', 'error', 'controller', 'Failed to mark notification as read');
    res.status(500).json({ error: 'Failed to update status' });
  }
};
