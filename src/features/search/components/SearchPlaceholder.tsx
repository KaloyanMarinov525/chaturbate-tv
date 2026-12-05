import { EmptyState, ErrorState } from '../../../ui/StateViews';
import { describeFeedError } from '../../rooms/api/describeFeedError';
import { RoomGridSkeleton } from '../../rooms/components/RoomGridSkeleton';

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

/** What replaces the results grid: loading, feed error, idle hint or no results. Null = grid. */
export function SearchPlaceholder({
  layout,
  hasSnapshot,
  isLoading,
  error,
  settledQuery,
  resultCount,
  usernameToOpen,
  onRetry,
  onOpenUsername,
}: SearchPlaceholderProps) {
  if (!hasSnapshot && isLoading) {
    return <RoomGridSkeleton layout={layout} rowCount={1} />;
  }

  if (!hasSnapshot && error) {
    const description = describeFeedError(error);

    return (
      <ErrorState
        title={description.title}
        message={`Search needs the room list. ${description.message}`}
        primaryAction={description.canRetry ? { label: 'Retry', onPress: onRetry } : undefined}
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
}
