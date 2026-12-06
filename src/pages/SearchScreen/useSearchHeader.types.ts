/** State SearchScreen owns; the hook reads the snapshot (for suggested tags) itself. */
export interface UseSearchHeaderOptions {
  query: string;
  onQueryChange: (query: string) => void;
  /** Matching rooms; "Open <username>" shows only alongside results. */
  resultCount: number;
  /** The username the query could open directly, or null. */
  usernameToOpen: string | null;
  onOpenUsername: () => void;
}
