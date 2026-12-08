import { z } from 'zod';

import { normalizeUsername } from './room';

import type { Room } from './room.types';
import type { SavedRoom } from './savedRoom.types';

export const savedRoomSchema = z.object({
  username: z.string().trim().min(1).transform(normalizeUsername),
  // Lists saved by older versions also hold a `displayName`; unknown keys are stripped.
  thumbnailUrl: z.string().catch(''),
  savedAt: z.number().int().nonnegative(),
});

/** `room` is null when the room was opened by name (search) and is not in the feed. */
export function createSavedRoom(username: string, room: Room | null, savedAt: number): SavedRoom {
  return {
    username: normalizeUsername(username),
    thumbnailUrl: room?.thumbnailUrl ?? '',
    savedAt,
  };
}

/** A card-ready room for a saved one that is not in the current feed. */
export function toOfflineRoom(savedRoom: SavedRoom): Room {
  return {
    username: savedRoom.username,
    thumbnailUrl: savedRoom.thumbnailUrl,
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
