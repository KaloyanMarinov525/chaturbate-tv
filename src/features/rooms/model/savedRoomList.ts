import { z } from 'zod';

import { savedRoomSchema, toOfflineRoom } from './savedRoom';
import { SAVED_ROOM_LIST_VERSION } from './savedRoomList.constants';

import type { Room } from './room.types';
import type { SavedRoom } from './savedRoom.types';
import type { RoomWithStatus } from './savedRoomList.types';

const savedRoomListSchema = z.object({
  version: z.literal(SAVED_ROOM_LIST_VERSION),
  entries: z.array(z.unknown()),
});

/**
 * Reads a stored list. Unknown versions or unreadable JSON give an empty list (never a crash);
 * individual bad entries are skipped and duplicates keep their first occurrence.
 */
export function decodeSavedRooms(rawValue: string | undefined): SavedRoom[] {
  if (rawValue === undefined) {
    return [];
  }

  let parsedJson: unknown;

  try {
    parsedJson = JSON.parse(rawValue);
  } catch {
    return [];
  }

  const document = savedRoomListSchema.safeParse(parsedJson);

  if (!document.success) {
    return [];
  }

  const seenUsernames = new Set<string>();
  const savedRooms: SavedRoom[] = [];

  for (const rawEntry of document.data.entries) {
    const entry = savedRoomSchema.safeParse(rawEntry);

    if (entry.success && !seenUsernames.has(entry.data.username)) {
      seenUsernames.add(entry.data.username);
      savedRooms.push(entry.data);
    }
  }

  return savedRooms;
}

export function encodeSavedRooms(savedRooms: readonly SavedRoom[]): string {
  return JSON.stringify({ version: SAVED_ROOM_LIST_VERSION, entries: savedRooms });
}

/**
 * Refreshes stored thumbnails from the live feed so offline cards look current.
 * Returns the same array when nothing changed, so callers can skip a storage write.
 */
export function refreshSavedRooms(
  savedRooms: readonly SavedRoom[],
  roomIndex: ReadonlyMap<string, Room>,
): readonly SavedRoom[] {
  let hasChanges = false;

  const refreshedRooms = savedRooms.map((savedRoom) => {
    const liveRoom = roomIndex.get(savedRoom.username);

    if (liveRoom === undefined || liveRoom.thumbnailUrl === savedRoom.thumbnailUrl) {
      return savedRoom;
    }

    hasChanges = true;

    return { ...savedRoom, thumbnailUrl: liveRoom.thumbnailUrl };
  });

  return hasChanges ? refreshedRooms : savedRooms;
}

/**
 * Cards for a row of saved rooms: live rooms use fresh feed data and come first (in saved order),
 * then offline ones. Without a feed snapshot the status is unknown and the saved order is kept.
 */
export function addLiveStatus(
  savedRooms: readonly SavedRoom[],
  roomIndex: ReadonlyMap<string, Room> | null,
): RoomWithStatus[] {
  if (roomIndex === null) {
    return savedRooms.map((savedRoom) => ({
      room: toOfflineRoom(savedRoom),
      liveStatus: 'unknown',
    }));
  }

  const liveRooms: RoomWithStatus[] = [];
  const offlineRooms: RoomWithStatus[] = [];

  for (const savedRoom of savedRooms) {
    const liveRoom = roomIndex.get(savedRoom.username);

    if (liveRoom === undefined) {
      offlineRooms.push({ room: toOfflineRoom(savedRoom), liveStatus: 'offline' });
    } else {
      liveRooms.push({ room: liveRoom, liveStatus: 'live' });
    }
  }

  return [...liveRooms, ...offlineRooms];
}
