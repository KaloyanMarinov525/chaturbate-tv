import { isFeedError } from './feedError';

export interface FeedErrorDescription {
  title: string;
  message: string;
  /** False when retrying cannot help until the app is rebuilt (missing config). */
  canRetry: boolean;
}

/** Turns any feed failure into copy for the UI. */
export function describeFeedError(error: unknown): FeedErrorDescription {
  if (!isFeedError(error)) {
    return {
      title: 'Something went wrong',
      message: error instanceof Error ? error.message : 'An unexpected error occurred.',
      canRetry: true,
    };
  }

  switch (error.kind) {
    case 'config-missing':
      return {
        title: 'Campaign code missing',
        message:
          'Add EXPO_PUBLIC_CHATURBATE_CAMPAIGN to .env and rebuild, or set EXPO_PUBLIC_DATA_SOURCE=fixtures for demo data.',
        canRetry: false,
      };
    case 'network':
      return {
        title: 'No connection',
        message: 'Could not reach the room list. Check the TV network connection.',
        canRetry: true,
      };
    case 'timeout':
      return {
        title: 'The room list is slow to respond',
        message: 'The request timed out. Try again in a moment.',
        canRetry: true,
      };
    case 'http':
      return {
        title: 'The room list is unavailable',
        message:
          error.httpStatus === 403 || error.httpStatus === 429
            ? `The site refused the request (HTTP ${error.httpStatus}). Wait a few minutes and retry.`
            : `The site responded with HTTP ${error.httpStatus ?? 'error'}.`,
        canRetry: true,
      };
    case 'invalid-response':
      return {
        title: 'Unexpected response',
        message: 'The room list came back in an unexpected format. The feed may have changed.',
        canRetry: true,
      };
  }
}
