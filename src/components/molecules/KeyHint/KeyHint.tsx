import { View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';

import { styles } from './KeyHint.styles';

import type { KeyHintProps } from './KeyHint.types';

/** A remote key cap with what it does, e.g. [◀ ▶] Switch room. */
export const KeyHint = ({ keyLabel, action }: KeyHintProps) => {
  return (
    <View style={styles.hint}>
      <View style={styles.keyCap}>
        <AppText variant="caption">{keyLabel}</AppText>
      </View>
      <AppText variant="caption" tone="secondary">
        {action}
      </AppText>
    </View>
  );
};
