import { useNavigation } from 'expo-router';
import { useLayoutEffect } from 'react';

import { Header } from './Header';

import type { HeaderProps } from './Header.types';

/**
 * Shows `Header` with these props as the current screen's stack header, fixed above the screen
 * (it does not scroll with it). A layout effect, so the header is in place before the first paint.
 */
export const useHeader = (headerProps: HeaderProps) => {
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => <Header {...headerProps} />,
    });
  }, [navigation, headerProps]);
};
