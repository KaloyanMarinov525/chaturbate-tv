import { View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { FocusableButton } from '@/components/atoms/FocusableButton';
import { formatClockTime, formatInteger } from '@/shared/format';

import { styles } from './HomeHeader.styles';

import type { HomeHeaderProps, HomeHeaderStatus } from './HomeHeader.types';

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

export const HomeHeader = ({
  status,
  onRefresh,
  extraActions,
  focusRefresh = false,
}: HomeHeaderProps) => {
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
};
