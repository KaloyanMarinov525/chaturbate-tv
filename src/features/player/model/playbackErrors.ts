import {
  HTTP_STATUS_PATTERN,
  MEDIA3_BEHIND_LIVE_WINDOW,
  MEDIA3_DECODING_RANGE,
  MEDIA3_IO_BAD_HTTP_STATUS,
  MEDIA3_IO_RANGE,
  MEDIA3_PARSING_RANGE,
} from './playbackErrors.constants';

import type { ErrorCodeRange, PlaybackFailure, VideoErrorLike } from './playbackErrors.types';

const toMedia3Code = (errorCode: string | undefined): number | null => {
  if (errorCode === undefined || !errorCode.startsWith('2')) {
    return null;
  }

  const code = Number(errorCode.slice(1));

  return Number.isInteger(code) ? code : null;
};

const isWithin = (code: number, range: ErrorCodeRange): boolean => {
  return code >= range.first && code <= range.last;
};

export const classifyPlaybackError = ({ error }: VideoErrorLike): PlaybackFailure => {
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
};
