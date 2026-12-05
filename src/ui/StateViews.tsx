import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { FocusableButton } from './FocusableButton';
import { spacing } from './theme';

import type { StyleProp, ViewStyle } from 'react-native';

export interface StateAction {
  label: string;
  onPress: () => void;
}

export interface StateViewProps {
  title: string;
  message?: string;
  primaryAction?: StateAction;
  secondaryAction?: StateAction;
  /** Give the primary action TV focus when the view appears (e.g. Retry). */
  focusPrimaryAction?: boolean;
  /** Stack actions vertically, e.g. in the player where Left/Right are reserved for zapping. */
  actionsLayout?: 'row' | 'column';
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

function StateView({
  title,
  message,
  primaryAction,
  secondaryAction,
  focusPrimaryAction = false,
  actionsLayout = 'row',
  compact = false,
  style,
  titleTone,
}: StateViewProps & { titleTone: 'primary' | 'danger' }) {
  const hasActions = primaryAction !== undefined || secondaryAction !== undefined;

  return (
    <View style={[styles.container, compact && styles.compact, style]}>
      <AppText variant={compact ? 'subheading' : 'heading'} tone={titleTone} style={styles.title}>
        {title}
      </AppText>

      {message ? (
        <AppText tone="secondary" style={styles.message}>
          {message}
        </AppText>
      ) : null}

      {hasActions ? (
        <View style={[styles.actions, actionsLayout === 'column' && styles.actionsColumn]}>
          {primaryAction ? (
            <FocusableButton
              label={primaryAction.label}
              onPress={primaryAction.onPress}
              variant="primary"
              hasTVPreferredFocus={focusPrimaryAction}
            />
          ) : null}

          {secondaryAction ? (
            <FocusableButton label={secondaryAction.label} onPress={secondaryAction.onPress} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function EmptyState(props: StateViewProps) {
  return <StateView {...props} titleTone="primary" />;
}

export function ErrorState(props: StateViewProps) {
  return <StateView {...props} titleTone="danger" />;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  compact: {
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    paddingHorizontal: 0,
    gap: spacing.sm,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    maxWidth: 560,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  actionsColumn: {
    flexDirection: 'column',
    alignItems: 'stretch',
    minWidth: 220,
  },
});
