import type { Notification } from '../types';
import { getJson } from './client';

export function fetchNotifications(signal?: AbortSignal): Promise<Notification[]> {
  return getJson<Notification[]>('/api/notifications', signal);
}
