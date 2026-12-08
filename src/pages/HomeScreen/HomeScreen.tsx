import { useIsFocused } from 'expo-router';
import { useCallback, useRef } from 'react';

import { Screen } from '@/components/atoms/Screen';
import { ScreenScroll } from '@/components/atoms/ScreenScroll';
import { SectionTitle } from '@/components/molecules/SectionTitle';
import { FavouritesSection } from '@/components/organisms/FavouritesSection';
import { FilterBar } from '@/components/organisms/FilterBar';
import { HomeGridPlaceholder } from '@/components/organisms/HomeGridPlaceholder';
import { RecentsSection } from '@/components/organisms/RecentsSection';
import { RoomGrid } from '@/components/organisms/RoomGrid';
import { useFavouriteRooms } from '@/features/favourites/hooks/useFavouriteRooms';
import { useToggleFavouriteRoom } from '@/features/favourites/hooks/useToggleFavouriteRoom';
import { useBackToTop } from '@/features/home/hooks/useBackToTop';
import { useInitialListFocus } from '@/features/home/hooks/useInitialListFocus';
import { useVisibleRooms } from '@/features/home/hooks/useVisibleRooms';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { useRecentRooms } from '@/features/recents/hooks/useRecentRooms';
import { useGridScroll } from '@/features/rooms/hooks/useGridScroll';
import { useListFocusRestore } from '@/features/rooms/hooks/useListFocusRestore';
import { useRoomsSnapshotRefresh } from '@/features/rooms/hooks/useRoomsSnapshotRefresh';

import { useHomeHeader } from './useHomeHeader';

import type { ScreenScrollHandle } from '@/components/atoms/ScreenScroll';
import type { Room } from '@/features/rooms/model/room.types';

/**
 * Home keeps the room snapshot loaded and refreshed (every other reader uses the cache) and
 * coordinates TV focus between its lists; each section reads its own data.
 */
export const HomeScreen = () => {
  const isScreenFocused = useIsFocused();

  useRoomsSnapshotRefresh(isScreenFocused);

  const { visibleRooms, visibleUsernames } = useVisibleRooms();
  const favouriteCount = useFavouriteRooms().length;
  const recentCount = useRecentRooms().length;
  const scrollRef = useRef<ScreenScrollHandle>(null);
  const { handleGridLayout, scrollToGridItem } = useGridScroll(scrollRef);
  const openRoom = useOpenRoom();
  const toggleFavouriteRoom = useToggleFavouriteRoom();
  const { initialListId, wantsFallbackFocus, markCardFocused, rearmInitialFocus } =
    useInitialListFocus([
      { listId: 'favourites', count: favouriteCount },
      { listId: 'recents', count: recentCount },
      { listId: 'grid', count: visibleRooms.length },
    ]);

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
        <FavouritesSection
          wantsInitialFocus={initialListId === 'favourites'}
          onCardFocus={markCardFocused}
          onRequestFocusElsewhere={rearmInitialFocus}
          onRowFocus={revealSection}
        />

        <RecentsSection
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
              rooms={visibleRooms}
              preferredFocusIndex={gridFocus.preferredFocusIndex}
              onRoomPress={handleGridRoomPress}
              onRoomLongPress={toggleFavouriteRoom}
              onRoomFocus={gridFocus.handleRoomFocus}
              onRoomBlur={gridFocus.handleRoomBlur}
              onLayout={handleGridLayout}
            />
          </>
        ) : (
          <HomeGridPlaceholder wantsFocus={wantsFallbackFocus} />
        )}
      </ScreenScroll>
    </Screen>
  );
};
