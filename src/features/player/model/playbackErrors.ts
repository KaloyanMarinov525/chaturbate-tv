/**
 * Player (ExoPlayer/AVPlayer) failures, reduced to what the UI acts on. react-native-video on
 * Android reports `errorCode` as "2" + the Media3 PlaybackException code, e.g. "22004" for
 * ERROR_CODE_IO_BAD_HTTP_STATUS.
 */
export type PlaybackFailureKind =
  /** The live window moved past the player; react-native-video already re-syncs on its own. */
  | 'behind-live-window'
  /** The server refused or no longer has the playlist (expired single-use URL, stream ended). */
  | 'http-status'
  | 'network'
  | 'unsupported'
  | 'unknown';

export interface PlaybackFailure {
  kind: PlaybackFailureKind;
  httpStatus: number | null;
  detail: string;
}

export interface VideoErrorLike {
  error: {
    errorString?: string;
    errorException?: string;
    errorCode?: string;
    error?: string;
    code?: number;
    localizedDescription?: string;
  };
}

const MEDIA3_BEHIND_LIVE_WINDOW = 1002;
const MEDIA3_IO_BAD_HTTP_STATUS = 2004;
const MEDIA3_IO_RANGE = { first: 2000, last: 2999 };
const MEDIA3_PARSING_RANGE = { first: 3000, last: 3999 };
const MEDIA3_DECODING_RANGE = { first: 4000, last: 4999 };
const HTTP_STATUS_PATTERN = /Response code: (\d{3})/;

function toMedia3Code(errorCode: string | undefined): number | null {
  if (errorCode === undefined || !errorCode.startsWith('2')) {
    return null;
  }

  const code = Number(errorCode.slice(1));

  return Number.isInteger(code) ? code : null;
}

function isWithin(code: number, range: { first: number; last: number }): boolean {
  return code >= range.first && code <= range.last;
}

export function classifyPlaybackError({ error }: VideoErrorLike): PlaybackFailure {
  const detail =
    error.errorString ?? error.localizedDescription ?? error.error ?? 'Unknown playback error';
  const searchableText = `${error.errorString ?? ''} ${error.errorException ?? ''}`;
  const statusMatch = HTTP_STATUS_PATTERN.exec(searchableText);
  const httpStatus = statusMatch?.[1] === undefined ? null : Number(statusMatch[1]);
  const media3Code = toMedia3Code(error.errorCode);

  if (media3Code === MEDIA3_BEHIND_LIVE_WINDOW || searchableText.includes('BEHIND_LIVE_WINDOW')) {
    return { kind: 'behind-live-window', httpStatus: null, detail };
  }

  if (media3Code === MEDIA3_IO_BAD_HTTP_STATUS || httpStatus !== null) {
    return { kind: 'http-status', httpStatus, detail };
  }

  if (media3Code !== null && isWithin(media3Code, MEDIA3_IO_RANGE)) {
    return { kind: 'network', httpStatus: null, detail };
  }

  if (
    media3Code !== null &&
    (isWithin(media3Code, MEDIA3_PARSING_RANGE) || isWithin(media3Code, MEDIA3_DECODING_RANGE))
  ) {
    return { kind: 'unsupported', httpStatus: null, detail };
  }

  return { kind: 'unknown', httpStatus: null, detail };
}
