export type FeedErrorKind = 'config-missing' | 'network' | 'timeout' | 'http' | 'invalid-response';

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

export function isFeedError(error: unknown): error is FeedError {
  return error instanceof FeedError;
}
