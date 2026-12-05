import { StyleSheet, View } from 'react-native';

import { AppText } from '../../ui/AppText';
import { colors } from '../../ui/theme';

import type { RootScreenProps } from '../../root/navigation/routes';

/** Temporary stand-in until the HLS player lands in the next phase. */
export function PlayerScreen({ route }: RootScreenProps<'Player'>) {
  return (
    <View style={styles.container}>
      <AppText variant="title">{route.params.username}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
