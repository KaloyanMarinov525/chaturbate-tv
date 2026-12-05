import type { CardGridLayout } from '../../../features/rooms/hooks/useCardGridLayout';

export interface HomeGridPlaceholderProps {
  layout: CardGridLayout;
  isLoading: boolean;
  /** Error from the last fetch, only shown when there is no data at all. */
  error: unknown;
  hasSnapshot: boolean;
  totalRoomCount: number;
  visibleRoomCount: number;
  filtersAreDefault: boolean;
  /** The screen has nothing else to focus yet, so an action here should take focus. */
  wantsFocus: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
}
