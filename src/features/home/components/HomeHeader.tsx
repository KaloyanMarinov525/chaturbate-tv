import { StyleSheet, View } from 'react-native';

import { formatClockTime, formatInteger } from '../../../shared/format';
import { AppText } from '../../../ui/AppText';
import { FocusableButton } from '../../../ui/FocusableButton';
import { colors, radii, spacing } from '../../../ui/theme';

import type { ReactNode } from 'react';

export interface HomeHeaderStatus {
  liveRoomCount: number | null;
  fetchedAt: number | null;
  isTruncated: boolean;
  isRefreshing: boolean;
  /** First load in progress (no snapshot yet). */
  isLoading: boolean;
  /** Set when a background refresh failed but older data is still shown. */
  staleReason: string | null;
  isDemoData: boolean;
}

export interface HomeHeaderProps {
  status: HomeHeaderStatus;
  onRefresh: () => void;
  /** Rendered after Refresh (e.g. Search), so screens can add actions without changing this. */
  extraActions?: ReactNode;
  /** Give Refresh TV focus (when the screen has nothing else to focus, e.g. a config error). */
  focusRefresh?: boolean;
}

function describeStatus(status: HomeHeaderStatus): string {
  if (status.isRefreshing) {
    return 'Refreshing…';
  }

  if (status.liveRoomCount === null || status.fetchedAt === null) {
    return status.isLoading ? 'Loading rooms…' : 'Room list not loaded';
  }

  const truncatedNote = status.isTruncated ? ' (first part of the list)' : '';

  return `${formatInteger(status.liveRoomCount)} rooms live${truncatedNote} · updated ${formatClockTime(status.fetchedAt)}`;
}

export function HomeHeader({
  status,
  onRefresh,
  extraActions,
  focusRefresh = false,
}: HomeHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.titleBlock}>
        <View style={styles.titleRow}>
          <AppText variant="title">
            Chaturbate{' '}
            <AppText variant="title" tone="accent">
              TV
            </AppText>
          </AppText>
          {status.isDemoData ? (
            <View style={styles.demoBadge}>
              <AppText variant="caption">DEMO DATA</AppText>
            </View>
          ) : null}
        </View>

        <AppText variant="caption" tone="muted">
          {describeStatus(status)}
        </AppText>

        {status.staleReason ? (
          <AppText variant="caption" tone="danger">
            {status.staleReason}
          </AppText>
        ) : null}
      </View>

      <View style={styles.actions}>
        <FocusableButton
          label="Refresh"
          onPress={onRefresh}
          disabled={status.isRefreshing}
          hasTVPreferredFocus={focusRefresh}
        />
        {extraActions}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  titleBlock: {
    gap: spacing.xs,
    flexShrink: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  demoBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.accentSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
