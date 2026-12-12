/** The affiliate online-rooms feed, on the site origin from EXPO_PUBLIC_SITE_ORIGIN. */
export const FEED_PATH = '/api/public/affiliates/onlinerooms/';

export const FEED_PAGE_SIZE = 500;

/** Safety cap: 20 pages x 500 rooms. Beyond this the snapshot is marked truncated. */
export const FEED_MAX_PAGES = 20;

export const FEED_REQUEST_TIMEOUT_MS = 20_000;
