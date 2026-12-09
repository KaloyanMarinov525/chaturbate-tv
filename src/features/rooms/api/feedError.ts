import { UNEXPECTED_ERROR_MESSAGE } from './feedError.constants';

import type { FeedErrorData, FeedErrorKind } from './feedError.types';

/** Every failure of the online-rooms feed is normalised into this so the UI can switch on `kind`. */
export class FeedError extends Error {
  constructor(
    readonly kind: FeedErrorKind,
    message: string,
    readonly httpStatus?: number,
  ) {
    super(message);
    this.name = 'FeedError';
  }
}

export const isFeedError = (error: unknown): error is FeedError => {
  return error instanceof FeedError;
};

export const isFeedErrorData = (value: unknown): value is FeedErrorData => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'kind' in value &&
    typeof value.kind === 'string' &&
    'message' in value &&
    typeof value.message === 'string' &&
    'httpStatus' in value
  );
};

/** Any thrown or stored error as FeedErrorData (data that is already plain passes through). */
export const toFeedErrorData = (error: unknown): FeedErrorData => {
  if (isFeedError(error)) {
    return { kind: error.kind, message: error.message, httpStatus: error.httpStatus ?? null };
  }

  if (isFeedErrorData(error)) {
    return error;
  }

  const message =
    typeof error === 'object' && error !== null && 'message' in error ? error.message : undefined;

  return {
    kind: 'unexpected',
    message: typeof message === 'string' && message.length > 0 ? message : UNEXPECTED_ERROR_MESSAGE,
    httpStatus: null,
  };
};
