import { ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { Provider } from 'react-redux';

import { setupAppFocus } from '@/store/appFocus';
import { appStore } from '@/store/appStore';

import { NAVIGATION_THEME } from './AppProviders.constants';

import type { AppProvidersProps } from './AppProviders.types';

/**
 * Every app-wide provider, in one place: the Redux store (with its foreground tracking) and the
 * navigation theme. A new app-wide provider goes here, not in a route or page.
 */
export const AppProviders = ({ children }: AppProvidersProps) => {
  // Polling pauses in the background; a stale room list is refetched on coming back.
  useEffect(() => setupAppFocus(appStore.dispatch), []);

  return (
    <Provider store={appStore}>
      <ThemeProvider value={NAVIGATION_THEME}>{children}</ThemeProvider>
    </Provider>
  );
};
