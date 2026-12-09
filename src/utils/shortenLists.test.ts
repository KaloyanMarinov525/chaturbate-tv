import { shortenLists } from './shortenLists';

describe('shortenLists', () => {
  it('cuts long lists at any depth and says how many items are missing', () => {
    const state = { query: { rooms: ['a', 'b', 'c', 'd'], totalCount: 4 } };

    expect(shortenLists(state, 2)).toEqual({
      query: { rooms: ['a', 'b', '… 2 more'], totalCount: 4 },
    });
    expect(shortenLists([{ tags: ['a', 'b', 'c'] }], 2)).toEqual([
      { tags: ['a', 'b', '… 1 more'] },
    ]);
  });

  it('keeps everything else, and does not change the original', () => {
    const state = { filter: null, isOpen: true, tags: ['a', 'b'], error: undefined };

    expect(shortenLists(state, 2)).toEqual(state);

    const usernames = Object.freeze(['a', 'b', 'c']);

    shortenLists(usernames, 1);
    expect(usernames).toEqual(['a', 'b', 'c']);
  });
});
