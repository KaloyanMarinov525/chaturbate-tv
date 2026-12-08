import { useCallback, useRef, useState } from 'react';

import { Screen } from '@/components/atoms/Screen';
import { ScreenScroll } from '@/components/atoms/ScreenScroll';
import { SectionTitle } from '@/components/molecules/SectionTitle';
import { RoomGrid } from '@/components/organisms/RoomGrid';
import { SearchPlaceholder } from '@/components/organisms/SearchPlaceholder';
import { useToggleFavouriteRoom } from '@/features/library/hooks/useLibrary';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { useListFocusRestore } from '@/features/rooms/hooks/useListFocusRestore';
import { useRoomSearch } from '@/features/search/hooks/useRoomSearch';

import { useSearchHeader } from './useSearchHeader';

import type { ScreenScrollHandle } from '@/components/atoms/ScreenScroll';
import type { RoomGridHandle } from '@/components/organisms/RoomGrid';
import type { Room } from '@/features/rooms/model/room.types';

/**
 * Search owns the query for this visit and wires it into the header, results and placeholder;
 * the room list comes from the snapshot Home keeps loaded.
 */
export const SearchScreen = () => {
  const [query, setQuery] = useState('');
  const { settledQuery, results, resultUsernames, usernameToOpen } = useRoomSearch(query);
  const scrollRef = useRef<ScreenScrollHandle>(null);
  const gridRef = useRef<RoomGridHandle>(null);
  const openRoom = useOpenRoom();
  const toggleFavouriteRoom = useToggleFavouriteRoom();

  const scrollToGridItem = useCallback((index: number) => {
    if (gridRef.current) {
      scrollRef.current?.scrollToPosition(gridRef.current.getItemTop(index));
    }
  }, []);

  const { preferredFocusIndex, handleRoomFocus, handleRoomBlur } = useListFocusRestore({
    listId: 'search',
    usernames: resultUsernames,
    scrollToIndex: scrollToGridItem,
    wantsInitialFocus: false,
  });

  const handleRoomPress = useCallback(
    (_: Room, index: number) => {
      openRoom('search', resultUsernames, index);
    },
    [openRoom, resultUsernames],
  );

  const handleOpenUsername = useCallback(() => {
    if (usernameToOpen !== null) {
      openRoom('search', [usernameToOpen], 0);
    }
  }, [openRoom, usernameToOpen]);

  useSearchHeader({
    query,
    onQueryChange: setQuery,
    resultCount: results.length,
    usernameToOpen,
    onOpenUsername: handleOpenUsername,
  });

  return (
    <Screen>
      <ScreenScroll ref={scrollRef}>
        {results.length > 0 ? (
          <>
            <SectionTitle title="Results" count={results.length} />

            <RoomGrid
              ref={gridRef}
              rooms={results}
              preferredFocusIndex={preferredFocusIndex}
              onRoomPress={handleRoomPress}
              onRoomLongPress={toggleFavouriteRoom}
              onRoomFocus={handleRoomFocus}
              onRoomBlur={handleRoomBlur}
            />
          </>
        ) : (
          <SearchPlaceholder
            settledQuery={settledQuery}
            resultCount={results.length}
            usernameToOpen={usernameToOpen}
            onOpenUsername={handleOpenUsername}
          />
        )}
      </ScreenScroll>
    </Screen>
  );
};
