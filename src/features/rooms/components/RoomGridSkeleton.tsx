import { StyleSheet, View } from 'react-native';

import { RoomCardSkeleton } from './RoomCardSkeleton';

import type { CardGridLayout } from '../hooks/useCardGridLayout';

export interface RoomGridSkeletonProps {
  layout: CardGridLayout;
  rowCount?: number;
}

export function RoomGridSkeleton({ layout, rowCount = 2 }: RoomGridSkeletonProps) {
  const rowIndexes = Array.from({ length: rowCount }, (_, rowIndex) => rowIndex);
  const columnIndexes = Array.from({ length: layout.columnCount }, (_, columnIndex) => columnIndex);

  return (
    <View accessibilityLabel="Loading rooms">
      {rowIndexes.map((rowIndex) => (
        <View key={rowIndex} style={[styles.row, { gap: layout.gap, height: layout.rowHeight }]}>
          {columnIndexes.map((columnIndex) => (
            <RoomCardSkeleton key={columnIndex} width={layout.cardWidth} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
});
