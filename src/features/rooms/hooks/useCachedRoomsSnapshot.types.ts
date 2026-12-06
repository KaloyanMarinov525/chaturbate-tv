import type { FeedErrorData } from '@/features/rooms/api/feedError.types';
import type { RoomsSnapshot } from '@/features/rooms/model/room.types';

export interface CachedRoomsSnapshot {
  data: RoomsSnapshot | undefined;
  /** The last failure (kept while older data is still shown), or null. */
  error: FeedErrorData | null;
  isError: boolean;
  /** A download is running, the first one or a refresh. */
  isFetching: boolean;
  /** No data yet and no error: still loading (or not requested yet). */
  isPending: boolean;
  /** Fetches again now (Retry, Refresh); joins a download already in flight. */
  refetch: () => void;
}
