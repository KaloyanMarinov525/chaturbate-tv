import { useIsFocused } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { appConfig } from '../../config/env';
import { formatInteger } from '../../shared/format';
import { AppText } from '../../ui/AppText';
import { FocusableButton } from '../../ui/FocusableButton';
import { colors, spacing } from '../../ui/theme';
import { LibraryRowSection } from '../library/components/LibraryRowSection';
import { toggleFavouriteWithToast } from '../library/hooks/useLibrary';
import { useLibraryRooms } from '../library/hooks/useLibraryRooms';
import { toLibraryEntry } from '../library/model/libraryEntry';
import { useOpenRoom } from '../player/hooks/useOpenRoom';
import { describeFeedError } from '../rooms/api/describeFeedError';
import { RoomGrid } from '../rooms/components/RoomGrid';
import { useCardGridLayout } from '../rooms/hooks/useCardGridLayout';
import { useListFocusRestore } from '../rooms/hooks/useListFocusRestore';
import { useRoomsSnapshot } from '../rooms/hooks/useRoomsSnapshot';

import { FilterBar } from './components/FilterBar';
import { HomeGridPlaceholder } from './components/HomeGridPlaceholder';
import { HomeHeader } from './components/HomeHeader';
import { useBackToTop } from './hooks/useBackToTop';
import { useHomeRooms } from './hooks/useHomeRooms';
import { useInitialListFocus } from './hooks/useInitialListFocus';
import { useRoomFilters } from './hooks/useRoomFilters';

import type { RootScreenProps } from '../../root/navigation/routes';
import type { RoomGridHandle } from '../rooms/components/RoomGrid';
import type { Room } from '../rooms/model/room';

function toggleFavouriteForRoom(room: Room): void {
  toggleFavouriteWithToast(toLibraryEntry(room, Date.now()));
}

export function HomeScreen({ navigation }: RootScreenProps<'Home'>) {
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
          isDemoData: appConfig.dataSource === 'fixtures',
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
        onToggleFavourite={toggleFavouriteForRoom}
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
        onToggleFavourite={toggleFavouriteForRoom}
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
        <View style={styles.sectionTitleRow}>
          <AppText variant="heading">
            Live now <AppText tone="muted">· {formatInteger(visibleRooms.length)}</AppText>
          </AppText>
          <AppText variant="caption" tone="muted">
            Hold OK on a room to add or remove a favourite
          </AppText>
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

  const shouldShowPlaceholder = snapshot === undefined || visibleRooms.length === 0;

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
        onRoomLongPress={toggleFavouriteForRoom}
        onRoomFocus={gridFocus.handleRoomFocus}
        onRoomBlur={gridFocus.handleRoomBlur}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
});
