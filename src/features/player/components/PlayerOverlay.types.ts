import type { Room } from '../../rooms/model/room';

export interface QueuePosition {
  index: number;
  total: number;
}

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

export interface KeyHintProps {
  keyLabel: string;
  action: string;
}
