import { View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { formatInteger } from '@/shared/format';

import { styles } from './SectionTitle.styles';

import type { SectionTitleProps } from './SectionTitle.types';

/** Heading with an optional muted count ("Live now · 7,215") and a hint on the right. */
export const SectionTitle = ({ title, count, hint }: SectionTitleProps) => {
  return (
    <View style={styles.row}>
      <AppText variant="heading">
        {title}
        {count === undefined ? null : <AppText tone="muted"> · {formatInteger(count)}</AppText>}
      </AppText>
      {hint ? (
        <AppText variant="caption" tone="muted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
};
