import { z } from 'zod';

import { normalizeUsername } from '@/features/rooms/model/room';

import type { Room } from '@/features/rooms/model/room';

/**
 * A remembered room (favourite or recently watched). The thumbnail is kept so the room can still
 * be shown while it is offline and therefore missing from the feed.
 */
export interface LibraryEntry {
  username: string;
  /** Last known thumbnail ('' when none). */
  thumbnailUrl: string;
  /** When it was favourited, or last watched for recents. */
  savedAt: number;
}

export const libraryEntrySchema = z.object({
  username: z.string().trim().min(1).transform(normalizeUsername),
  // Lists saved by older versions also hold a `displayName`; unknown keys are stripped.
  thumbnailUrl: z.string().catch(''),
  savedAt: z.number().int().nonnegative(),
});

export function toLibraryEntry(room: Room, savedAt: number): LibraryEntry {
  return {
    username: room.username,
    thumbnailUrl: room.thumbnailUrl,
    savedAt,
  };
}

/** A card-ready room for an entry that is not in the current feed. */
export function entryToOfflineRoom(entry: LibraryEntry): Room {
  return {
    username: entry.username,
    thumbnailUrl: entry.thumbnailUrl,
    subject: '',
    viewerCount: 0,
    followerCount: 0,
    tags: [],
    gender: null,
    isHd: false,
    isNew: false,
    secondsOnline: 0,
    currentShow: 'unknown',
  };
}

/** Used when a room is opened by name (search) without feed details. */
export function createEntryForUsername(username: string, savedAt: number): LibraryEntry {
  const normalizedUsername = normalizeUsername(username);

  return {
    username: normalizedUsername,
    thumbnailUrl: '',
    savedAt,
  };
}
