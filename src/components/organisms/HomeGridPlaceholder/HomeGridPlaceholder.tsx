import { useCallback } from 'react';

import { EmptyState, ErrorState } from '@/components/molecules/StateView';
import { RoomGridSkeleton } from '@/components/organisms/RoomGridSkeleton';
import { useVisibleRooms } from '@/features/home/hooks/useVisibleRooms';
import { useRoomFiltersStore } from '@/features/home/store/roomFiltersStore';
import { describeFeedError } from '@/features/rooms/api/describeFeedError';
import { useCachedRoomsSnapshot } from '@/features/rooms/hooks/useCachedRoomsSnapshot';
import { areDefaultRoomFilters } from '@/features/rooms/model/selectors';

import type { HomeGridPlaceholderProps } from './HomeGridPlaceholder.types';

/**
 * What Home's grid area shows when there are no cards: loading, feed error, no live rooms, or no
 * rooms left after the filters. Returns null otherwise.
 */
export const HomeGridPlaceholder = ({ wantsFocus }: HomeGridPlaceholderProps) => {
  const { data: snapshot, isPending, error, refetch } = useCachedRoomsSnapshot();
  const { visibleRooms } = useVisibleRooms();
  const filters = useRoomFiltersStore((state) => state.filters);
  const resetFilters = useRoomFiltersStore((state) => state.reset);

  const handleRetry = useCallback(() => {
    void refetch({ cancelRefetch: false });
  }, [refetch]);

  if (snapshot === undefined && isPending) {
    return <RoomGridSkeleton />;
  }

  if (snapshot === undefined && error) {
    const description = describeFeedError(error);

    return (
      <ErrorState
        title={description.title}
        message={description.message}
        primaryAction={description.canRetry ? { label: 'Retry', onPress: handleRetry } : undefined}
        focusPrimaryAction={description.canRetry && wantsFocus}
      />
    );
  }

  if (snapshot === undefined) {
    return null;
  }

  if (snapshot.rooms.length === 0) {
    return (
      <EmptyState
        title="No rooms are live right now"
        message="The list refreshes automatically every couple of minutes."
        primaryAction={{ label: 'Refresh', onPress: handleRetry }}
        focusPrimaryAction={wantsFocus}
      />
    );
  }

  if (visibleRooms.length === 0) {
    return (
      <EmptyState
        title="No rooms match these filters"
        message="Try another gender or tag."
        primaryAction={
          areDefaultRoomFilters(filters)
            ? undefined
            : { label: 'Clear filters', onPress: resetFilters }
        }
      />
    );
  }

  return null;
};
