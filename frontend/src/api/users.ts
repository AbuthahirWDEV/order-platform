import type { User } from '../types';
import { getJson } from './client';

export function fetchUsers(signal?: AbortSignal): Promise<User[]> {
  return getJson<User[]>('/api/users', signal);
}
