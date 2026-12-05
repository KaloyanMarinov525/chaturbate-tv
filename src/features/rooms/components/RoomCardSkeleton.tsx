import { StyleSheet, View } from 'react-native';

import { Skeleton } from '../../../ui/Skeleton';
import { roomCardLayout, spacing } from '../../../ui/theme';

export interface RoomCardSkeletonProps {
  width: number;
}

export function RoomCardSkeleton({ width }: RoomCardSkeletonProps) {
  const thumbnailHeight = Math.round(width / roomCardLayout.thumbnailAspectRatio);

  return (
    <View style={{ width }}>
      <Skeleton style={{ height: thumbnailHeight }} />
      <View style={styles.meta}>
        <Skeleton style={[styles.line, { width: width * 0.6 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  meta: {
    height: roomCardLayout.metaHeight,
    paddingTop: spacing.sm,
  },
  line: {
    height: 14,
  },
});
