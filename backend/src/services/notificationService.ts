import { Notification } from '../types';
import { getAccessToken } from './authService';
import { Log } from './logger';

/**
 * Fetches notifications from the evaluation service endpoint.
 * Uses the authService to automatically retrieve and attach the token.
 */
export async function fetchNotifications(): Promise<Notification[]> {
  const url = "http://4.224.186.213/evaluation-service/notifications";
  
  try {
    const token = await getAccessToken();
    Log('backend', 'info', 'service', 'Fetching notifications from Evaluation Server');

    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      Log('backend', 'info', 'service', 'Successfully fetched notifications');
      return Array.isArray(data) ? data : data.data;
    } else {
      Log('backend', 'error', 'service', `API Fetch Error: ${response.status} ${response.statusText}`);
      throw new Error(`Failed to fetch notifications: ${response.status}`);
    }
  } catch (error: any) {
    Log('backend', 'error', 'service', `Exception in fetchNotifications: ${error.message}`);
    throw error;
  }
}
