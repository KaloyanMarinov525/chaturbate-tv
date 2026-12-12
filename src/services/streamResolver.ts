// ALL stream URL resolution lives in this module: this file plus streamResolver.constants.ts
// (endpoints, patterns, timeouts) and streamResolver.types.ts. When the site changes how its
// player gets the HLS URL, these are the only files to update, along with the mock site that
// imitates it (scripts/serve-mock-site.mjs). The origin comes from EXPO_PUBLIC_SITE_ORIGIN.
//
// Observed behaviour this module is built around (checked against live rooms):
// - `POST /get_edge_hls_url_ajax/` (form: room_slug, bandwidth) answers JSON
//   `{ success, url, room_status, hidden_message }` with no cookies, CSRF token or Referer.
//   Unknown rooms come back as `success: false, room_status: "offline"`.
// - `GET /api/chatvideocontext/<room>/` answers JSON with `room_status` and `hls_source`, or an
//   HTML 404 for unknown rooms. It is only the fallback for when the first endpoint stops
//   answering in the expected shape.
// - The returned master playlist URL is SINGLE-USE: the first GET succeeds and later ones get 403.
//   Results are therefore never cached; every play or retry resolves a fresh URL.
//
// Blocked and challenge responses are reported as a `blocked` state for the UI. They are never
// bypassed.
import { z } from 'zod';

import { normalizeUsername } from '@/features/rooms/model/room';

import { fetchWithTimeout, isAbortError, RequestTimeoutError } from './http/fetchWithTimeout';
import {
  BODY_SNIPPET_LENGTH,
  CHALLENGE_MARKERS,
  CHAT_VIDEO_CONTEXT_PATH,
  EDGE_HLS_PATH,
  ERROR_PAGE_CHALLENGE_MARKER,
  GEO_BLOCK_PATTERN,
  HTTPS_URL_PATTERN,
  ROOM_SLUG_PATTERN,
  STREAM_RESOLVE_TIMEOUT_MS,
} from './streamResolver.constants';

import type {
  BlockedReason,
  CreateStreamResolverOptions,
  HttpClassification,
  HttpResponse,
  HttpTransport,
  RoomStatus,
  StepContext,
  StepOutcome,
  StreamResolution,
  StreamResolver,
} from './streamResolver.types';

// ---------------------------------------------------------------------------------------------
// HTTP transport (injectable for tests)
// ---------------------------------------------------------------------------------------------

export const fetchHttpTransport: HttpTransport = async ({
  url,
  method,
  headers,
  body,
  signal,
  timeoutMs,
}) => {
  const response = await fetchWithTimeout(url, { method, headers, body, signal, timeoutMs });

  return {
    status: response.status,
    contentType: response.headers.get('content-type') ?? '',
    bodyText: await response.text(),
  };
};

/** Maps the site's free-form `room_status` strings ("password protected", "Away", ...) to ours. */
// ---------------------------------------------------------------------------------------------
// Pure parsing (unit tested)
// ---------------------------------------------------------------------------------------------

export const mapRoomStatus = (rawStatus: unknown): RoomStatus => {
  if (typeof rawStatus !== 'string') {
    return 'unknown';
  }

  const status = rawStatus
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, ' ');

  switch (status) {
    case 'public':
      return 'public';
    case 'offline':
    case 'not connected':
    case 'notconnected':
      return 'offline';
    case 'away':
      return 'away';
    case 'private':
    case 'private show':
    case 'private spy':
      return 'private';
    case 'group':
    case 'group show':
      return 'group';
    case 'hidden':
    case 'hidden show':
      return 'hidden';
    case 'password':
    case 'password protected':
      return 'password';
    default:
      return 'unknown';
  }
};

export const isValidRoomSlug = (slug: string): boolean => {
  return ROOM_SLUG_PATTERN.test(slug);
};

const isHttpsUrl = (value: string): boolean => {
  return HTTPS_URL_PATTERN.test(value);
};

const toMessage = (value: string | undefined): string | null => {
  const message = value?.trim() ?? '';

  return message.length > 0 ? message : null;
};

const edgeHlsResponseSchema = z.object({
  success: z.boolean(),
  url: z.string().catch(''),
  room_status: z.string().optional().catch(undefined),
  hidden_message: z.string().optional().catch(undefined),
});

const chatVideoContextSchema = z.object({
  room_status: z.string(),
  hls_source: z.string().optional().catch(undefined),
  hidden_message: z.string().optional().catch(undefined),
});

/**
 * Turns a status plus an optional stream URL into a resolution. Returns null when the combination
 * is not understood (so the caller can try another endpoint).
 */
const resolveFromStatus = (
  status: RoomStatus,
  streamUrl: string,
  hiddenMessage: string | undefined,
  now: number,
): StreamResolution | null => {
  if (status !== 'public' && status !== 'unknown') {
    return { kind: 'unavailable', reason: status, message: toMessage(hiddenMessage) };
  }

  if (isHttpsUrl(streamUrl)) {
    return { kind: 'playable', hlsUrl: streamUrl, resolvedAt: now };
  }

  return null;
};

/** Parses the edge endpoint's JSON. Null means "shape not recognised": try the fallback. */
export const parseEdgeHlsResponse = (body: unknown, now: number): StreamResolution | null => {
  const parsed = edgeHlsResponseSchema.safeParse(body);

  if (!parsed.success) {
    return null;
  }

  const { success, url, room_status: rawStatus, hidden_message: hiddenMessage } = parsed.data;
  const status = mapRoomStatus(rawStatus);

  if (!success && status === 'public') {
    // A public room the endpoint refused to resolve: let the fallback have a go.
    return null;
  }

  return resolveFromStatus(status, success ? url : '', hiddenMessage, now);
};

/** Parses `chatvideocontext` JSON. Null means "shape not recognised". */
export const parseChatVideoContext = (body: unknown, now: number): StreamResolution | null => {
  const parsed = chatVideoContextSchema.safeParse(body);

  if (!parsed.success) {
    return null;
  }

  const {
    room_status: rawStatus,
    hls_source: hlsSource,
    hidden_message: hiddenMessage,
  } = parsed.data;
  const status = mapRoomStatus(rawStatus);
  const resolution = resolveFromStatus(status, hlsSource ?? '', hiddenMessage, now);

  if (resolution !== null) {
    return resolution;
  }

  // A recognised payload without a usable stream: the room is not watchable right now.
  return { kind: 'unavailable', reason: 'unknown', message: toMessage(hiddenMessage) };
};

const isSuccessStatus = (status: number): boolean => {
  return status >= 200 && status < 300;
};

const looksLikeChallengePage = ({ status, bodyText }: HttpResponse): boolean => {
  const snippet = bodyText.slice(0, BODY_SNIPPET_LENGTH).toLowerCase();

  if (CHALLENGE_MARKERS.some((marker) => snippet.includes(marker))) {
    return true;
  }

  return !isSuccessStatus(status) && snippet.includes(ERROR_PAGE_CHALLENGE_MARKER);
};

const looksLikeGeoBlock = (bodyText: string): boolean => {
  return GEO_BLOCK_PATTERN.test(bodyText.slice(0, BODY_SNIPPET_LENGTH));
};

const isHtml = (response: HttpResponse): boolean => {
  return (
    response.contentType.toLowerCase().includes('text/html') ||
    /^\s*<(!doctype|html)/i.test(response.bodyText)
  );
};

/**
 * Sorts an HTTP response into "fine, parse it", "not found" or a terminal failure state.
 * Challenge pages are detected even on 200, because some protections answer with 200 HTML.
 */
export const classifyHttpResponse = (response: HttpResponse): HttpClassification => {
  const { status, bodyText } = response;
  const blocked = (reason: BlockedReason): HttpClassification => ({
    kind: 'failed',
    resolution: { kind: 'blocked', reason, httpStatus: status },
  });

  if (isHtml(response) && looksLikeChallengePage(response)) {
    return blocked('challenge');
  }

  if (status === 451 || ((status === 403 || isHtml(response)) && looksLikeGeoBlock(bodyText))) {
    return blocked('geo');
  }

  if (status === 429) {
    return blocked('rate-limited');
  }

  if (status === 401 || status === 403) {
    return blocked('forbidden');
  }

  if (status === 404) {
    return { kind: 'not-found' };
  }

  if (!isSuccessStatus(status)) {
    return {
      kind: 'failed',
      resolution: { kind: 'error', reason: 'unexpected-response', detail: `HTTP ${status}` },
    };
  }

  return { kind: 'ok' };
};

export const parseJsonBody = (bodyText: string): unknown => {
  try {
    return JSON.parse(bodyText) as unknown;
  } catch {
    return undefined;
  }
};

// ---------------------------------------------------------------------------------------------
// Strategy chain
// ---------------------------------------------------------------------------------------------

const resolved = (resolution: StreamResolution): StepOutcome => {
  return { kind: 'resolved', resolution };
};

/** Blocked is terminal (no retrying elsewhere); other failures let the next strategy try. */
const outcomeForFailure = (resolution: StreamResolution, label: string): StepOutcome => {
  if (resolution.kind === 'blocked') {
    return resolved(resolution);
  }

  const detail = resolution.kind === 'error' ? resolution.detail : resolution.kind;

  return { kind: 'unrecognised', detail: `${label}: ${detail}` };
};

const requestEdgeHls = async (context: StepContext): Promise<StepOutcome> => {
  const response = await context.transport({
    url: `${context.origin}${EDGE_HLS_PATH}`,
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: `room_slug=${encodeURIComponent(context.slug)}&bandwidth=high`,
    signal: context.signal,
    timeoutMs: STREAM_RESOLVE_TIMEOUT_MS,
  });
  const classification = classifyHttpResponse(response);

  if (classification.kind === 'failed') {
    return outcomeForFailure(classification.resolution, 'edge');
  }

  if (classification.kind === 'not-found') {
    return { kind: 'unrecognised', detail: 'edge: endpoint returned 404' };
  }

  const resolution = parseEdgeHlsResponse(parseJsonBody(response.bodyText), context.now());

  return resolution === null
    ? { kind: 'unrecognised', detail: 'edge: unexpected response shape' }
    : resolved(resolution);
};

const requestChatVideoContext = async (context: StepContext): Promise<StepOutcome> => {
  const response = await context.transport({
    url: `${context.origin}${CHAT_VIDEO_CONTEXT_PATH}${encodeURIComponent(context.slug)}/`,
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: context.signal,
    timeoutMs: STREAM_RESOLVE_TIMEOUT_MS,
  });
  const classification = classifyHttpResponse(response);

  if (classification.kind === 'failed') {
    return outcomeForFailure(classification.resolution, 'context');
  }

  if (classification.kind === 'not-found') {
    // This endpoint answers 404 for rooms that do not exist.
    return resolved({ kind: 'unavailable', reason: 'offline', message: null });
  }

  const resolution = parseChatVideoContext(parseJsonBody(response.bodyText), context.now());

  return resolution === null
    ? { kind: 'unrecognised', detail: 'context: unexpected response shape' }
    : resolved(resolution);
};

const resolutionForThrown = (error: unknown): StreamResolution => {
  if (isAbortError(error)) {
    throw error;
  }

  if (error instanceof RequestTimeoutError) {
    return { kind: 'error', reason: 'timeout', detail: error.message };
  }

  const detail = error instanceof Error ? error.message : String(error);

  return { kind: 'error', reason: 'network', detail };
};

export const createStreamResolver = ({
  transport = fetchHttpTransport,
  origin,
  now = Date.now,
}: CreateStreamResolverOptions): StreamResolver => {
  const strategies = [requestEdgeHls, requestChatVideoContext];

  return {
    resolve: async (username, options = {}) => {
      const slug = normalizeUsername(username);

      if (!isValidRoomSlug(slug)) {
        return { kind: 'unavailable', reason: 'offline', message: null };
      }

      const context: StepContext = { slug, transport, origin, signal: options.signal, now };
      const unrecognisedDetails: string[] = [];

      for (const strategy of strategies) {
        try {
          const outcome = await strategy(context);

          if (outcome.kind === 'resolved') {
            return outcome.resolution;
          }

          unrecognisedDetails.push(outcome.detail);
        } catch (error) {
          // Network and timeout failures would hit the fallback too, so stop here.
          return resolutionForThrown(error);
        }
      }

      return {
        kind: 'error',
        reason: 'unexpected-response',
        detail: unrecognisedDetails.join('; '),
      };
    },
  };
};
