import { View } from 'react-native';

import { RoomCardSkeleton } from '@/components/molecules/RoomCardSkeleton';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';

import { styles } from './RoomGridSkeleton.styles';

import type { RoomGridSkeletonProps } from './RoomGridSkeleton.types';

export const RoomGridSkeleton = ({ rowCount = 2 }: RoomGridSkeletonProps) => {
  const layout = useCardGridLayout();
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
};
