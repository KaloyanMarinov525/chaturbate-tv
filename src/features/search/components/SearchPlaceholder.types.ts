import type { CardGridLayout } from '../../rooms/hooks/useCardGridLayout';

export interface SearchPlaceholderProps {
  layout: CardGridLayout;
  hasSnapshot: boolean;
  isLoading: boolean;
  error: unknown;
  settledQuery: string;
  resultCount: number;
  usernameToOpen: string | null;
  onRetry: () => void;
  onOpenUsername: () => void;
}
