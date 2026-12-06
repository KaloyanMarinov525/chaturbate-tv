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
