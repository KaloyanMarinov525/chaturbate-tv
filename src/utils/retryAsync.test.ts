import { getRetryDelay, retryAsync } from './retryAsync';

describe('retryAsync', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('retries with growing delays until the operation succeeds', async () => {
    const operation = jest
      .fn<Promise<string>, []>()
      .mockRejectedValueOnce(new Error('first'))
      .mockRejectedValueOnce(new Error('second'))
      .mockResolvedValue('done');
    const result = retryAsync(operation, { retries: 2, shouldRetry: () => true });

    await jest.advanceTimersByTimeAsync(getRetryDelay(0) + getRetryDelay(1));

    await expect(result).resolves.toBe('done');
    expect(operation).toHaveBeenCalledTimes(3);
    expect(getRetryDelay(1)).toBe(2 * getRetryDelay(0));
  });

  it('gives up after the allowed retries with the last error', async () => {
    const operation = jest.fn<Promise<string>, []>().mockRejectedValue(new Error('down'));
    const assertion = expect(
      retryAsync(operation, { retries: 1, shouldRetry: () => true }),
    ).rejects.toThrow('down');

    await jest.advanceTimersByTimeAsync(getRetryDelay(0));

    await assertion;
    expect(operation).toHaveBeenCalledTimes(2);
  });

  it('does not retry what shouldRetry rejects', async () => {
    const operation = jest.fn<Promise<string>, []>().mockRejectedValue(new Error('config'));

    await expect(retryAsync(operation, { retries: 2, shouldRetry: () => false })).rejects.toThrow(
      'config',
    );
    expect(operation).toHaveBeenCalledTimes(1);
  });

  it('stops waiting when aborted', async () => {
    const controller = new AbortController();
    const operation = jest.fn<Promise<string>, []>().mockRejectedValue(new Error('down'));
    const assertion = expect(
      retryAsync(operation, { retries: 2, shouldRetry: () => true, signal: controller.signal }),
    ).rejects.toThrow('down');

    await jest.advanceTimersByTimeAsync(0);
    controller.abort();

    await assertion;
    expect(operation).toHaveBeenCalledTimes(1);
  });
});
