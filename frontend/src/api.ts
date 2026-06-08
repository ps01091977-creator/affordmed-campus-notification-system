import { logFrontendEvent } from './logger';

const API_BASE = 'http://localhost:5000/api';

export interface Notification {
  id: string;
  type: 'Placement' | 'Result' | 'Event';
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
  timestamp?: string; // used in priority response
  priorityScore?: number; // used in priority response
}

export const fetchAllNotifications = async (): Promise<Notification[]> => {
  logFrontendEvent('info', 'api', 'Fetching all notifications');
  const res = await fetch(`${API_BASE}/notifications`);
  if (!res.ok) {
    logFrontendEvent('error', 'api', 'Failed to fetch all notifications');
    throw new Error('Failed to fetch notifications');
  }
  return res.json();
};

export const fetchPriorityInbox = async (): Promise<Notification[]> => {
  logFrontendEvent('info', 'api', 'Fetching Priority Inbox notifications');
  const res = await fetch(`${API_BASE}/priority-notifications`);
  if (!res.ok) {
    logFrontendEvent('error', 'api', 'Failed to fetch priority inbox');
    throw new Error('Failed to fetch priority inbox');
  }
  return res.json();
};

export const markNotificationAsRead = async (id: string): Promise<void> => {
  logFrontendEvent('info', 'api', `Marking notification ${id} as read`);
  const res = await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PATCH' });
  if (!res.ok) {
    logFrontendEvent('error', 'api', `Failed to mark notification ${id} as read`);
    throw new Error('Failed to mark as read');
  }
};
