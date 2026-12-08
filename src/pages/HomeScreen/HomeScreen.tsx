import { useIsFocused } from 'expo-router';
import { useCallback, useRef } from 'react';

import { Screen } from '@/components/atoms/Screen';
import { ScreenScroll } from '@/components/atoms/ScreenScroll';
import { SectionTitle } from '@/components/molecules/SectionTitle';
import { FilterBar } from '@/components/organisms/FilterBar';
import { HomeGridPlaceholder } from '@/components/organisms/HomeGridPlaceholder';
import { LibraryRowSection } from '@/components/organisms/LibraryRowSection';
import { RoomGrid } from '@/components/organisms/RoomGrid';
import { useBackToTop } from '@/features/home/hooks/useBackToTop';
import { useInitialListFocus } from '@/features/home/hooks/useInitialListFocus';
import { useVisibleRooms } from '@/features/home/hooks/useVisibleRooms';
import { useLibraryEntries, useToggleFavouriteRoom } from '@/features/library/hooks/useLibrary';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { useListFocusRestore } from '@/features/rooms/hooks/useListFocusRestore';
import { useRoomsSnapshotRefresh } from '@/features/rooms/hooks/useRoomsSnapshotRefresh';

import { useHomeHeader } from './useHomeHeader';

import type { ScreenScrollHandle } from '@/components/atoms/ScreenScroll';
import type { RoomGridHandle } from '@/components/organisms/RoomGrid';
import type { Room } from '@/features/rooms/model/room.types';

/**
 * Home keeps the room snapshot loaded and refreshed (every other reader uses the cache) and
 * coordinates TV focus between its lists; each section reads its own data.
 */
export const HomeScreen = () => {
  const isScreenFocused = useIsFocused();

  useRoomsSnapshotRefresh(isScreenFocused);

  const { visibleRooms, visibleUsernames } = useVisibleRooms();
  const favouriteCount = useLibraryEntries('favourites').length;
  const recentCount = useLibraryEntries('recents').length;
  const scrollRef = useRef<ScreenScrollHandle>(null);
  const gridRef = useRef<RoomGridHandle>(null);
  const openRoom = useOpenRoom();
  const toggleFavouriteRoom = useToggleFavouriteRoom();
  const { initialListId, wantsFallbackFocus, markCardFocused, rearmInitialFocus } =
    useInitialListFocus([
      { listId: 'favourites', count: favouriteCount },
      { listId: 'recents', count: recentCount },
      { listId: 'grid', count: visibleRooms.length },
    ]);

  const scrollToGridItem = useCallback((index: number) => {
    if (gridRef.current) {
      scrollRef.current?.scrollToPosition(gridRef.current.getItemTop(index));
    }
  }, []);

  const gridFocus = useListFocusRestore({
    listId: 'grid',
    usernames: visibleUsernames,
    scrollToIndex: scrollToGridItem,
    wantsInitialFocus: initialListId === 'grid',
    onCardFocus: markCardFocused,
    onRequestFocusElsewhere: rearmInitialFocus,
  });

  const revealSection = useCallback((sectionTop: number) => {
    scrollRef.current?.revealSection(sectionTop);
  }, []);

  const getScrollOffset = useCallback(() => scrollRef.current?.getScrollOffset() ?? 0, []);

  const returnToTop = useCallback(() => {
    scrollRef.current?.scrollToTop();
    rearmInitialFocus();
  }, [rearmInitialFocus]);

  useBackToTop({ getScrollOffset, returnToTop });

  const handleGridRoomPress = useCallback(
    (_: Room, index: number) => {
      openRoom('grid', visibleUsernames, index);
    },
    [openRoom, visibleUsernames],
  );

  useHomeHeader(wantsFallbackFocus);

  return (
    <Screen>
      <ScreenScroll ref={scrollRef}>
        <LibraryRowSection
          listId="favourites"
          title="Favourites"
          wantsInitialFocus={initialListId === 'favourites'}
          onCardFocus={markCardFocused}
          onRequestFocusElsewhere={rearmInitialFocus}
          onRowFocus={revealSection}
        />

        <LibraryRowSection
          listId="recents"
          title="Recently watched"
          wantsInitialFocus={initialListId === 'recents'}
          onCardFocus={markCardFocused}
          onRequestFocusElsewhere={rearmInitialFocus}
          onRowFocus={revealSection}
        />

        <FilterBar />

        {visibleRooms.length > 0 ? (
          <>
            <SectionTitle
              title="Live now"
              count={visibleRooms.length}
              hint="Hold OK on a room to add or remove a favourite"
            />

            <RoomGrid
              ref={gridRef}
              rooms={visibleRooms}
              preferredFocusIndex={gridFocus.preferredFocusIndex}
              onRoomPress={handleGridRoomPress}
              onRoomLongPress={toggleFavouriteRoom}
              onRoomFocus={gridFocus.handleRoomFocus}
              onRoomBlur={gridFocus.handleRoomBlur}
            />
          </>
        ) : (
          <HomeGridPlaceholder wantsFocus={wantsFallbackFocus} />
        )}
      </ScreenScroll>
    </Screen>
  );
};
