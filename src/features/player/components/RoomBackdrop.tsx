import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { styles } from './RoomBackdrop.styles';

import type { RoomBackdropProps } from './RoomBackdrop.types';

/** Blurred room thumbnail shown while connecting, so zapping never flashes a black screen. */
export const RoomBackdrop = ({ thumbnailUrl }: RoomBackdropProps) => {
  return (
    <View style={[StyleSheet.absoluteFill, styles.container]} pointerEvents="none">
      {thumbnailUrl ? (
        <Image
          source={{ uri: thumbnailUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          blurRadius={12}
          cachePolicy="memory-disk"
          transition={150}
        />
      ) : null}
      <View style={[StyleSheet.absoluteFill, styles.scrim]} />
    </View>
  );
};
