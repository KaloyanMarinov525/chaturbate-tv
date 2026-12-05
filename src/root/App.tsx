import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastHost } from '../components/organisms/ToastHost';

import { RootNavigator } from './navigation/RootNavigator';
import { queryClient } from './queryClient';

export const App = () => {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <RootNavigator />
        <ToastHost />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
};
