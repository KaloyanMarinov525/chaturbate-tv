import type { DataSourceMode } from '@/config/env.types';
import type { RoomsSnapshot } from '@/features/rooms/model/room.types';

/** Where room snapshots come from: the live affiliate feed or built-in fixtures. */
export interface RoomsDataSource {
  readonly mode: DataSourceMode;
  fetchSnapshot(signal?: AbortSignal): Promise<RoomsSnapshot>;
}
