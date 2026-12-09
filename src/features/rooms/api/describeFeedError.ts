import type { FeedErrorDescription } from './describeFeedError.types';
import type { FeedErrorData } from './feedError.types';

/** Turns a feed failure into copy for the UI. */
export const describeFeedError = (error: FeedErrorData): FeedErrorDescription => {
  switch (error.kind) {
    case 'unexpected':
      return { title: 'Something went wrong', message: error.message, canRetry: true };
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
};
