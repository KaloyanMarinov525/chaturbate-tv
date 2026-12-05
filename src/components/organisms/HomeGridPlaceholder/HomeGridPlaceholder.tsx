import { EmptyState, ErrorState } from '@/components/molecules/StateView';
import { RoomGridSkeleton } from '@/components/organisms/RoomGridSkeleton';
import { describeFeedError } from '@/features/rooms/api/describeFeedError';

import type { HomeGridPlaceholderProps } from './HomeGridPlaceholder.types';

/** Decides what the grid area shows when there are no cards to render. Returns null otherwise. */
export const HomeGridPlaceholder = ({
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
}: HomeGridPlaceholderProps) => {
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
};
