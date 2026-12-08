import type { AppStartListening, RootState } from './store.types';
import type { SavedRoom } from '@/features/rooms/model/savedRoom.types';
import type { KeyValueStore } from '@/services/storage/keyValueStore.types';
import type { ActionCreatorWithPayload } from '@reduxjs/toolkit';

/** One list of saved rooms, and where it is saved. */
export interface SavedRoomsListenerOptions {
  startListening: AppStartListening;
  storage: KeyValueStore;
  storageKey: string;
  selectSavedRooms: (state: RootState) => readonly SavedRoom[];
  savedRoomsRefreshed: ActionCreatorWithPayload<readonly SavedRoom[]>;
}
