import type { Room } from '@/features/rooms/model/room.types';

export interface FeedPageRequest {
  campaignCode: string;
  offset: number;
  limit: number;
}

export interface ParsedFeedPage {
  rooms: Room[];
  /** Number of raw items in the page, valid or not (drives paging). */
  itemCount: number;
  droppedCount: number;
  totalCount: number;
}

/** Fetches one URL and returns its parsed JSON body. Injected so paging is testable. */
export type RequestJson = (url: string, signal?: AbortSignal) => Promise<unknown>;

export interface FetchSnapshotOptions {
  campaignCode: string;
  signal?: AbortSignal;
  requestJson?: RequestJson;
  now?: () => number;
}
