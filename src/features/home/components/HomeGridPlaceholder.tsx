import { EmptyState, ErrorState } from '../../../ui/StateViews';
import { describeFeedError } from '../../rooms/api/describeFeedError';
import { RoomGridSkeleton } from '../../rooms/components/RoomGridSkeleton';

import type { CardGridLayout } from '../../rooms/hooks/useCardGridLayout';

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

/** Decides what the grid area shows when there are no cards to render. Returns null otherwise. */
export function HomeGridPlaceholder({
  layout,
  isLoading,
  error,
  hasSnapshot,
  totalRoomCount,
  visibleRoomCount,
  filtersAreDefault,
  wantsFocus,
  onRetry,
  onClearFilters,
}: HomeGridPlaceholderProps) {
  if (!hasSnapshot && isLoading) {
    return <RoomGridSkeleton layout={layout} />;
  }

  if (!hasSnapshot && error) {
    const description = describeFeedError(error);

    return (
      <ErrorState
        title={description.title}
        message={description.message}
        primaryAction={description.canRetry ? { label: 'Retry', onPress: onRetry } : undefined}
        focusPrimaryAction={description.canRetry && wantsFocus}
      />
    );
  }

  if (hasSnapshot && totalRoomCount === 0) {
    return (
      <EmptyState
        title="No rooms are live right now"
        message="The list refreshes automatically every couple of minutes."
        primaryAction={{ label: 'Refresh', onPress: onRetry }}
        focusPrimaryAction={wantsFocus}
      />
    );
  }

  if (hasSnapshot && visibleRoomCount === 0) {
    return (
      <EmptyState
        title="No rooms match these filters"
        message="Try another gender or tag."
        primaryAction={
          filtersAreDefault ? undefined : { label: 'Clear filters', onPress: onClearFilters }
        }
      />
    );
  }

  return null;
}
