import type { ReactNode } from 'react';

export interface HomeHeaderStatus {
  liveRoomCount: number | null;
  fetchedAt: number | null;
  isTruncated: boolean;
  isRefreshing: boolean;
  /** First load in progress (no snapshot yet). */
  isLoading: boolean;
  /** Set when a background refresh failed but older data is still shown. */
  staleReason: string | null;
  isDemoData: boolean;
}

export interface HomeHeaderProps {
  status: HomeHeaderStatus;
  onRefresh: () => void;
  /** Rendered after Refresh (e.g. Search), so screens can add actions without changing this. */
  extraActions?: ReactNode;
  /** Give Refresh TV focus (when the screen has nothing else to focus, e.g. a config error). */
  focusRefresh?: boolean;
}
