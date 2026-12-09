import type { FetchWithTimeoutOptions } from './fetchWithTimeout.types';

export class RequestTimeoutError extends Error {
  constructor(
    readonly url: string,
    readonly timeoutMs: number,
  ) {
    super(`Request to ${url} timed out after ${timeoutMs} ms`);
    this.name = 'RequestTimeoutError';
  }
}

/**
 * `fetch` with a hard timeout that also respects an external abort signal.
 * React Native's fetch resolves only after the full body is downloaded, so the timeout covers the
 * whole transfer, not just the headers.
 */
export const fetchWithTimeout = async (
  url: string,
  options: FetchWithTimeoutOptions,
): Promise<Response> => {
  const { timeoutMs, signal: callerSignal, ...requestInit } = options;
  const controller = new AbortController();
  let didTimeOut = false;

  const timeoutHandle = setTimeout(() => {
    didTimeOut = true;
    controller.abort();
  }, timeoutMs);

  const abortFromCaller = () => {
    controller.abort();
  };

  if (callerSignal?.aborted) {
    controller.abort();
  } else {
    callerSignal?.addEventListener('abort', abortFromCaller);
  }

  try {
    return await fetch(url, { ...requestInit, signal: controller.signal });
  } catch (error) {
    if (didTimeOut) {
      throw new RequestTimeoutError(url, timeoutMs);
    }

    throw error;
  } finally {
    clearTimeout(timeoutHandle);
    callerSignal?.removeEventListener('abort', abortFromCaller);
  }
};

export const isAbortError = (error: unknown): boolean => {
  return error instanceof Error && error.name === 'AbortError';
};
