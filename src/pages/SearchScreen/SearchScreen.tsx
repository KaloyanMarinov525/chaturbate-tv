import { useCallback, useMemo, useRef, useState } from 'react';

import { FocusableButton } from '../../components/atoms/FocusableButton';
import { SearchField } from '../../components/atoms/SearchField';
import { SectionTitle } from '../../components/molecules/SectionTitle';
import { TagChipRow } from '../../components/molecules/TagChipRow';
import { SearchPlaceholder } from '../../components/organisms/SearchPlaceholder';
import { SearchTemplate } from '../../components/templates/SearchTemplate';
import {
  toggleFavouriteRoom,
  useFavouriteUsernames,
} from '../../features/library/hooks/useLibrary';
import { useOpenRoom } from '../../features/player/hooks/useOpenRoom';
import { useCardGridLayout } from '../../features/rooms/hooks/useCardGridLayout';
import { useListFocusRestore } from '../../features/rooms/hooks/useListFocusRestore';
import { useRoomsSnapshot } from '../../features/rooms/hooks/useRoomsSnapshot';
import { selectPopularTags } from '../../features/rooms/model/selectors';
import { useRoomSearch } from '../../features/search/hooks/useRoomSearch';

import { SUGGESTED_TAG_LIMIT } from './SearchScreen.constants';

import type { RoomGridHandle } from '../../components/organisms/RoomGrid';
import type { Room } from '../../features/rooms/model/room';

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

  return (
    <SearchTemplate
      searchField={<SearchField value={query} onChangeText={setQuery} />}
      searchAction={
        hasResults && usernameToOpen ? (
          <FocusableButton label={`Open “${usernameToOpen}”`} onPress={handleOpenUsername} />
        ) : null
      }
      suggestions={
        query.trim().length === 0 && suggestedTags.length > 0 ? (
          <TagChipRow tags={suggestedTags} onSelectTag={handleSelectTag} />
        ) : null
      }
      resultsTitle={hasResults ? <SectionTitle title="Results" count={results.length} /> : null}
      grid={{
        ref: gridRef,
        rooms: results,
        layout,
        placeholder: hasResults ? null : (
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
        ),
        preferredFocusIndex,
        favouriteUsernames,
        onRoomPress: handleRoomPress,
        onRoomLongPress: toggleFavouriteRoom,
        onRoomFocus: handleRoomFocus,
        onRoomBlur: handleRoomBlur,
      }}
    />
  );
};
