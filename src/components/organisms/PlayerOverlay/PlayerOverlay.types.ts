import type { QueuePosition } from '../../../features/player/model/playbackQueue';
import type { Room } from '../../../features/rooms/model/room';

export interface PlayerOverlayProps {
  isVisible: boolean;
  username: string;
  /** Feed details; null for rooms that are not in the current snapshot. */
  room: Room | null;
  queuePosition: QueuePosition | null;
  /** The LIVE badge is shown only once video is actually playing. */
  isPlaying: boolean;
  isFavourite: boolean;
}
