export const STREAM_RESOLVE_TIMEOUT_MS = 10_000;

export const SITE_ORIGIN = 'https://chaturbate.com';

export const EDGE_HLS_PATH = '/get_edge_hls_url_ajax/';

export const CHAT_VIDEO_CONTEXT_PATH = '/api/chatvideocontext/';

export const ROOM_SLUG_PATTERN = /^[a-z0-9_-]{1,64}$/;

export const HTTPS_URL_PATTERN = /^https:\/\/[^\s/?#]+\/\S*$/;

export const CHALLENGE_MARKERS = [
  'cf-chl',
  'challenge-platform',
  'cf_chl_opt',
  'just a moment...',
  'attention required! | cloudflare',
];

/** Too generic for 200 pages (scripts mention it), but telling on an error page. */
export const ERROR_PAGE_CHALLENGE_MARKER = 'captcha';

export const GEO_BLOCK_PATTERN =
  /(not available|unavailable|restricted|blocked)[^.]{0,40}\b(country|region|location|state|jurisdiction)\b/i;

export const BODY_SNIPPET_LENGTH = 4_000;
