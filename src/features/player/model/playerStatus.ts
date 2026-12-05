import { describePlaybackFailure, describeResolutionProblem } from './describePlayerProblem';

import type { PlayerProblem } from './describePlayerProblem';
import type { PlaybackFailure } from './playbackErrors';
import type { StreamResolution } from '../../../services/streamResolver';

export type PlayerStatus =
  | { kind: 'connecting'; label: string }
  | { kind: 'buffering' }
  | { kind: 'problem'; problem: PlayerProblem };

export interface PlayerStatusInput {
  /** Null while the stream lookup is running (or the user is still zapping). */
  resolution: StreamResolution | null;
  hasFirstFrame: boolean;
  isBuffering: boolean;
  playbackFailure: PlaybackFailure | null;
  roomName: string;
}

/** What to show over the video, or null when it is simply playing. */
export function derivePlayerStatus({
  resolution,
  hasFirstFrame,
  isBuffering,
  playbackFailure,
  roomName,
}: PlayerStatusInput): PlayerStatus | null {
  if (resolution === null) {
    return { kind: 'connecting', label: `Connecting to ${roomName}…` };
  }

  if (resolution.kind !== 'playable') {
    return { kind: 'problem', problem: describeResolutionProblem(resolution) };
  }

  if (playbackFailure !== null) {
    return { kind: 'problem', problem: describePlaybackFailure(playbackFailure) };
  }

  if (!hasFirstFrame) {
    return { kind: 'connecting', label: 'Starting stream…' };
  }

  return isBuffering ? { kind: 'buffering' } : null;
}
