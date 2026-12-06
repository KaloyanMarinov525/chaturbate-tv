/** Search state the screen owns; the placeholder reads the snapshot's loading and error itself. */
export interface SearchPlaceholderProps {
  /** The query the results belong to (lags typing by the debounce). */
  settledQuery: string;
  resultCount: number;
  usernameToOpen: string | null;
  onOpenUsername: () => void;
}
