import { View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { FocusRow } from '@/components/atoms/FocusRow';

import { styles } from './Header.styles';

import type { HeaderProps } from './Header.types';

/**
 * A screen's header bar: the title (with an optional badge) and status lines, actions at the end
 * of that row, then any full-width content. Screens show it through `useHeader`.
 */
export const Header = ({ title, badge, subtitle, warning, actions, children }: HeaderProps) => {
  return (
    <View style={styles.container}>
      <FocusRow style={styles.titleRow}>
        <View style={styles.titleBlock}>
          <View style={styles.titleLine}>
            <AppText variant="title">{title}</AppText>
            {badge ? (
              <View style={styles.badge}>
                <AppText variant="caption">{badge}</AppText>
              </View>
            ) : null}
          </View>

          {subtitle ? (
            <AppText variant="caption" tone="muted">
              {subtitle}
            </AppText>
          ) : null}

          {warning ? (
            <AppText variant="caption" tone="danger">
              {warning}
            </AppText>
          ) : null}
        </View>

        {actions ? <View style={styles.actions}>{actions}</View> : null}
      </FocusRow>

      {children}
    </View>
  );
};
