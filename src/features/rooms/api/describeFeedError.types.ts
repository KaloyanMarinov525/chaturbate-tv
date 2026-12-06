export interface FeedErrorDescription {
  title: string;
  message: string;
  /** False when retrying cannot help until the app is rebuilt (missing config). */
  canRetry: boolean;
}
