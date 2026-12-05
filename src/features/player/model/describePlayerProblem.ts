import type { PlaybackFailure } from './playbackErrors';
import type { StreamResolution } from '../../../services/streamResolver';

export interface PlayerProblem {
  title: string;
  message: string;
  canRetry: boolean;
  /** The room itself is the problem, so jumping to the next one is the useful action. */
  suggestNextRoom: boolean;
}

type ProblemResolution = Exclude<StreamResolution, { kind: 'playable' }>;

function describeUnavailable(
  resolution: Extract<StreamResolution, { kind: 'unavailable' }>,
): PlayerProblem {
  const roomProblem = (title: string, message: string): PlayerProblem => ({
    title,
    message: resolution.message ?? message,
    canRetry: true,
    suggestNextRoom: true,
  });

  switch (resolution.reason) {
    case 'offline':
      return roomProblem('Room is offline', 'This broadcaster is not live right now.');
    case 'away':
      return roomProblem('Broadcaster is away', 'The stream is paused. Try again in a moment.');
    case 'private':
      return roomProblem('Private show', 'This room is in a private show and is not public now.');
    case 'group':
      return roomProblem('Group show', 'This room is in a group show and is not public now.');
    case 'hidden':
      return roomProblem('Hidden show', 'The broadcaster has hidden the stream for now.');
    case 'password':
      return roomProblem('Password protected', 'This room needs a password to watch.');
    case 'unknown':
      return roomProblem('Stream not available', 'The room has no public stream right now.');
  }
}

function describeBlocked(
  resolution: Extract<StreamResolution, { kind: 'blocked' }>,
): PlayerProblem {
  const statusNote = resolution.httpStatus === null ? '' : ` (HTTP ${resolution.httpStatus})`;
  const blocked = (title: string, message: string): PlayerProblem => ({
    title,
    message: `${message}${statusNote}`,
    canRetry: true,
    suggestNextRoom: false,
  });

  switch (resolution.reason) {
    case 'challenge':
      return blocked(
        'Site asked for a browser check',
        'The site answered with a verification page, which this app does not get past. Try again later.',
      );
    case 'geo':
      return blocked('Not available here', 'The site blocks streams from this location.');
    case 'rate-limited':
      return blocked(
        'Too many requests',
        'The site is limiting requests. Wait a minute and retry.',
      );
    case 'forbidden':
      return blocked('Request refused', 'The site refused to hand out this stream.');
  }
}

export function describeResolutionProblem(resolution: ProblemResolution): PlayerProblem {
  switch (resolution.kind) {
    case 'unavailable':
      return describeUnavailable(resolution);
    case 'blocked':
      return describeBlocked(resolution);

    case 'error':
      switch (resolution.reason) {
        case 'network':
          return {
            title: 'No connection',
            message: 'Could not reach the site. Check the TV network connection.',
            canRetry: true,
            suggestNextRoom: false,
          };
        case 'timeout':
          return {
            title: 'Site is not answering',
            message: 'The stream lookup timed out.',
            canRetry: true,
            suggestNextRoom: false,
          };
        case 'unexpected-response':
          return {
            title: 'Unexpected answer from the site',
            message: `The stream lookup may need updating (${resolution.detail}).`,
            canRetry: true,
            suggestNextRoom: true,
          };
      }
  }
}

export function describePlaybackFailure(failure: PlaybackFailure): PlayerProblem {
  switch (failure.kind) {
    case 'network':
      return {
        title: 'Stream connection lost',
        message: 'The video stopped loading. Check the network and retry.',
        canRetry: true,
        suggestNextRoom: false,
      };
    case 'unsupported':
      return {
        title: 'Cannot play this stream',
        message: `This TV could not decode the video (${failure.detail}).`,
        canRetry: true,
        suggestNextRoom: true,
      };
    case 'http-status':
    case 'behind-live-window':
    case 'unknown':
      return {
        title: 'Playback stopped',
        message:
          failure.httpStatus === null
            ? 'The stream stopped unexpectedly.'
            : `The stream server answered HTTP ${failure.httpStatus}.`,
        canRetry: true,
        suggestNextRoom: true,
      };
  }
}
