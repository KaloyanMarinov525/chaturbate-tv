import { describeFeedError } from './describeFeedError';
import { FeedError, toFeedErrorData } from './feedError';

describe('describeFeedError', () => {
  it('marks missing configuration as not retryable', () => {
    const description = describeFeedError(
      toFeedErrorData(new FeedError('config-missing', 'no code')),
    );

    expect(description.canRetry).toBe(false);
    expect(description.message).toContain('EXPO_PUBLIC_CHATURBATE_CAMPAIGN');
  });

  it('explains refused requests with their status code', () => {
    const refused = toFeedErrorData(new FeedError('http', 'nope', 429));
    const down = toFeedErrorData(new FeedError('http', 'down', 503));

    expect(describeFeedError(refused).message).toContain('HTTP 429');
    expect(describeFeedError(down).message).toContain('HTTP 503');
  });

  it('falls back for unexpected errors', () => {
    expect(describeFeedError(toFeedErrorData(new Error('boom')))).toEqual({
      title: 'Something went wrong',
      message: 'boom',
      canRetry: true,
    });
  });
});

describe('toFeedErrorData', () => {
  it('keeps the kind and status of a FeedError', () => {
    expect(toFeedErrorData(new FeedError('http', 'down', 503))).toEqual({
      kind: 'http',
      message: 'down',
      httpStatus: 503,
    });
  });

  it('passes plain error data through and covers anything else', () => {
    const data = toFeedErrorData(new FeedError('timeout', 'slow'));

    expect(toFeedErrorData(data)).toBe(data);
    expect(toFeedErrorData('weird').message).toBe('An unexpected error occurred.');
    expect(toFeedErrorData(new Error('serialized')).kind).toBe('unexpected');
  });
});
