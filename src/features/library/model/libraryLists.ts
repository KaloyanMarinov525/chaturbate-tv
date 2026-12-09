import { z } from 'zod';

import { entryToOfflineRoom, libraryEntrySchema } from './libraryEntry';
import {
  FAVOURITES_LIMIT,
  LIBRARY_DOCUMENT_VERSION,
  RECENTS_LIMIT,
} from './libraryLists.constants';

import type { LibraryEntry } from './libraryEntry.types';
import type { LibraryRoom } from './libraryLists.types';
import type { Room } from '@/features/rooms/model/room.types';

const libraryDocumentSchema = z.object({
  version: z.literal(LIBRARY_DOCUMENT_VERSION),
  entries: z.array(z.unknown()),
});

/**
 * Reads a stored list. Unknown versions or unreadable JSON give an empty list (never a crash);
 * individual bad entries are skipped and duplicates keep their first occurrence.
 */
export const decodeLibraryDocument = (rawValue: string | undefined): LibraryEntry[] => {
  if (rawValue === undefined) {
    return [];
  }

  let parsedJson: unknown;

  try {
    parsedJson = JSON.parse(rawValue);
  } catch {
    return [];
  }

  const document = libraryDocumentSchema.safeParse(parsedJson);

  if (!document.success) {
    return [];
  }

  const seenUsernames = new Set<string>();
  const entries: LibraryEntry[] = [];

  for (const rawEntry of document.data.entries) {
    const entry = libraryEntrySchema.safeParse(rawEntry);

    if (entry.success && !seenUsernames.has(entry.data.username)) {
      seenUsernames.add(entry.data.username);
      entries.push(entry.data);
    }
  }

  return entries;
};

export const encodeLibraryDocument = (entries: readonly LibraryEntry[]): string => {
  return JSON.stringify({ version: LIBRARY_DOCUMENT_VERSION, entries });
};

export const containsUsername = (entries: readonly LibraryEntry[], username: string): boolean => {
  return entries.some((entry) => entry.username === username);
};

/** Adds the entry at the front, or removes it when already present. */
export const toggleEntry = (
  entries: readonly LibraryEntry[],
  entry: LibraryEntry,
  limit = FAVOURITES_LIMIT,
): LibraryEntry[] => {
  if (containsUsername(entries, entry.username)) {
    return entries.filter((existingEntry) => existingEntry.username !== entry.username);
  }

  return [entry, ...entries].slice(0, limit);
};

/** Moves (or adds) the entry to the front, keeping the newest `limit` entries. */
export const recordRecentEntry = (
  entries: readonly LibraryEntry[],
  entry: LibraryEntry,
  limit = RECENTS_LIMIT,
): LibraryEntry[] => {
  const otherEntries = entries.filter((existingEntry) => existingEntry.username !== entry.username);

  return [entry, ...otherEntries].slice(0, limit);
};

/**
 * Refreshes stored thumbnails from the live feed so offline cards look current.
 * Returns the same array when nothing changed, so callers can skip a storage write.
 */
export const refreshEntriesFromFeed = (
  entries: readonly LibraryEntry[],
  roomIndex: ReadonlyMap<string, Room>,
): readonly LibraryEntry[] => {
  let hasChanges = false;

  const refreshedEntries = entries.map((entry) => {
    const liveRoom = roomIndex.get(entry.username);

    if (liveRoom === undefined || liveRoom.thumbnailUrl === entry.thumbnailUrl) {
      return entry;
    }

    hasChanges = true;

    return { ...entry, thumbnailUrl: liveRoom.thumbnailUrl };
  });

  return hasChanges ? refreshedEntries : entries;
};

/**
 * Cards for a library row: live rooms use fresh feed data and come first (in saved order), then
 * offline ones. Without a feed snapshot the status is unknown and the saved order is kept.
 */
export const toLibraryRooms = (
  entries: readonly LibraryEntry[],
  roomIndex: ReadonlyMap<string, Room> | null,
): LibraryRoom[] => {
  if (roomIndex === null) {
    return entries.map((entry) => ({ room: entryToOfflineRoom(entry), liveStatus: 'unknown' }));
  }

  const liveRooms: LibraryRoom[] = [];
  const offlineRooms: LibraryRoom[] = [];

  for (const entry of entries) {
    const liveRoom = roomIndex.get(entry.username);

    if (liveRoom === undefined) {
      offlineRooms.push({ room: entryToOfflineRoom(entry), liveStatus: 'offline' });
    } else {
      liveRooms.push({ room: liveRoom, liveStatus: 'live' });
    }
  }

  return [...liveRooms, ...offlineRooms];
};
