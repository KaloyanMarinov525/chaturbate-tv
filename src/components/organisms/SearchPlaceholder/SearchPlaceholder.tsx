import { useCallback } from 'react';

import { EmptyState, ErrorState } from '@/components/molecules/StateView';
import { RoomGridSkeleton } from '@/components/organisms/RoomGridSkeleton';
import { describeFeedError } from '@/features/rooms/api/describeFeedError';
import { useCachedRoomsSnapshot } from '@/features/rooms/hooks/useCachedRoomsSnapshot';

import type { SearchPlaceholderProps } from './SearchPlaceholder.types';

/** What replaces the results grid: loading, feed error, idle hint or no results. Null = grid. */
export const SearchPlaceholder = ({
  settledQuery,
  resultCount,
  usernameToOpen,
  onOpenUsername,
}: SearchPlaceholderProps) => {
  const { data: snapshot, isPending, error, refetch } = useCachedRoomsSnapshot();

  const handleRetry = useCallback(() => {
    void refetch({ cancelRefetch: false });
  }, [refetch]);

  if (snapshot === undefined && isPending) {
    return <RoomGridSkeleton rowCount={1} />;
  }

  if (snapshot === undefined && error) {
    const description = describeFeedError(error);

    return (
      <ErrorState
        title={description.title}
        message={`Search needs the room list. ${description.message}`}
        primaryAction={description.canRetry ? { label: 'Retry', onPress: handleRetry } : undefined}
      />
    );
  }

  if (settledQuery.trim().length === 0) {
    return (
      <EmptyState
        title="Search live rooms"
        message="Type part of a username, or start with # to search tags (for example #music)."
      />
    );
  }

  if (resultCount > 0) {
    return null;
  }

  return (
    <EmptyState
      title={`No live rooms match “${settledQuery.trim()}”`}
      message={
        usernameToOpen
          ? 'The room may be offline or not in the list. You can still try to open it by name.'
          : 'Try a shorter part of the name or a different tag.'
      }
      primaryAction={
        usernameToOpen
          ? { label: `Open room “${usernameToOpen}”`, onPress: onOpenUsername }
          : undefined
      }
    />
  );
};
