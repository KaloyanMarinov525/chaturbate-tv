export interface FetchWithTimeoutOptions extends Omit<RequestInit, 'signal'> {
  timeoutMs: number;
  /** Caller cancellation (e.g. React Query unmount). Aborting it rejects with the native AbortError. */
  signal?: AbortSignal;
}
