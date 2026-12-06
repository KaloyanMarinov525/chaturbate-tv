import type { PlayerProblem } from './describePlayerProblem.types';
import type { PlaybackFailure } from './playbackErrors.types';
import type { StreamResolution } from '@/services/streamResolver.types';

export interface PlayerConnectingStatus {
  kind: 'connecting';
  label: string;
}

export interface PlayerBufferingStatus {
  kind: 'buffering';
}

export interface PlayerProblemStatus {
  kind: 'problem';
  problem: PlayerProblem;
}

export type PlayerStatus = PlayerConnectingStatus | PlayerBufferingStatus | PlayerProblemStatus;

export interface PlayerStatusInput {
  /** Null while the stream lookup is running (or the user is still zapping). */
  resolution: StreamResolution | null;
  hasFirstFrame: boolean;
  isBuffering: boolean;
  playbackFailure: PlaybackFailure | null;
  roomName: string;
}
