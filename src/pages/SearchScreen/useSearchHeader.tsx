import { useCallback, useMemo } from 'react';
import { View } from 'react-native';

import { FocusableButton } from '@/components/atoms/FocusableButton';
import { SearchField } from '@/components/atoms/SearchField';
import { TagChipRow } from '@/components/molecules/TagChipRow';
import { useHeader } from '@/components/organisms/Header';
import { useCachedRoomsSnapshot } from '@/features/rooms/hooks/useCachedRoomsSnapshot';
import { EMPTY_ROOMS } from '@/features/rooms/model/room.constants';
import { selectPopularTags } from '@/features/rooms/model/selectors';

import { SUGGESTED_TAG_LIMIT } from './useSearchHeader.constants';
import { styles } from './useSearchHeader.styles';

import type { UseSearchHeaderOptions } from './useSearchHeader.types';

/**
 * Search's header bar: the title, the search field (with "Open <username>" next to it when the
 * query names a room) and suggested tags while the field is empty.
 */
export const useSearchHeader = ({
  query,
  onQueryChange,
  resultCount,
  usernameToOpen,
  onOpenUsername,
}: UseSearchHeaderOptions): void => {
  const { data: snapshot } = useCachedRoomsSnapshot();
  const suggestedTags = useMemo(
    () => selectPopularTags(snapshot?.rooms ?? EMPTY_ROOMS, SUGGESTED_TAG_LIMIT),
    [snapshot],
  );

  const handleSelectTag = useCallback(
    (tag: string) => {
      onQueryChange(`#${tag}`);
    },
    [onQueryChange],
  );

  useHeader({
    title: 'Search',
    children: (
      <>
        <View style={styles.fieldRow}>
          <SearchField value={query} onChangeText={onQueryChange} />
          {resultCount > 0 && usernameToOpen ? (
            <FocusableButton label={`Open “${usernameToOpen}”`} onPress={onOpenUsername} />
          ) : null}
        </View>

        {query.trim().length === 0 && suggestedTags.length > 0 ? (
          <TagChipRow tags={suggestedTags} onSelectTag={handleSelectTag} />
        ) : null}
      </>
    ),
  });
};
