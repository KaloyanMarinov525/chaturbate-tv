import { useGetRoomsSnapshotQuery } from '@/features/rooms/api/roomsApi';
import {
  ROOMS_SNAPSHOT_REFRESH_INTERVAL_MS,
  ROOMS_SNAPSHOT_STALE_SECONDS,
} from '@/features/rooms/api/roomsApi.constants';

/**
 * Keeps the room snapshot loaded for as long as the caller is mounted (Home): fetched on mount
 * when stale, and polled while `autoRefresh` is on and the app is in the foreground. Everything
 * else reads the result with `useCachedRoomsSnapshot`.
 */
export const useRoomsSnapshotRefresh = (autoRefresh: boolean): void => {
  useGetRoomsSnapshotQuery(undefined, {
    pollingInterval: autoRefresh ? ROOMS_SNAPSHOT_REFRESH_INTERVAL_MS : 0,
    skipPollingIfUnfocused: true,
    refetchOnMountOrArgChange: ROOMS_SNAPSHOT_STALE_SECONDS,
  });
};
