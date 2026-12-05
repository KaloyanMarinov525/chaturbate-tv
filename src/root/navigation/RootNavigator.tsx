import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen } from '../../pages/HomeScreen';
import { PlayerScreen } from '../../pages/PlayerScreen';
import { SearchScreen } from '../../pages/SearchScreen';
import { colors } from '../../theme/theme';

import { navigationTheme } from './RootNavigator.constants';
import { syncTvMenuKey } from './tvMenuKey';

import type { RootStackParamList } from './routes';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const navigationRef = useNavigationContainerRef<RootStackParamList>();

  const handleNavigationChange = () => {
    syncTvMenuKey(navigationRef.getRootState()?.routes.length ?? 1);
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={navigationTheme}
      onReady={handleNavigationChange}
      onStateChange={handleNavigationChange}
    >
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="Player" component={PlayerScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
