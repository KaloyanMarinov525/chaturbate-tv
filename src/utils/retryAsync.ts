import { RETRY_BASE_DELAY_MS, RETRY_MAX_DELAY_MS } from './retryAsync.constants';

import type { RetryOptions } from './retryAsync.types';

export const getRetryDelay = (retryIndex: number): number => {
  return Math.min(RETRY_BASE_DELAY_MS * 2 ** retryIndex, RETRY_MAX_DELAY_MS);
};

/** Read through a call, so a check after an await is not narrowed by the one before it. */
const isAborted = (signal: AbortSignal | undefined): boolean => {
  return signal?.aborted === true;
};

const wait = (delayMs: number, signal: AbortSignal | undefined): Promise<void> => {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, delayMs);

    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
};

/** Runs `operation`, retrying failures with exponential backoff while `shouldRetry` allows it. */
export const retryAsync = async <TResult>(
  operation: () => Promise<TResult>,
  { retries, shouldRetry, signal }: RetryOptions,
): Promise<TResult> => {
  for (let retryIndex = 0; ; retryIndex += 1) {
    try {
      return await operation();
    } catch (error) {
      if (retryIndex >= retries || isAborted(signal) || !shouldRetry(error)) {
        throw error;
      }

      await wait(getRetryDelay(retryIndex), signal);

      if (isAborted(signal)) {
        throw error;
      }
    }
  }
};
