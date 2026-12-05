import { describeFeedError } from '../describeFeedError';
import { FeedError } from '../feedError';

describe('describeFeedError', () => {
  it('marks missing configuration as not retryable', () => {
    const description = describeFeedError(new FeedError('config-missing', 'no code'));

    expect(description.canRetry).toBe(false);
    expect(description.message).toContain('EXPO_PUBLIC_CHATURBATE_CAMPAIGN');
  });

  it('explains refused requests with their status code', () => {
    expect(describeFeedError(new FeedError('http', 'nope', 429)).message).toContain('HTTP 429');
    expect(describeFeedError(new FeedError('http', 'down', 503)).message).toContain('HTTP 503');
  });

  it('falls back for unknown errors', () => {
    expect(describeFeedError(new Error('boom'))).toEqual({
      title: 'Something went wrong',
      message: 'boom',
      canRetry: true,
    });
    expect(describeFeedError('weird').message).toBe('An unexpected error occurred.');
  });
});
