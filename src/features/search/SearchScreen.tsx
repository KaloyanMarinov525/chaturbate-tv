import { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { formatInteger } from '../../shared/format';
import { AppText } from '../../ui/AppText';
import { FocusableButton } from '../../ui/FocusableButton';
import { colors, spacing } from '../../ui/theme';
import { toggleFavouriteWithToast, useFavouriteUsernames } from '../library/hooks/useLibrary';
import { toLibraryEntry } from '../library/model/libraryEntry';
import { useOpenRoom } from '../player/hooks/useOpenRoom';
import { RoomGrid } from '../rooms/components/RoomGrid';
import { useCardGridLayout } from '../rooms/hooks/useCardGridLayout';
import { useListFocusRestore } from '../rooms/hooks/useListFocusRestore';
import { useRoomsSnapshot } from '../rooms/hooks/useRoomsSnapshot';
import { selectPopularTags } from '../rooms/model/selectors';

import { SearchField } from './components/SearchField';
import { SearchPlaceholder } from './components/SearchPlaceholder';
import { useRoomSearch } from './hooks/useRoomSearch';

import type { RoomGridHandle } from '../rooms/components/RoomGrid';
import type { Room } from '../rooms/model/room';

const SUGGESTED_TAG_LIMIT = 10;

function toggleFavouriteForRoom(room: Room): void {
  toggleFavouriteWithToast(toLibraryEntry(room, Date.now()));
}

export function SearchScreen() {
  const [query, setQuery] = useState('');
  // Search reads the snapshot Home already loaded; it never triggers a download on its own.
  const snapshotQuery = useRoomsSnapshot({ autoRefresh: false, fetchOnMount: false });
  const rooms = snapshotQuery.data?.rooms;
  const { settledQuery, results, resultUsernames, usernameToOpen } = useRoomSearch(query, rooms);
  const suggestedTags = useMemo(() => selectPopularTags(rooms ?? [], SUGGESTED_TAG_LIMIT), [rooms]);
  const favouriteUsernames = useFavouriteUsernames();
  const layout = useCardGridLayout();
  const gridRef = useRef<RoomGridHandle>(null);
  const openRoom = useOpenRoom();

  const scrollGridToItem = useCallback((index: number) => {
    gridRef.current?.scrollToItem(index);
  }, []);

  const { preferredFocusIndex, handleRoomFocus, handleRoomBlur } = useListFocusRestore({
    listId: 'search',
    usernames: resultUsernames,
    scrollToIndex: scrollGridToItem,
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

  const { refetch } = snapshotQuery;

  const handleRetry = useCallback(() => {
    void refetch({ cancelRefetch: false });
  }, [refetch]);

  const hasResults = results.length > 0;

  const header = (
    <View style={styles.header}>
      <AppText variant="title">Search</AppText>

      <View style={styles.fieldRow}>
        <SearchField value={query} onChangeText={setQuery} />
        {hasResults && usernameToOpen ? (
          <FocusableButton label={`Open “${usernameToOpen}”`} onPress={handleOpenUsername} />
        ) : null}
      </View>

      {query.trim().length === 0 && suggestedTags.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagRow}
        >
          {suggestedTags.map((tag) => (
            <FocusableButton
              key={tag}
              label={`#${tag}`}
              variant="chip"
              onPress={() => {
                setQuery(`#${tag}`);
              }}
            />
          ))}
        </ScrollView>
      ) : null}

      {hasResults ? (
        <AppText variant="heading">
          Results <AppText tone="muted">· {formatInteger(results.length)}</AppText>
        </AppText>
      ) : null}
    </View>
  );

  const placeholder = (
    <SearchPlaceholder
      layout={layout}
      hasSnapshot={rooms !== undefined}
      isLoading={snapshotQuery.isPending}
      error={snapshotQuery.error}
      settledQuery={settledQuery}
      resultCount={results.length}
      usernameToOpen={usernameToOpen}
      onRetry={handleRetry}
      onOpenUsername={handleOpenUsername}
    />
  );

  return (
    <View style={styles.screen}>
      <RoomGrid
        ref={gridRef}
        rooms={results}
        layout={layout}
        header={header}
        placeholder={hasResults ? null : placeholder}
        preferredFocusIndex={preferredFocusIndex}
        favouriteUsernames={favouriteUsernames}
        onRoomPress={handleRoomPress}
        onRoomLongPress={toggleFavouriteForRoom}
        onRoomFocus={handleRoomFocus}
        onRoomBlur={handleRoomBlur}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  tagRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
