import { Redirect, useLocalSearchParams } from 'expo-router';

import { PlayerScreen } from '@/pages/PlayerScreen';

/**
 * Route "/player/<username>". A link without a usable username goes back to Home. Zapping to
 * another room only changes the `username` param, so the player screen stays mounted.
 */
const PlayerRoute = () => {
  // Typed from this route's file name; still checked, since a hand-typed link can be anything.
  const { username } = useLocalSearchParams<'/player/[username]'>();

  if (typeof username !== 'string' || username.trim().length === 0) {
    return <Redirect href="/" />;
  }

  return <PlayerScreen username={username} />;
};

export default PlayerRoute;
