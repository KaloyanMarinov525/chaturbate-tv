import { View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { FocusableButton } from '@/components/atoms/FocusableButton';

import { styles } from './StateView.styles';

import type { StateViewProps, TonedStateViewProps } from './StateView.types';

const StateView = ({
  title,
  message,
  primaryAction,
  secondaryAction,
  focusPrimaryAction = false,
  actionsLayout = 'row',
  compact = false,
  style,
  titleTone,
}: TonedStateViewProps) => {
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
};

export const EmptyState = (props: StateViewProps) => {
  return <StateView {...props} titleTone="primary" />;
};

export const ErrorState = (props: StateViewProps) => {
  return <StateView {...props} titleTone="danger" />;
};
