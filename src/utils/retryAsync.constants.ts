/** Wait before the first retry; it doubles for each retry after that (1 s, 2 s, 4 s, …). */
export const RETRY_BASE_DELAY_MS = 1_000;

export const RETRY_MAX_DELAY_MS = 30_000;
