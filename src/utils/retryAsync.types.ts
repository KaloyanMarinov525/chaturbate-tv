export interface RetryOptions {
  /** Extra attempts after the first one fails. */
  retries: number;
  /** False stops retrying (e.g. a missing config will never succeed). */
  shouldRetry: (error: unknown) => boolean;
  /** Aborting stops between attempts and rethrows the last failure. */
  signal?: AbortSignal;
}
