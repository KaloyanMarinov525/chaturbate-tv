import { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { FocusableButton } from '@/components/atoms/FocusableButton';
import { SearchField } from '@/components/atoms/SearchField';
import { SectionTitle } from '@/components/molecules/SectionTitle';
import { TagChipRow } from '@/components/molecules/TagChipRow';
import { RoomGrid } from '@/components/organisms/RoomGrid';
import { SearchPlaceholder } from '@/components/organisms/SearchPlaceholder';
import { toggleFavouriteRoom, useFavouriteUsernames } from '@/features/library/hooks/useLibrary';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { useListFocusRestore } from '@/features/rooms/hooks/useListFocusRestore';
import { useRoomsSnapshot } from '@/features/rooms/hooks/useRoomsSnapshot';
import { selectPopularTags } from '@/features/rooms/model/selectors';
import { useRoomSearch } from '@/features/search/hooks/useRoomSearch';

import { SUGGESTED_TAG_LIMIT } from './SearchScreen.constants';
import { styles } from './SearchScreen.styles';

import type { RoomGridHandle } from '@/components/organisms/RoomGrid';
import type { Room } from '@/features/rooms/model/room';

export const SearchScreen = () => {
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

  const handleSelectTag = useCallback((tag: string) => {
    setQuery(`#${tag}`);
  }, []);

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
        <TagChipRow tags={suggestedTags} onSelectTag={handleSelectTag} />
      ) : null}

      {hasResults ? <SectionTitle title="Results" count={results.length} /> : null}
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
        onRoomLongPress={toggleFavouriteRoom}
        onRoomFocus={handleRoomFocus}
        onRoomBlur={handleRoomBlur}
      />
    </View>
  );
};
