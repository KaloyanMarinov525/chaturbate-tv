import { createTestRoom } from './room.fixtures';
import { getRoomIndex } from './roomIndex';

describe('getRoomIndex', () => {
  it('indexes rooms by username', () => {
    const rooms = [createTestRoom({ username: 'alice' }), createTestRoom({ username: 'bob' })];

    expect(getRoomIndex(rooms).get('bob')).toBe(rooms[1]);
  });

  it('builds the index once per rooms array', () => {
    const rooms = [createTestRoom({ username: 'alice' })];

    expect(getRoomIndex(rooms)).toBe(getRoomIndex(rooms));
    expect(getRoomIndex([...rooms])).not.toBe(getRoomIndex(rooms));
  });
});
