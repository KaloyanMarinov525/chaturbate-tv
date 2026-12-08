import { createTestRoom } from './room.fixtures';
import { createSavedRoom } from './savedRoom';

describe('createSavedRoom', () => {
  it('keeps the thumbnail of a room in the feed', () => {
    const room = createTestRoom({ username: 'alpha', thumbnailUrl: 'https://img.test/a.jpg' });

    expect(createSavedRoom('alpha', room, 5)).toEqual({
      username: 'alpha',
      thumbnailUrl: 'https://img.test/a.jpg',
      savedAt: 5,
    });
  });

  it('normalises the name of a room that is not in the feed', () => {
    expect(createSavedRoom(' Alpha ', null, 5)).toEqual({
      username: 'alpha',
      thumbnailUrl: '',
      savedAt: 5,
    });
  });
});
