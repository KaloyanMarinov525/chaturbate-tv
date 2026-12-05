import { describePlaybackFailure, describeResolutionProblem } from '../describePlayerProblem';

describe('describeResolutionProblem', () => {
  it('suggests the next room when the room itself is not watchable', () => {
    expect(
      describeResolutionProblem({ kind: 'unavailable', reason: 'private', message: null }),
    ).toEqual({
      title: 'Private show',
      message: 'This room is in a private show and is not public now.',
      canRetry: true,
      suggestNextRoom: true,
    });
  });

  it("prefers the broadcaster's own hidden-show message", () => {
    expect(
      describeResolutionProblem({ kind: 'unavailable', reason: 'hidden', message: 'Back soon' })
        .message,
    ).toBe('Back soon');
  });

  it('explains blocks with the HTTP status and does not suggest zapping', () => {
    const problem = describeResolutionProblem({
      kind: 'blocked',
      reason: 'challenge',
      httpStatus: 403,
    });

    expect(problem.title).toBe('Site asked for a browser check');
    expect(problem.message).toMatch(/\(HTTP 403\)$/);
    expect(problem.suggestNextRoom).toBe(false);
  });

  it('includes the detail for unexpected responses so the resolver can be fixed', () => {
    expect(
      describeResolutionProblem({
        kind: 'error',
        reason: 'unexpected-response',
        detail: 'edge: HTTP 500',
      }).message,
    ).toContain('edge: HTTP 500');
  });
});

describe('describePlaybackFailure', () => {
  it('mentions the stream server status when known', () => {
    expect(
      describePlaybackFailure({ kind: 'http-status', httpStatus: 404, detail: 'x' }).message,
    ).toBe('The stream server answered HTTP 404.');
  });

  it('treats network loss as retryable without suggesting another room', () => {
    expect(
      describePlaybackFailure({ kind: 'network', httpStatus: null, detail: 'x' }),
    ).toMatchObject({ canRetry: true, suggestNextRoom: false });
  });
});
