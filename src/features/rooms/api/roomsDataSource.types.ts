import type { RoomsSnapshot } from '@/features/rooms/model/room.types';

/** Where room snapshots come from; tests pass a fake one to the store. */
export interface RoomsDataSource {
  fetchSnapshot(signal?: AbortSignal): Promise<RoomsSnapshot>;
}

export interface RoomsDataSourceOptions {
  /** `http(s)://host[:port]` of the real or the mock site. */
  origin: string;
  /** An empty code fails every fetch with `config-missing`. */
  campaignCode: string;
}
