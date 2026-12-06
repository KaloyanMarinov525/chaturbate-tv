import type { RoomsDataSource } from './roomsDataSource.types';

/** What the rooms API needs from the store's thunk `extra` (injected, so tests can fake it). */
export interface RoomsApiExtra {
  roomsDataSource: RoomsDataSource;
}
