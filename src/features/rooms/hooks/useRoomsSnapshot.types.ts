export interface UseRoomsSnapshotOptions {
  /** Periodic background refresh; turned off while the player covers the list. */
  autoRefresh: boolean;
  /**
   * Refetch a stale snapshot when this observer mounts (default). Screens that only read room
   * details (the player) turn it off so opening them never triggers a multi-megabyte download.
   */
  fetchOnMount?: boolean;
}
