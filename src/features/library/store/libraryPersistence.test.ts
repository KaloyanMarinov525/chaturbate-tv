import { encodeLibraryDocument } from '@/features/library/model/libraryLists';
import { createMemoryKeyValueStore } from '@/services/storage/keyValueStore';

import { loadLibraryState, saveLibraryChanges } from './libraryPersistence';

import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';

const ALPHA: LibraryEntry = { username: 'alpha', thumbnailUrl: '', savedAt: 1 };
const BRAVO: LibraryEntry = { username: 'bravo', thumbnailUrl: '', savedAt: 2 };

describe('libraryPersistence', () => {
  it('loads both saved lists, and empty ones when nothing is saved', () => {
    const storage = createMemoryKeyValueStore({ favourites: encodeLibraryDocument([ALPHA]) });

    expect(loadLibraryState(storage)).toEqual({ favourites: [ALPHA], recents: [] });
  });

  it('writes only the lists that changed', () => {
    const storage = createMemoryKeyValueStore();
    const setString = jest.spyOn(storage, 'setString');
    const recents = [ALPHA];

    saveLibraryChanges({ favourites: [], recents }, { favourites: [BRAVO], recents }, storage);

    expect(setString).toHaveBeenCalledTimes(1);
    expect(loadLibraryState(storage)).toEqual({ favourites: [BRAVO], recents: [] });
  });
});
