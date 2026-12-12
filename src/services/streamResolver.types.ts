// ---------------------------------------------------------------------------------------------
// Public contract
// ---------------------------------------------------------------------------------------------

export type UnavailableReason =
  'offline' | 'away' | 'private' | 'group' | 'hidden' | 'password' | 'unknown';

export type BlockedReason = 'geo' | 'rate-limited' | 'challenge' | 'forbidden';

export type StreamErrorReason = 'network' | 'timeout' | 'unexpected-response';

export interface PlayableStream {
  kind: 'playable';
  hlsUrl: string;
  resolvedAt: number;
}

export interface UnavailableStream {
  kind: 'unavailable';
  reason: UnavailableReason;
  message: string | null;
}

export interface BlockedStream {
  kind: 'blocked';
  reason: BlockedReason;
  httpStatus: number | null;
}

export interface StreamLookupError {
  kind: 'error';
  reason: StreamErrorReason;
  detail: string;
}

export type StreamResolution =
  PlayableStream | UnavailableStream | BlockedStream | StreamLookupError;

export interface ResolveOptions {
  /** Aborting rejects the promise with an AbortError; every other failure resolves to a state. */
  signal?: AbortSignal;
}

export interface StreamResolver {
  resolve: (username: string, options?: ResolveOptions) => Promise<StreamResolution>;
}

// ---------------------------------------------------------------------------------------------
// HTTP transport (injectable for tests)
// ---------------------------------------------------------------------------------------------

export interface HttpRequest {
  url: string;
  method: 'GET' | 'POST';
  headers: Record<string, string>;
  body?: string;
  signal?: AbortSignal;
  timeoutMs: number;
}

export interface HttpResponse {
  status: number;
  contentType: string;
  bodyText: string;
}

export type HttpTransport = (request: HttpRequest) => Promise<HttpResponse>;

// ---------------------------------------------------------------------------------------------
// Pure parsing (unit tested)
// ---------------------------------------------------------------------------------------------

export type RoomStatus = 'public' | UnavailableReason;

export interface HttpOk {
  kind: 'ok';
}

export interface HttpNotFound {
  kind: 'not-found';
}

export interface HttpFailed {
  kind: 'failed';
  resolution: StreamResolution;
}

export type HttpClassification = HttpOk | HttpNotFound | HttpFailed;

// ---------------------------------------------------------------------------------------------
// Strategy chain
// ---------------------------------------------------------------------------------------------

export interface StepResolved {
  kind: 'resolved';
  resolution: StreamResolution;
}

export interface StepUnrecognised {
  kind: 'unrecognised';
  detail: string;
}

export type StepOutcome = StepResolved | StepUnrecognised;

export interface StepContext {
  slug: string;
  transport: HttpTransport;
  origin: string;
  signal: AbortSignal | undefined;
  now: () => number;
}

export interface CreateStreamResolverOptions {
  transport?: HttpTransport;
  /** `http(s)://host[:port]` of the real or the mock site (EXPO_PUBLIC_SITE_ORIGIN). */
  origin: string;
  now?: () => number;
}
