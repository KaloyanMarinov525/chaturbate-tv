import { useIsFocused } from 'expo-router';
import { useCallback, useRef } from 'react';
import { View } from 'react-native';

import { HomeGridPlaceholder } from '@/components/organisms/HomeGridPlaceholder';
import { RoomGrid } from '@/components/organisms/RoomGrid';
import { useBackToTop } from '@/features/home/hooks/useBackToTop';
import { useInitialListFocus } from '@/features/home/hooks/useInitialListFocus';
import { useVisibleRooms } from '@/features/home/hooks/useVisibleRooms';
import { toggleFavouriteRoom, useLibraryEntries } from '@/features/library/hooks/useLibrary';
import { useLibraryFeedSync } from '@/features/library/hooks/useLibraryFeedSync';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { useListFocusRestore } from '@/features/rooms/hooks/useListFocusRestore';
import { useRoomsSnapshot } from '@/features/rooms/hooks/useRoomsSnapshot';

import { styles } from './HomeScreen.styles';
import { useHomeGridHeader } from './useHomeGridHeader';
import { useHomeHeader } from './useHomeHeader';

import type { RoomGridHandle } from '@/components/organisms/RoomGrid';
import type { Room } from '@/features/rooms/model/room.types';

/**
 * Home keeps the room snapshot loaded and refreshed (every other reader uses the cache) and
 * coordinates TV focus between its lists; each section reads its own data.
 */
export const HomeScreen = () => {
  const isScreenFocused = useIsFocused();

  useRoomsSnapshot({ autoRefresh: isScreenFocused });
  useLibraryFeedSync();

  const { visibleRooms, visibleUsernames } = useVisibleRooms();
  const favouriteCount = useLibraryEntries('favourites').length;
  const recentCount = useLibraryEntries('recents').length;
  const gridRef = useRef<RoomGridHandle>(null);
  const openRoom = useOpenRoom();
  const initialFocus = useInitialListFocus([
    { listId: 'favourites', count: favouriteCount },
    { listId: 'recents', count: recentCount },
    { listId: 'grid', count: visibleRooms.length },
  ]);
  const { initialListId, wantsFallbackFocus, markCardFocused, rearmInitialFocus } = initialFocus;

  const scrollGridToItem = useCallback((index: number) => {
    gridRef.current?.scrollToItem(index);
  }, []);

  const gridFocus = useListFocusRestore({
    listId: 'grid',
    usernames: visibleUsernames,
    scrollToIndex: scrollGridToItem,
    wantsInitialFocus: initialListId === 'grid',
    onCardFocus: markCardFocused,
    onRequestFocusElsewhere: rearmInitialFocus,
  });

  const getGridScrollOffset = useCallback(() => gridRef.current?.getScrollOffset() ?? 0, []);

  const returnToTop = useCallback(() => {
    gridRef.current?.scrollToTop();
    rearmInitialFocus();
  }, [rearmInitialFocus]);

  useBackToTop({ getScrollOffset: getGridScrollOffset, returnToTop });

  const handleGridRoomPress = useCallback(
    (_: Room, index: number) => {
      openRoom('grid', visibleUsernames, index);
    },
    [openRoom, visibleUsernames],
  );

  useHomeHeader(wantsFallbackFocus);

  const gridHeader = useHomeGridHeader({ gridRef, initialFocus });

  return (
    <View style={styles.screen}>
      <RoomGrid
        ref={gridRef}
        rooms={visibleRooms}
        header={gridHeader}
        title="Live now"
        titleHint="Hold OK on a room to add or remove a favourite"
        placeholder={
          visibleRooms.length === 0 ? <HomeGridPlaceholder wantsFocus={wantsFallbackFocus} /> : null
        }
        preferredFocusIndex={gridFocus.preferredFocusIndex}
        onRoomPress={handleGridRoomPress}
        onRoomLongPress={toggleFavouriteRoom}
        onRoomFocus={gridFocus.handleRoomFocus}
        onRoomBlur={gridFocus.handleRoomBlur}
      />
    </View>
  );
};
