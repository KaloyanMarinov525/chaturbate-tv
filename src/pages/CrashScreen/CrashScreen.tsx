import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { Screen } from '@/components/atoms/Screen';
import { ErrorState } from '@/components/molecules/StateView';

import { styles } from './CrashScreen.styles';

import type { ErrorBoundaryProps } from 'expo-router';

/**
 * Shown by the root stack in place of any screen that throws while rendering, so one bug cannot
 * take the whole app down. Try again renders the screen anew; Go back leaves it (not offered on
 * Home, where the remote's Back leaves the app as usual).
 */
export const CrashScreen = ({ error, retry }: ErrorBoundaryProps) => {
  const router = useRouter();
  const canGoBack = router.canGoBack();

  const handleRetry = useCallback(() => {
    void retry();
  }, [retry]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const message = error.message
    ? `This screen ran into an unexpected error: ${error.message}`
    : 'This screen ran into an unexpected error.';

  return (
    <Screen style={styles.screen}>
      <ErrorState
        title="Something went wrong"
        message={message}
        primaryAction={{ label: 'Try again', onPress: handleRetry }}
        secondaryAction={canGoBack ? { label: 'Go back', onPress: handleBack } : undefined}
        focusPrimaryAction
      />
    </Screen>
  );
};
