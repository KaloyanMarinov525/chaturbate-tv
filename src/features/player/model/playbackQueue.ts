export type RoomListId = 'grid' | 'favourites' | 'recents' | 'search';

export type ZapDirection = 'previous' | 'next';

/** Where the open room sits in the frozen queue, e.g. 3 of 7,215. */
export interface QueuePosition {
  index: number;
  total: number;
}

export interface FocusRestoreTarget {
  listId: RoomListId;
  username: string;
  /** Position in the list when the player was left; used when the room has since disappeared. */
  index: number;
}

/** Next/previous index with wrap-around, so zapping never dead-ends. */
export function getAdjacentIndex(
  currentIndex: number,
  direction: ZapDirection,
  queueLength: number,
): number {
  if (queueLength <= 0) {
    return -1;
  }

  const step = direction === 'next' ? 1 : -1;

  return (((currentIndex + step) % queueLength) + queueLength) % queueLength;
}

/**
 * Where focus should land when returning to a list: the same room if it is still listed,
 * otherwise the nearest surviving position (clamped), or -1 for an empty list.
 */
export function resolveRestoreIndex(
  usernames: readonly string[],
  target: Pick<FocusRestoreTarget, 'username' | 'index'>,
): number {
  if (usernames.length === 0) {
    return -1;
  }

  const currentIndex = usernames.indexOf(target.username);

  if (currentIndex !== -1) {
    return currentIndex;
  }

  return Math.min(Math.max(target.index, 0), usernames.length - 1);
}
