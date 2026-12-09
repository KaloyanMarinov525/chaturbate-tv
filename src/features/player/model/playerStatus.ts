import { describePlaybackFailure, describeResolutionProblem } from './describePlayerProblem';

import type { PlayerStatus, PlayerStatusInput } from './playerStatus.types';

/** What to show over the video, or null when it is simply playing. */
export const derivePlayerStatus = ({
  resolution,
  hasFirstFrame,
  isBuffering,
  playbackFailure,
  roomName,
}: PlayerStatusInput): PlayerStatus | null => {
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
};
