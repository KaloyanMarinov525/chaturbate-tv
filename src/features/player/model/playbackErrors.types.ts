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

/** An inclusive range of Media3 error codes, e.g. 2000–2999 for I/O. */
export interface ErrorCodeRange {
  first: number;
  last: number;
}
