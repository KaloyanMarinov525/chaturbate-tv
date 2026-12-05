import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '../../../ui/AppText';
import { ErrorState } from '../../../ui/StateViews';
import { colors, radii, spacing } from '../../../ui/theme';

import { PLAYER_OVERLAY_PANEL_HEIGHT } from './PlayerOverlay';

import type { PlayerStatus } from '../model/playerStatus';

export interface PlayerStatusViewProps {
  status: PlayerStatus;
  onRetry: () => void;
  /** Present only when there is another room to zap to. */
  onNextRoom?: () => void;
  onBack: () => void;
}

export function PlayerStatusView({ status, onRetry, onNextRoom, onBack }: PlayerStatusViewProps) {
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
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.scrim,
  },
  problemBackground: {
    // The info panel stays up while a problem is shown; centre the card in the space above it.
    paddingBottom: PLAYER_OVERLAY_PANEL_HEIGHT,
    backgroundColor: colors.scrimLight,
  },
  problemCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.scrim,
    maxWidth: 620,
  },
});
