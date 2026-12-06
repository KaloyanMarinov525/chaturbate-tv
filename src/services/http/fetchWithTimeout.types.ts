export interface FetchWithTimeoutOptions extends Omit<RequestInit, 'signal'> {
  timeoutMs: number;
  /** Caller cancellation (e.g. an aborted RTK Query request). Rejects with the native AbortError. */
  signal?: AbortSignal;
}
