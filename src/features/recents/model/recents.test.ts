import { createTestSavedRoom } from '@/features/rooms/model/savedRoom.fixtures';

import { recordRecent } from './recents';

describe('recordRecent', () => {
  it('moves a re-watched room to the front without duplicating it', () => {
    const recents = ['alpha', 'beta', 'gamma'].map((username) => createTestSavedRoom(username));
    const recorded = recordRecent(recents, createTestSavedRoom('gamma', 9));

    expect(recorded.map(({ username }) => username)).toEqual(['gamma', 'alpha', 'beta']);
    expect(recorded[0]?.savedAt).toBe(9);
  });

  it('keeps only the newest rooms', () => {
    const recents = [createTestSavedRoom('alpha'), createTestSavedRoom('beta')];
    const recorded = recordRecent(recents, createTestSavedRoom('gamma'), 2);

    expect(recorded.map(({ username }) => username)).toEqual(['gamma', 'alpha']);
  });
});
