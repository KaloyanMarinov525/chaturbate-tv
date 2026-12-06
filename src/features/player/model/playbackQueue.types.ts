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
