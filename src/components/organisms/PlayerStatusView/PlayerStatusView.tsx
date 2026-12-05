import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { ErrorState } from '@/components/molecules/StateView';
import { colors } from '@/theme/theme';

import { styles } from './PlayerStatusView.styles';

import type { PlayerStatusViewProps } from './PlayerStatusView.types';

export const PlayerStatusView = ({
  status,
  onRetry,
  onNextRoom,
  onBack,
}: PlayerStatusViewProps) => {
  if (status.kind === 'buffering') {
    return (
      <View style={[StyleSheet.absoluteFill, styles.centered]} pointerEvents="none">
        <ActivityIndicator size="large" color={colors.textPrimary} />
      </View>
    );
  }

  if (status.kind === 'connecting') {
    return (
      <View style={[StyleSheet.absoluteFill, styles.centered]} pointerEvents="none">
        <View style={styles.connectingPill}>
          <ActivityIndicator size="small" color={colors.textPrimary} />
          <AppText variant="subheading">{status.label}</AppText>
        </View>
      </View>
    );
  }

  const { problem } = status;
  const nextRoomAction =
    problem.suggestNextRoom && onNextRoom ? { label: 'Next room', onPress: onNextRoom } : undefined;

  return (
    <View style={[StyleSheet.absoluteFill, styles.centered, styles.problemBackground]}>
      <View style={styles.problemCard}>
        <ErrorState
          title={problem.title}
          message={problem.message}
          primaryAction={
            nextRoomAction ?? (problem.canRetry ? { label: 'Retry', onPress: onRetry } : undefined)
          }
          secondaryAction={
            nextRoomAction && problem.canRetry
              ? { label: 'Retry', onPress: onRetry }
              : { label: 'Back to rooms', onPress: onBack }
          }
          focusPrimaryAction
          actionsLayout="column"
        />
      </View>
    </View>
  );
};
