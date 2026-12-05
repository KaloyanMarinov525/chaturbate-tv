import { classifyPlaybackError } from '../playbackErrors';

describe('classifyPlaybackError', () => {
  it('recognises an expired single-use playlist URL (HTTP 403)', () => {
    expect(
      classifyPlaybackError({
        error: {
          errorCode: '22004',
          errorString: 'ExoPlaybackException: ERROR_CODE_IO_BAD_HTTP_STATUS',
          errorException:
            'androidx.media3.exoplayer.ExoPlaybackException: Source error ... Response code: 403',
        },
      }),
    ).toEqual({
      kind: 'http-status',
      httpStatus: 403,
      detail: 'ExoPlaybackException: ERROR_CODE_IO_BAD_HTTP_STATUS',
    });
  });

  it('keeps the bad-status kind when the status is not in the message', () => {
    expect(classifyPlaybackError({ error: { errorCode: '22004' } })).toMatchObject({
      kind: 'http-status',
      httpStatus: null,
    });
  });

  it('recognises behind-live-window by code or name', () => {
    expect(classifyPlaybackError({ error: { errorCode: '21002' } }).kind).toBe(
      'behind-live-window',
    );
    expect(
      classifyPlaybackError({
        error: { errorString: 'ExoPlaybackException: ERROR_CODE_BEHIND_LIVE_WINDOW' },
      }).kind,
    ).toBe('behind-live-window');
  });

  it('maps other IO codes to network and parsing or decoding codes to unsupported', () => {
    expect(classifyPlaybackError({ error: { errorCode: '22001' } }).kind).toBe('network');
    expect(classifyPlaybackError({ error: { errorCode: '22002' } }).kind).toBe('network');
    expect(classifyPlaybackError({ error: { errorCode: '23002' } }).kind).toBe('unsupported');
    expect(classifyPlaybackError({ error: { errorCode: '24001' } }).kind).toBe('unsupported');
  });

  it('falls back to unknown for iOS-shaped and unrecognised errors', () => {
    expect(
      classifyPlaybackError({ error: { code: -11800, localizedDescription: 'Operation failed' } }),
    ).toEqual({ kind: 'unknown', httpStatus: null, detail: 'Operation failed' });
    expect(classifyPlaybackError({ error: { errorCode: '1001' } }).kind).toBe('unknown');
  });
});
