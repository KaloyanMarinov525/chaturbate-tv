import { saveLibraryChanges } from '@/features/library/store/libraryPersistence';
import { librarySlice } from '@/features/library/store/librarySlice';
import { syncLibraryWithFeed } from '@/features/library/store/libraryThunks';
import { roomsApi } from '@/features/rooms/api/roomsApi';

import type { AppStartListening } from './store.types';
import type { KeyValueStore } from '@/services/storage/keyValueStore.types';

/** Side effects that follow state changes: saving the library, and refreshing it from the feed. */
export const startAppListeners = (
  startListening: AppStartListening,
  libraryStorage: KeyValueStore,
): void => {
  startListening({
    predicate: (_action, currentState, previousState) =>
      librarySlice.selectSlice(currentState) !== librarySlice.selectSlice(previousState),
    effect: (_action, listenerApi) => {
      saveLibraryChanges(
        librarySlice.selectSlice(listenerApi.getOriginalState()),
        librarySlice.selectSlice(listenerApi.getState()),
        libraryStorage,
      );
    },
  });

  startListening({
    matcher: roomsApi.endpoints.getRoomsSnapshot.matchFulfilled,
    effect: (_action, listenerApi) => {
      listenerApi.dispatch(syncLibraryWithFeed());
    },
  });
};
