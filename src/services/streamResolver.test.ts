import { RequestTimeoutError } from './http/fetchWithTimeout';
import {
  classifyHttpResponse,
  createStreamResolver,
  isValidRoomSlug,
  mapRoomStatus,
  parseChatVideoContext,
  parseEdgeHlsResponse,
  parseJsonBody,
} from './streamResolver';

import type { HttpRequest, HttpResponse, HttpTransport } from './streamResolver.types';

const NOW = 1_700_000_000_000;
const STREAM_URL =
  'https://edge1.example-cdn.test/v1/edge/streams/origin.room/llhls.m3u8?token=abc';
const CHALLENGE_HTML =
  '<!DOCTYPE html><html><head><title>Just a moment...</title></head>' +
  '<body><script src="/cdn-cgi/challenge-platform/h/b/orchestrate"></script></body></html>';

const jsonResponse = (body: unknown, status = 200): HttpResponse => {
  return { status, contentType: 'application/json', bodyText: JSON.stringify(body) };
};

const htmlResponse = (bodyText: string, status: number): HttpResponse => {
  return { status, contentType: 'text/html; charset=utf-8', bodyText };
};

const createScriptedTransport = (responses: (HttpResponse | Error)[]) => {
  const requests: HttpRequest[] = [];

  const transport: HttpTransport = (request) => {
    requests.push(request);
    const next = responses.shift();

    if (next === undefined) {
      return Promise.reject(new Error('unexpected extra request'));
    }

    return next instanceof Error ? Promise.reject(next) : Promise.resolve(next);
  };

  return { transport, requests };
};

describe('mapRoomStatus', () => {
  it.each([
    ['public', 'public'],
    ['Public', 'public'],
    ['offline', 'offline'],
    ['notconnected', 'offline'],
    ['not_connected', 'offline'],
    ['away', 'away'],
    ['private', 'private'],
    ['private spy', 'private'],
    ['group', 'group'],
    ['hidden', 'hidden'],
    ['password protected', 'password'],
    ['  PASSWORD-PROTECTED ', 'password'],
    ['something new', 'unknown'],
    [undefined, 'unknown'],
    [42, 'unknown'],
  ])('maps %p to %p', (rawStatus, expected) => {
    expect(mapRoomStatus(rawStatus)).toBe(expected);
  });
});

describe('isValidRoomSlug', () => {
  it('accepts normalised usernames and rejects anything that could alter the request', () => {
    expect(isValidRoomSlug('demo_room-1')).toBe(true);
    expect(isValidRoomSlug('')).toBe(false);
    expect(isValidRoomSlug('../admin')).toBe(false);
    expect(isValidRoomSlug('name with space')).toBe(false);
    expect(isValidRoomSlug('a'.repeat(65))).toBe(false);
  });
});

describe('parseEdgeHlsResponse', () => {
  it('returns a playable stream for a public room', () => {
    const body = { success: true, url: STREAM_URL, room_status: 'public', hidden_message: '' };

    expect(parseEdgeHlsResponse(body, NOW)).toEqual({
      kind: 'playable',
      hlsUrl: STREAM_URL,
      resolvedAt: NOW,
    });
  });

  it('accepts extra fields and a missing room_status when a stream URL is present', () => {
    const body = { success: true, url: STREAM_URL, token_id: 'abc', edge: 'x' };

    expect(parseEdgeHlsResponse(body, NOW)).toMatchObject({ kind: 'playable' });
  });

  it.each([
    ['offline', 'offline'],
    ['away', 'away'],
    ['private', 'private'],
    ['group', 'group'],
    ['password protected', 'password'],
  ] as const)('maps success:false with %p to unavailable %p', (roomStatus, reason) => {
    const body = { success: false, url: '', room_status: roomStatus, hidden_message: '' };

    expect(parseEdgeHlsResponse(body, NOW)).toEqual({ kind: 'unavailable', reason, message: null });
  });

  it('keeps the hidden-show message for display', () => {
    const body = {
      success: false,
      url: '',
      room_status: 'hidden',
      hidden_message: '  Back in 10 minutes  ',
    };

    expect(parseEdgeHlsResponse(body, NOW)).toEqual({
      kind: 'unavailable',
      reason: 'hidden',
      message: 'Back in 10 minutes',
    });
  });

  it('trusts a non-public status over a URL that came with it', () => {
    const body = { success: true, url: STREAM_URL, room_status: 'private' };

    expect(parseEdgeHlsResponse(body, NOW)).toMatchObject({
      kind: 'unavailable',
      reason: 'private',
    });
  });

  it.each([
    ['not JSON', undefined],
    ['an array', []],
    ['missing success', { url: STREAM_URL }],
    ['success with a non-https URL', { success: true, url: 'http://insecure.test/a.m3u8' }],
    ['success with an empty URL', { success: true, url: '', room_status: 'public' }],
    ['public but refused', { success: false, url: '', room_status: 'public' }],
    ['refused with an unknown status', { success: false, url: '', room_status: 'mystery' }],
  ])('returns null (try the fallback) for %s', (_, body) => {
    expect(parseEdgeHlsResponse(body, NOW)).toBeNull();
  });
});

describe('parseChatVideoContext', () => {
  it('returns a playable stream for a public room', () => {
    const body = { room_status: 'public', hls_source: STREAM_URL, broadcaster_username: 'x' };

    expect(parseChatVideoContext(body, NOW)).toEqual({
      kind: 'playable',
      hlsUrl: STREAM_URL,
      resolvedAt: NOW,
    });
  });

  it('maps non-public statuses to unavailable', () => {
    const body = { room_status: 'away', hls_source: '' };

    expect(parseChatVideoContext(body, NOW)).toEqual({
      kind: 'unavailable',
      reason: 'away',
      message: null,
    });
  });

  it('treats a public room without a stream URL as unavailable', () => {
    expect(parseChatVideoContext({ room_status: 'public', hls_source: '' }, NOW)).toEqual({
      kind: 'unavailable',
      reason: 'unknown',
      message: null,
    });
  });

  it('returns null when room_status is missing', () => {
    expect(parseChatVideoContext({ hls_source: STREAM_URL }, NOW)).toBeNull();
  });
});

describe('classifyHttpResponse', () => {
  it('passes 2xx JSON through', () => {
    expect(classifyHttpResponse(jsonResponse({ success: true }))).toEqual({ kind: 'ok' });
  });

  it('detects challenge pages on 403, 503 and even 200', () => {
    for (const status of [403, 503, 200]) {
      expect(classifyHttpResponse(htmlResponse(CHALLENGE_HTML, status))).toEqual({
        kind: 'failed',
        resolution: { kind: 'blocked', reason: 'challenge', httpStatus: status },
      });
    }
  });

  it('counts a generic captcha mention only on error pages', () => {
    const page = '<html><body><script src="/recaptcha.js"></script></body></html>';

    expect(classifyHttpResponse(htmlResponse(page, 200))).toEqual({ kind: 'ok' });
    expect(classifyHttpResponse(htmlResponse(page, 403))).toMatchObject({
      resolution: { kind: 'blocked', reason: 'challenge' },
    });
  });

  it('detects geo blocks by status 451 or by wording', () => {
    expect(classifyHttpResponse(htmlResponse('<html>Gone</html>', 451))).toMatchObject({
      resolution: { kind: 'blocked', reason: 'geo', httpStatus: 451 },
    });
    expect(
      classifyHttpResponse(
        htmlResponse('<html><p>This site is not available in your region.</p></html>', 403),
      ),
    ).toMatchObject({ resolution: { kind: 'blocked', reason: 'geo', httpStatus: 403 } });
  });

  it('maps 429 to rate-limited and other 401/403 to forbidden', () => {
    expect(classifyHttpResponse(jsonResponse({}, 429))).toMatchObject({
      resolution: { kind: 'blocked', reason: 'rate-limited' },
    });
    expect(classifyHttpResponse(jsonResponse({}, 403))).toMatchObject({
      resolution: { kind: 'blocked', reason: 'forbidden' },
    });
    expect(classifyHttpResponse(jsonResponse({}, 401))).toMatchObject({
      resolution: { kind: 'blocked', reason: 'forbidden' },
    });
  });

  it('reports 404 separately and other statuses as unexpected', () => {
    expect(classifyHttpResponse(htmlResponse('<html>404</html>', 404))).toEqual({
      kind: 'not-found',
    });
    expect(classifyHttpResponse(jsonResponse({}, 502))).toEqual({
      kind: 'failed',
      resolution: { kind: 'error', reason: 'unexpected-response', detail: 'HTTP 502' },
    });
  });
});

describe('parseJsonBody', () => {
  it('returns undefined for malformed JSON', () => {
    expect(parseJsonBody('{"success": tru')).toBeUndefined();
    expect(parseJsonBody('<html></html>')).toBeUndefined();
    expect(parseJsonBody('{"a":1}')).toEqual({ a: 1 });
  });
});

describe('createStreamResolver', () => {
  const options = { origin: 'https://site.test', now: () => NOW };

  it('posts the normalised room slug to the edge endpoint and returns the stream', async () => {
    const { transport, requests } = createScriptedTransport([
      jsonResponse({ success: true, url: STREAM_URL, room_status: 'public' }),
    ]);
    const resolver = createStreamResolver({ ...options, transport });

    await expect(resolver.resolve('  Demo_Room ')).resolves.toMatchObject({ kind: 'playable' });
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      url: 'https://site.test/get_edge_hls_url_ajax/',
      method: 'POST',
      body: 'room_slug=demo_room&bandwidth=high',
    });
    expect(requests[0]?.headers['X-Requested-With']).toBe('XMLHttpRequest');
  });

  it('never caches: each resolve makes a fresh request (stream URLs are single-use)', async () => {
    const { transport, requests } = createScriptedTransport([
      jsonResponse({ success: true, url: STREAM_URL, room_status: 'public' }),
      jsonResponse({ success: true, url: STREAM_URL, room_status: 'public' }),
    ]);
    const resolver = createStreamResolver({ ...options, transport });

    await resolver.resolve('demo_room');
    await resolver.resolve('demo_room');

    expect(requests).toHaveLength(2);
  });

  it('falls back to chatvideocontext when the edge response is not recognised', async () => {
    const { transport, requests } = createScriptedTransport([
      htmlResponse('<html>moved</html>', 404),
      jsonResponse({ room_status: 'public', hls_source: STREAM_URL }),
    ]);
    const resolver = createStreamResolver({ ...options, transport });

    await expect(resolver.resolve('demo_room')).resolves.toMatchObject({
      kind: 'playable',
      hlsUrl: STREAM_URL,
    });
    expect(requests[1]).toMatchObject({
      url: 'https://site.test/api/chatvideocontext/demo_room/',
      method: 'GET',
    });
  });

  it('treats a chatvideocontext 404 as an offline room', async () => {
    const { transport } = createScriptedTransport([
      jsonResponse({ unexpected: true }),
      htmlResponse('<html>Not found</html>', 404),
    ]);
    const resolver = createStreamResolver({ ...options, transport });

    await expect(resolver.resolve('demo_room')).resolves.toEqual({
      kind: 'unavailable',
      reason: 'offline',
      message: null,
    });
  });

  it('stops at a block instead of trying another endpoint', async () => {
    const { transport, requests } = createScriptedTransport([htmlResponse(CHALLENGE_HTML, 403)]);
    const resolver = createStreamResolver({ ...options, transport });

    await expect(resolver.resolve('demo_room')).resolves.toEqual({
      kind: 'blocked',
      reason: 'challenge',
      httpStatus: 403,
    });
    expect(requests).toHaveLength(1);
  });

  it('reports an error when neither endpoint is understood', async () => {
    const { transport } = createScriptedTransport([
      jsonResponse({}, 500),
      { status: 200, contentType: 'application/json', bodyText: 'not json' },
    ]);
    const resolver = createStreamResolver({ ...options, transport });

    await expect(resolver.resolve('demo_room')).resolves.toEqual({
      kind: 'error',
      reason: 'unexpected-response',
      detail: 'edge: HTTP 500; context: unexpected response shape',
    });
  });

  it('maps timeouts and network failures without trying the fallback', async () => {
    const timeout = createScriptedTransport([new RequestTimeoutError('https://site.test', 10)]);
    const network = createScriptedTransport([new TypeError('Network request failed')]);

    await expect(
      createStreamResolver({ ...options, transport: timeout.transport }).resolve('demo_room'),
    ).resolves.toMatchObject({ kind: 'error', reason: 'timeout' });
    await expect(
      createStreamResolver({ ...options, transport: network.transport }).resolve('demo_room'),
    ).resolves.toEqual({ kind: 'error', reason: 'network', detail: 'Network request failed' });
    expect(timeout.requests).toHaveLength(1);
    expect(network.requests).toHaveLength(1);
  });

  it('rethrows aborts so callers can ignore cancelled resolves', async () => {
    const abortError = new Error('Aborted');

    abortError.name = 'AbortError';
    const { transport } = createScriptedTransport([abortError]);

    await expect(
      createStreamResolver({ ...options, transport }).resolve('demo_room'),
    ).rejects.toThrow('Aborted');
  });

  it('answers invalid usernames as offline without any request', async () => {
    const { transport, requests } = createScriptedTransport([]);
    const resolver = createStreamResolver({ ...options, transport });

    await expect(resolver.resolve('no such/room')).resolves.toMatchObject({
      kind: 'unavailable',
      reason: 'offline',
    });
    expect(requests).toHaveLength(0);
  });
});
