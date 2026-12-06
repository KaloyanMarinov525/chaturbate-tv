import { RootLayout } from '@/pages/RootLayout';
import { AppProviders } from '@/providers/AppProviders';

// Home stays at the bottom of the stack even when the app opens on a deep link (e.g. straight
// into a player), so Back always has somewhere to go.
export const unstable_settings = { anchor: 'index' };

/** Root route: the app-wide providers around the RootLayout page. */
const RootLayoutRoute = () => (
  <AppProviders>
    <RootLayout />
  </AppProviders>
);

export default RootLayoutRoute;
