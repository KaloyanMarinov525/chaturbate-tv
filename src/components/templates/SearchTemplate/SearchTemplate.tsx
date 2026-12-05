import { View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { RoomGrid } from '@/components/organisms/RoomGrid';

import { styles } from './SearchTemplate.styles';

import type { SearchTemplateProps } from './SearchTemplate.types';

/** Search layout: title, the field with its action, suggestions, then the results grid. */
export const SearchTemplate = ({
  searchField,
  searchAction,
  suggestions,
  resultsTitle,
  grid,
}: SearchTemplateProps) => {
  const listHeader = (
    <View style={styles.header}>
      <AppText variant="title">Search</AppText>

      <View style={styles.fieldRow}>
        {searchField}
        {searchAction}
      </View>

      {suggestions}
      {resultsTitle}
    </View>
  );

  return (
    <View style={styles.screen}>
      <RoomGrid {...grid} header={listHeader} />
    </View>
  );
};
