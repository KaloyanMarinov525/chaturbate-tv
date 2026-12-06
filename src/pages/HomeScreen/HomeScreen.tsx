import { useIsFocused } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import { View } from 'react-native';

import { FocusableButton } from '@/components/atoms/FocusableButton';
import { SectionTitle } from '@/components/molecules/SectionTitle';
import { FilterBar } from '@/components/organisms/FilterBar';
import { HomeGridPlaceholder } from '@/components/organisms/HomeGridPlaceholder';
import { HomeHeader } from '@/components/organisms/HomeHeader';
import { LibraryRowSection } from '@/components/organisms/LibraryRowSection';
import { RoomGrid } from '@/components/organisms/RoomGrid';
import { env } from '@/config/env';
import { useBackToTop } from '@/features/home/hooks/useBackToTop';
import { useHomeRooms } from '@/features/home/hooks/useHomeRooms';
import { useInitialListFocus } from '@/features/home/hooks/useInitialListFocus';
import { useRoomFilters } from '@/features/home/hooks/useRoomFilters';
import { toggleFavouriteRoom } from '@/features/library/hooks/useLibrary';
import { useLibraryRooms } from '@/features/library/hooks/useLibraryRooms';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { describeFeedError } from '@/features/rooms/api/describeFeedError';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { useListFocusRestore } from '@/features/rooms/hooks/useListFocusRestore';
import { useRoomsSnapshot } from '@/features/rooms/hooks/useRoomsSnapshot';

import { styles } from './HomeScreen.styles';

import type { RoomGridHandle } from '@/components/organisms/RoomGrid';
import type { Room } from '@/features/rooms/model/room';
import type { RootScreenProps } from '@/root/navigation/routes';

export const HomeScreen = ({ navigation }: RootScreenProps<'Home'>) => {
  const isScreenFocused = useIsFocused();
  const snapshotQuery = useRoomsSnapshot({ autoRefresh: isScreenFocused });
  const snapshot = snapshotQuery.data;
  const filtersController = useRoomFilters();
  const { visibleRooms, visibleUsernames, popularTags, roomIndex } = useHomeRooms(
    snapshot?.rooms,
    filtersController.filters,
  );
  const { favouriteRooms, recentRooms, favouriteUsernames } = useLibraryRooms(
    snapshot ? roomIndex : null,
  );
  const layout = useCardGridLayout();
  const gridRef = useRef<RoomGridHandle>(null);
  const openRoom = useOpenRoom();
  const { initialListId, wantsFallbackFocus, markCardFocused, rearmInitialFocus } =
    useInitialListFocus([
      { listId: 'favourites', count: favouriteRooms.length },
      { listId: 'recents', count: recentRooms.length },
      { listId: 'grid', count: visibleRooms.length },
    ]);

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
  const { refetch } = snapshotQuery;

  const handleRefresh = useCallback(() => {
    void refetch({ cancelRefetch: false });
  }, [refetch]);

  const getGridScrollOffset = useCallback(() => gridRef.current?.getScrollOffset() ?? 0, []);

  const returnToTop = useCallback(() => {
    gridRef.current?.scrollToTop();
    rearmInitialFocus();
  }, [rearmInitialFocus]);

  useBackToTop({ getScrollOffset: getGridScrollOffset, returnToTop });

  const revealHeaderSection = useCallback((sectionTop: number) => {
    gridRef.current?.revealHeaderSection(sectionTop);
  }, []);

  const handleOpenSearch = useCallback(() => {
    navigation.navigate('Search');
  }, [navigation]);

  const handleGridRoomPress = useCallback(
    (_: Room, index: number) => {
      openRoom('grid', visibleUsernames, index);
    },
    [openRoom, visibleUsernames],
  );

  const feedError =
    snapshot === undefined && snapshotQuery.error ? describeFeedError(snapshotQuery.error) : null;
  // Errors without Retry (e.g. missing campaign code) have no action to focus: use Refresh.
  const shouldFocusRefresh = wantsFallbackFocus && feedError !== null && !feedError.canRetry;

  const staleReason =
    snapshot && snapshotQuery.isError
      ? `Couldn't refresh (${describeFeedError(snapshotQuery.error).title}). Showing the last list.`
      : null;

  const shouldShowPlaceholder = snapshot === undefined || visibleRooms.length === 0;

  // Status, shelves and filters sit in the grid's list header, all inside one vertical list:
  // D-pad Up from the first row then always reaches the filters (a separate list would trap
  // vertical focus).
  const header = (
    <View>
      <HomeHeader
        status={{
          liveRoomCount: snapshot?.rooms.length ?? null,
          fetchedAt: snapshot?.fetchedAt ?? null,
          isTruncated: snapshot?.isTruncated ?? false,
          isRefreshing: snapshotQuery.isFetching && snapshot !== undefined,
          isLoading: snapshotQuery.isFetching && snapshot === undefined,
          staleReason,
          isDemoData: env.EXPO_PUBLIC_DATA_SOURCE === 'fixtures',
        }}
        onRefresh={handleRefresh}
        extraActions={<FocusableButton label="Search" onPress={handleOpenSearch} />}
        focusRefresh={shouldFocusRefresh}
      />

      <LibraryRowSection
        listId="favourites"
        title="Favourites"
        libraryRooms={favouriteRooms}
        layout={layout}
        favouriteUsernames={favouriteUsernames}
        wantsInitialFocus={initialListId === 'favourites'}
        onCardFocus={markCardFocused}
        onRequestFocusElsewhere={rearmInitialFocus}
        onRowFocus={revealHeaderSection}
        onOpenRoom={openRoom}
        onToggleFavourite={toggleFavouriteRoom}
      />

      <LibraryRowSection
        listId="recents"
        title="Recently watched"
        libraryRooms={recentRooms}
        layout={layout}
        favouriteUsernames={favouriteUsernames}
        wantsInitialFocus={initialListId === 'recents'}
        onCardFocus={markCardFocused}
        onRequestFocusElsewhere={rearmInitialFocus}
        onRowFocus={revealHeaderSection}
        onOpenRoom={openRoom}
        onToggleFavourite={toggleFavouriteRoom}
      />

      <FilterBar
        filters={filtersController.filters}
        popularTags={popularTags}
        onGenderChange={filtersController.setGender}
        onSortChange={filtersController.setSort}
        onTagToggle={filtersController.toggleTag}
        onTagClear={filtersController.clearTag}
      />

      {snapshot && visibleRooms.length > 0 ? (
        <View style={styles.gridTitle}>
          <SectionTitle
            title="Live now"
            count={visibleRooms.length}
            hint="Hold OK on a room to add or remove a favourite"
          />
        </View>
      ) : null}
    </View>
  );

  const placeholder = (
    <HomeGridPlaceholder
      layout={layout}
      isLoading={snapshotQuery.isPending}
      error={snapshotQuery.error}
      hasSnapshot={snapshot !== undefined}
      totalRoomCount={snapshot?.rooms.length ?? 0}
      visibleRoomCount={visibleRooms.length}
      filtersAreDefault={filtersController.isDefault}
      wantsFocus={wantsFallbackFocus}
      onRetry={handleRefresh}
      onClearFilters={filtersController.reset}
    />
  );

  return (
    <View style={styles.screen}>
      <RoomGrid
        ref={gridRef}
        rooms={visibleRooms}
        layout={layout}
        header={header}
        placeholder={shouldShowPlaceholder ? placeholder : null}
        preferredFocusIndex={gridFocus.preferredFocusIndex}
        favouriteUsernames={favouriteUsernames}
        onRoomPress={handleGridRoomPress}
        onRoomLongPress={toggleFavouriteRoom}
        onRoomFocus={gridFocus.handleRoomFocus}
        onRoomBlur={gridFocus.handleRoomBlur}
      />
    </View>
  );
};
