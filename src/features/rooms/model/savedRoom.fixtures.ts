import type { SavedRoom } from './savedRoom.types';

export function createTestSavedRoom(username: string, savedAt = 1): SavedRoom {
  return { username, thumbnailUrl: '', savedAt };
}
