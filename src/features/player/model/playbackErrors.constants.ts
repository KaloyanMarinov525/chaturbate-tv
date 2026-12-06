import type { ErrorCodeRange } from './playbackErrors.types';

export const MEDIA3_BEHIND_LIVE_WINDOW = 1002;

export const MEDIA3_IO_BAD_HTTP_STATUS = 2004;

export const MEDIA3_IO_RANGE: ErrorCodeRange = { first: 2000, last: 2999 };

export const MEDIA3_PARSING_RANGE: ErrorCodeRange = { first: 3000, last: 3999 };

export const MEDIA3_DECODING_RANGE: ErrorCodeRange = { first: 4000, last: 4999 };

export const HTTP_STATUS_PATTERN = /Response code: (\d{3})/;
