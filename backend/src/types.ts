export type NotificationType = "Placement" | "Result" | "Event";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string; // ISO 8601 string
}

export interface ScoredNotification {
  notification: Notification;
  score: number;
  timestamp: number;
}
