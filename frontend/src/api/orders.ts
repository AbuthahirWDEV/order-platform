import type { Order } from '../types';
import { getJson } from './client';

export function fetchOrders(signal?: AbortSignal): Promise<Order[]> {
  return getJson<Order[]>('/api/orders', signal);
}
