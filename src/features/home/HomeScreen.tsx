import { useIsFocused } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { appConfig } from '../../config/env';
import { formatInteger } from '../../shared/format';
import { AppText } from '../../ui/AppText';
import { colors, spacing } from '../../ui/theme';
import { usePlaybackSessionStore } from '../player/store/playbackSessionStore';
import { describeFeedError } from '../rooms/api/describeFeedError';
import { RoomGrid } from '../rooms/components/RoomGrid';
import { useCardGridLayout } from '../rooms/hooks/useCardGridLayout';
import { useGridFocusRestore } from '../rooms/hooks/useGridFocusRestore';
import { useRoomsSnapshot } from '../rooms/hooks/useRoomsSnapshot';

import { FilterBar } from './components/FilterBar';
import { HomeGridPlaceholder } from './components/HomeGridPlaceholder';
import { HomeHeader } from './components/HomeHeader';
import { useHomeRooms } from './hooks/useHomeRooms';
import { useRoomFilters } from './hooks/useRoomFilters';

import type { RootScreenProps } from '../../root/navigation/routes';
import type { RoomGridHandle } from '../rooms/components/RoomGrid';
import type { Room } from '../rooms/model/room';

const NO_FAVOURITES: ReadonlySet<string> = new Set();

export function HomeScreen({ navigation }: RootScreenProps<'Home'>) {
  const isScreenFocused = useIsFocused();
  const snapshotQuery = useRoomsSnapshot({ autoRefresh: isScreenFocused });
  const snapshot = snapshotQuery.data;
  const filtersController = useRoomFilters();
  const { visibleRooms, visibleUsernames, popularTags } = useHomeRooms(
    snapshot?.rooms,
    filtersController.filters,
  );
  const layout = useCardGridLayout();
  const gridRef = useRef<RoomGridHandle>(null);
  const { preferredFocusIndex, handleRoomFocus } = useGridFocusRestore({
    listId: 'grid',
    usernames: visibleUsernames,
    gridRef,
  });
  const startSession = usePlaybackSessionStore((state) => state.startSession);
  const { refetch } = snapshotQuery;

  const handleRefresh = useCallback(() => {
    void refetch({ cancelRefetch: false });
  }, [refetch]);

  const handleRoomPress = useCallback(
    (room: Room, index: number) => {
      startSession('grid', visibleUsernames, index);
      navigation.navigate('Player', { username: room.username });
    },
    [navigation, startSession, visibleUsernames],
  );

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
        <AppText variant="heading" style={styles.sectionTitle}>
          Live now <AppText tone="muted">· {formatInteger(visibleRooms.length)}</AppText>
        </AppText>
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
        preferredFocusIndex={preferredFocusIndex}
        favouriteUsernames={NO_FAVOURITES}
        onRoomPress={handleRoomPress}
        onRoomFocus={handleRoomFocus}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
});
