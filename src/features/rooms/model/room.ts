export const ROOM_GENDERS = ['female', 'male', 'couple', 'trans'] as const;

export type RoomGender = (typeof ROOM_GENDERS)[number];

export type RoomShow = 'public' | 'private' | 'group' | 'away' | 'unknown';

/** App-level room, decoupled from the affiliate feed's field names. */
export interface Room {
  /**
   * Lower-case, unique. It is also the room's name everywhere in the UI, as in the site's URL
   * (chaturbate.com/<username>/): the feed's `display_name` is a free-form nickname and is ignored.
   * The key for favourites, recents and stream resolution.
   */
  username: string;
  /** Thumbnail URL, already cache-busted for the snapshot it came from ('' when the feed had none). */
  thumbnailUrl: string;
  subject: string;
  viewerCount: number;
  followerCount: number;
  tags: readonly string[];
  gender: RoomGender | null;
  isHd: boolean;
  isNew: boolean;
  secondsOnline: number;
  currentShow: RoomShow;
}

/** One complete read of the online-rooms feed. */
export interface RoomsSnapshot {
  rooms: readonly Room[];
  /** Total rooms the feed reported, which can exceed `rooms.length` when truncated. */
  totalCount: number;
  /** Items that failed validation and were skipped. */
  droppedCount: number;
  fetchedAt: number;
  /** True when paging stopped at the safety cap before reaching the end of the feed. */
  isTruncated: boolean;
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}
