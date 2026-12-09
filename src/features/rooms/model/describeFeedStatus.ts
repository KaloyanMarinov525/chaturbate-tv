import { formatClockTime, formatInteger } from '@/utils/format';

import type { RoomsSnapshot } from './room.types';

/** Home's status line: loading, refreshing, or how many rooms are live and when that was. */
export const describeFeedStatus = (
  snapshot: RoomsSnapshot | undefined,
  isFetching: boolean,
): string => {
  if (snapshot === undefined) {
    return isFetching ? 'Loading rooms…' : 'Room list not loaded';
  }

  if (isFetching) {
    return 'Refreshing…';
  }

  const truncatedNote = snapshot.isTruncated ? ' (first part of the list)' : '';

  return `${formatInteger(snapshot.rooms.length)} rooms live${truncatedNote} · updated ${formatClockTime(snapshot.fetchedAt)}`;
};
