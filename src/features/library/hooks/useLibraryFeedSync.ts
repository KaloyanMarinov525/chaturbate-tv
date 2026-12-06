import { useEffect } from 'react';

import { refreshEntriesFromFeed } from '@/features/library/model/libraryLists';
import { favouritesList, recentsList } from '@/features/library/store/libraryStores';
import { useRoomIndex } from '@/features/rooms/hooks/useRoomIndex';

/**
 * Refreshes stored favourites and recents (thumbnails) from each new snapshot, so offline cards
 * look current. Mount it once, on the screen that keeps the snapshot fresh (Home); it is
 * idempotent, so a second mount only costs a comparison.
 */
export function useLibraryFeedSync(): void {
  const roomIndex = useRoomIndex();

  useEffect(() => {
    if (roomIndex === null) {
      return;
    }

    favouritesList.update((entries) => refreshEntriesFromFeed(entries, roomIndex));
    recentsList.update((entries) => refreshEntriesFromFeed(entries, roomIndex));
  }, [roomIndex]);
}
