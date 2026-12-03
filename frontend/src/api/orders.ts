import type { CreateOrderRequest, Order } from '../types';
import { getJson, postJson } from './client';

export function fetchOrders(signal?: AbortSignal): Promise<Order[]> {
  return getJson<Order[]>('/api/orders', signal);
}

export function createOrder(request: CreateOrderRequest): Promise<Order> {
  return postJson<Order>('/api/orders', request);
}
