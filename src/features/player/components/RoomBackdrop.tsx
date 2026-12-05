import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors } from '../../../ui/theme';

export interface RoomBackdropProps {
  thumbnailUrl: string | null;
}

/** Blurred room thumbnail shown while connecting, so zapping never flashes a black screen. */
export function RoomBackdrop({ thumbnailUrl }: RoomBackdropProps) {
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
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
  },
  scrim: {
    backgroundColor: colors.scrimLight,
  },
});
