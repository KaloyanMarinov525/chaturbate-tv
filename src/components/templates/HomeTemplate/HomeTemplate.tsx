import { View } from 'react-native';

import { RoomGrid } from '@/components/organisms/RoomGrid';

import { styles } from './HomeTemplate.styles';

import type { HomeTemplateProps } from './HomeTemplate.types';

/**
 * Home layout: status header, library shelves, filters and the live grid, all inside one vertical
 * list. Keeping the header sections in the grid's list header means D-pad Up from the first row
 * always reaches the filters (a separate list would trap vertical focus).
 */
export const HomeTemplate = ({
  header,
  shelves,
  filterBar,
  gridTitle,
  grid,
}: HomeTemplateProps) => {
  const listHeader = (
    <View>
      {header}
      {shelves}
      {filterBar}
      {gridTitle ? <View style={styles.gridTitle}>{gridTitle}</View> : null}
    </View>
  );

  return (
    <View style={styles.screen}>
      <RoomGrid {...grid} header={listHeader} />
    </View>
  );
};
