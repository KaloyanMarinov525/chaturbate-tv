import { View } from 'react-native';

import { formatInteger } from '../../../shared/format';
import { AppText } from '../../atoms/AppText';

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
