/** Home refreshes the room list this often while it is on screen and the app is in front. */
export const ROOMS_SNAPSHOT_REFRESH_INTERVAL_MS = 2 * 60_000;

/** A snapshot older than this is fetched again when Home mounts or the app returns to the front. */
export const ROOMS_SNAPSHOT_STALE_SECONDS = 60;

/** How long a snapshot nobody reads stays cached. */
export const ROOMS_SNAPSHOT_KEEP_UNUSED_SECONDS = 10 * 60;

/** Retries after a failed download (a missing campaign code is never retried). */
export const ROOMS_SNAPSHOT_RETRIES = 2;
