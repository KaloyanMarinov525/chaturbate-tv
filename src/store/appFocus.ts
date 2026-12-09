import { setupListeners } from '@reduxjs/toolkit/query';
import { AppState } from 'react-native';

import { refetchStaleRoomsSnapshot } from '@/features/rooms/store/roomsSnapshotThunks';

import type { AppDispatch } from './store.types';

/**
 * Maps the app being in the foreground onto RTK Query's focus state (polling pauses in the
 * background) and refetches a stale snapshot on coming back. Returns the cleanup.
 */
export const setupAppFocus = (dispatch: AppDispatch): (() => void) => {
  return setupListeners(dispatch, (_listenerDispatch, { onFocus, onFocusLost }) => {
    const subscription = AppState.addEventListener('change', (appStateStatus) => {
      if (appStateStatus === 'active') {
        dispatch(onFocus());
        dispatch(refetchStaleRoomsSnapshot());

        return;
      }

      dispatch(onFocusLost());
    });

    return () => {
      subscription.remove();
    };
  });
};
