import type { PlaybackFailure, VideoErrorLike } from '@/features/player/model/playbackErrors.types';

export interface PlaybackSnapshot {
  requestKey: string;
  hasFirstFrame: boolean;
  isBuffering: boolean;
  failure: PlaybackFailure | null;
}

export interface PlaybackState {
  hasFirstFrame: boolean;
  isBuffering: boolean;
  failure: PlaybackFailure | null;
  handleReadyForDisplay: () => void;
  handleBuffer: (event: BufferEvent) => void;
  handleError: (event: VideoErrorLike) => void;
  handleEnd: () => void;
}

export interface UsePlaybackStateOptions {
  /** From useResolvedStream; a new key means a fresh player and a fresh state. */
  requestKey: string;
  username: string;
  /** Re-resolves the stream (playlist URLs are single-use, so a reload needs a new one). */
  onRecover: () => void;
}

/** The last automatic recovery, so the same room is not retried in a tight loop. */
export interface RecoveryAttempt {
  username: string;
  recoveredAt: number;
}

/** The part of the video's buffer event the player reads (kept free of the video library). */
export interface BufferEvent {
  isBuffering: boolean;
}
