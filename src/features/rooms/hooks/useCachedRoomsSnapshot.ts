import { useRoomsSnapshot } from './useRoomsSnapshot';

/**
 * Read-only view of the rooms snapshot for everything except the screen that keeps it fresh
 * (Home): the same cache, but it never starts a download on its own (no fetch on mount, no
 * auto-refresh). `refetch` still works for an explicit Retry or Refresh.
 */
export function useCachedRoomsSnapshot() {
  return useRoomsSnapshot({ autoRefresh: false, fetchOnMount: false });
}
