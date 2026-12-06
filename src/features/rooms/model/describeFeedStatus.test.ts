import { formatClockTime } from '@/shared/format';

import { describeFeedStatus } from './describeFeedStatus';
import { createTestSnapshot } from './room.fixtures';

const FETCHED_AT = new Date(2026, 0, 1, 14, 50).getTime();

describe('describeFeedStatus', () => {
  it('tells a first load apart from a list that never loaded', () => {
    expect(describeFeedStatus(undefined, true)).toBe('Loading rooms…');
    expect(describeFeedStatus(undefined, false)).toBe('Room list not loaded');
  });

  it('says Refreshing while a loaded list is fetched again', () => {
    expect(describeFeedStatus(createTestSnapshot(3), true)).toBe('Refreshing…');
  });

  it('counts the live rooms and gives the fetch time', () => {
    const snapshot = createTestSnapshot(1234, { fetchedAt: FETCHED_AT });

    expect(describeFeedStatus(snapshot, false)).toBe(
      `1,234 rooms live · updated ${formatClockTime(FETCHED_AT)}`,
    );
  });

  it('notes a list cut short by the paging cap', () => {
    const snapshot = createTestSnapshot(2, { fetchedAt: FETCHED_AT, isTruncated: true });

    expect(describeFeedStatus(snapshot, false)).toContain('2 rooms live (first part of the list)');
  });
});
