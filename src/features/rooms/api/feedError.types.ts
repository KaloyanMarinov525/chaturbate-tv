export type FeedErrorKind = 'config-missing' | 'network' | 'timeout' | 'http' | 'invalid-response';

/**
 * A feed failure as plain data, so it can live in the Redux store (RTK Query keeps errors there).
 * `unexpected` covers anything that was not a FeedError.
 */
export interface FeedErrorData {
  kind: FeedErrorKind | 'unexpected';
  message: string;
  httpStatus: number | null;
}
