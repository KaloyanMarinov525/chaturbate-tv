import {
  fetchWithTimeout,
  isAbortError,
  RequestTimeoutError,
} from '@/services/http/fetchWithTimeout';

import { FeedError } from './feedError';
import { mapApiRoom } from './mapApiRoom';
import { apiFeedPageSchema, apiRoomSchema } from './onlineRoomsSchema';

import type { Room, RoomsSnapshot } from '@/features/rooms/model/room';

export const FEED_ENDPOINT = 'https://chaturbate.com/api/public/affiliates/onlinerooms/';
export const FEED_PAGE_SIZE = 500;
/** Safety cap: 20 pages x 500 rooms. Beyond this the snapshot is marked truncated. */
export const FEED_MAX_PAGES = 20;
const FEED_REQUEST_TIMEOUT_MS = 20_000;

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

export function buildFeedPageUrl({ campaignCode, offset, limit }: FeedPageRequest): string {
  const queryParameters: [string, string][] = [
    ['wm', campaignCode],
    // `request_ip` tells the feed to use the caller's IP, so region-blocked rooms are excluded.
    ['client_ip', 'request_ip'],
    ['format', 'json'],
    ['limit', String(limit)],
    ['offset', String(offset)],
  ];
  const queryString = queryParameters
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`)
    .join('&');

  return `${FEED_ENDPOINT}?${queryString}`;
}

export function parseFeedPage(json: unknown, fetchedAt: number): ParsedFeedPage {
  const envelope = apiFeedPageSchema.safeParse(json);

  if (!envelope.success) {
    throw new FeedError(
      'invalid-response',
      `The room feed returned an unexpected shape: ${envelope.error.issues
        .map((issue) => `${issue.path.map(String).join('.') || '(root)'} ${issue.message}`)
        .join('; ')}`,
    );
  }

  const rooms: Room[] = [];
  let droppedCount = 0;

  for (const rawItem of envelope.data.results) {
    const parsedRoom = apiRoomSchema.safeParse(rawItem);

    if (parsedRoom.success) {
      rooms.push(mapApiRoom(parsedRoom.data, { fetchedAt }));
    } else {
      droppedCount += 1;
    }
  }

  return {
    rooms,
    itemCount: envelope.data.results.length,
    droppedCount,
    totalCount: envelope.data.count,
  };
}

export const requestJsonOverHttp: RequestJson = async (url, signal) => {
  let response: Response;

  try {
    response = await fetchWithTimeout(url, {
      timeoutMs: FEED_REQUEST_TIMEOUT_MS,
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }

    if (error instanceof RequestTimeoutError) {
      throw new FeedError('timeout', 'The room feed took too long to respond.');
    }

    throw new FeedError(
      'network',
      'Could not reach the room feed. Check the TV network connection.',
    );
  }

  if (!response.ok) {
    throw new FeedError(
      'http',
      `The room feed responded with HTTP ${response.status}.`,
      response.status,
    );
  }

  const bodyText = await response.text();

  try {
    return JSON.parse(bodyText) as unknown;
  } catch {
    throw new FeedError('invalid-response', 'The room feed did not return JSON.');
  }
};

/**
 * Reads the whole online-rooms feed, page by page, into one snapshot.
 * Rooms are de-duplicated by username because ordering can shift between page requests.
 */
export async function fetchOnlineRoomsSnapshot({
  campaignCode,
  signal,
  requestJson = requestJsonOverHttp,
  now = Date.now,
}: FetchSnapshotOptions): Promise<RoomsSnapshot> {
  if (campaignCode.trim().length === 0) {
    throw new FeedError(
      'config-missing',
      'No affiliate campaign code configured. Set EXPO_PUBLIC_CHATURBATE_CAMPAIGN in .env and rebuild.',
    );
  }

  const fetchedAt = now();
  const roomsByUsername = new Map<string, Room>();
  let totalCount = 0;
  let droppedCount = 0;
  let reachedEnd = false;

  for (let pageIndex = 0; pageIndex < FEED_MAX_PAGES; pageIndex += 1) {
    const offset = pageIndex * FEED_PAGE_SIZE;
    const pageUrl = buildFeedPageUrl({ campaignCode, offset, limit: FEED_PAGE_SIZE });
    const page = parseFeedPage(await requestJson(pageUrl, signal), fetchedAt);

    totalCount = Math.max(totalCount, page.totalCount);
    droppedCount += page.droppedCount;

    for (const room of page.rooms) {
      if (!roomsByUsername.has(room.username)) {
        roomsByUsername.set(room.username, room);
      }
    }

    if (page.itemCount < FEED_PAGE_SIZE || offset + FEED_PAGE_SIZE >= totalCount) {
      reachedEnd = true;
      break;
    }
  }

  return {
    rooms: [...roomsByUsername.values()],
    totalCount,
    droppedCount,
    fetchedAt,
    isTruncated: !reachedEnd,
  };
}
