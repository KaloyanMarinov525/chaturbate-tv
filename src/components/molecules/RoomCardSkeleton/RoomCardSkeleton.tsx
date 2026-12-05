import { View } from 'react-native';

import { Skeleton } from '@/components/atoms/Skeleton';
import { roomCardLayout } from '@/theme/theme';

import { styles } from './RoomCardSkeleton.styles';

import type { RoomCardSkeletonProps } from './RoomCardSkeleton.types';

export const RoomCardSkeleton = ({ width }: RoomCardSkeletonProps) => {
  const thumbnailHeight = Math.round(width / roomCardLayout.thumbnailAspectRatio);

  return (
    <View style={{ width }}>
      <Skeleton style={{ height: thumbnailHeight }} />
      <View style={styles.meta}>
        <Skeleton style={[styles.line, { width: width * 0.6 }]} />
      </View>
    </View>
  );
};
