import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { AppText } from '@/components/atoms/AppText';
import { FocusableButton } from '@/components/atoms/FocusableButton';
import { useHeader } from '@/components/organisms/Header';
import { env } from '@/config/env';
import { describeFeedError } from '@/features/rooms/api/describeFeedError';
import { useCachedRoomsSnapshot } from '@/features/rooms/hooks/useCachedRoomsSnapshot';
import { describeFeedStatus } from '@/features/rooms/model/describeFeedStatus';

/**
 * Home's header bar: the app name and feed status, with Refresh and Search. `wantsFallbackFocus`
 * means nothing else can take focus: Refresh takes it when the feed error offers no Retry.
 */
export function useHomeHeader(wantsFallbackFocus: boolean): void {
  const router = useRouter();
  // HomeScreen loads and auto-refreshes the snapshot; this only reads it (Refresh fetches it again).
  const { data: snapshot, error, isError, isFetching, refetch } = useCachedRoomsSnapshot();

  const handleRefresh = useCallback(() => {
    void refetch({ cancelRefetch: false });
  }, [refetch]);

  const handleOpenSearch = useCallback(() => {
    router.push('/search');
  }, [router]);

  const feedError = snapshot === undefined && error ? describeFeedError(error) : null;
  // Errors without Retry (e.g. missing campaign code) have no action to focus: use Refresh.
  const shouldFocusRefresh = wantsFallbackFocus && feedError !== null && !feedError.canRetry;

  const staleReason =
    snapshot && isError
      ? `Couldn't refresh (${describeFeedError(error).title}). Showing the last list.`
      : null;

  useHeader({
    title: (
      <>
        Chaturbate{' '}
        <AppText variant="title" tone="accent">
          TV
        </AppText>
      </>
    ),
    badge: env.EXPO_PUBLIC_DATA_SOURCE === 'fixtures' ? 'DEMO DATA' : undefined,
    subtitle: describeFeedStatus(snapshot, isFetching),
    warning: staleReason,
    actions: (
      <>
        <FocusableButton
          label="Refresh"
          onPress={handleRefresh}
          disabled={isFetching && snapshot !== undefined}
          hasTVPreferredFocus={shouldFocusRefresh}
        />
        <FocusableButton label="Search" onPress={handleOpenSearch} />
      </>
    ),
  });
}
