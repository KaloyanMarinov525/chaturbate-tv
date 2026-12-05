import { encodeLibraryDocument, toggleEntry } from '@/features/library/model/libraryLists';
import { createMemoryKeyValueStore } from '@/services/storage/keyValueStore';

import { createPersistedEntryList } from './persistedEntryList';

import type { LibraryEntry } from '@/features/library/model/libraryEntry';

const ALPHA: LibraryEntry = {
  username: 'alpha',
  displayName: 'Alpha',
  thumbnailUrl: '',
  savedAt: 1,
};

describe('createPersistedEntryList', () => {
  it('loads what was stored before', () => {
    const store = createMemoryKeyValueStore({ favourites: encodeLibraryDocument([ALPHA]) });

    expect(createPersistedEntryList(store, 'favourites').getSnapshot()).toEqual([ALPHA]);
  });

  it('keeps the snapshot stable until something changes', () => {
    const list = createPersistedEntryList(createMemoryKeyValueStore(), 'favourites');

    expect(list.getSnapshot()).toBe(list.getSnapshot());
  });

  it('persists updates and notifies subscribers', () => {
    const store = createMemoryKeyValueStore();
    const list = createPersistedEntryList(store, 'favourites');
    const listener = jest.fn();
    const unsubscribe = list.subscribe(listener);

    list.update((entries) => toggleEntry(entries, ALPHA));

    expect(list.getSnapshot()).toEqual([ALPHA]);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(createPersistedEntryList(store, 'favourites').getSnapshot()).toEqual([ALPHA]);

    unsubscribe();
    list.update((entries) => toggleEntry(entries, ALPHA));

    expect(listener).toHaveBeenCalledTimes(1);
    expect(list.getSnapshot()).toEqual([]);
  });

  it('skips the write and notification when the updater returns the same list', () => {
    const store = createMemoryKeyValueStore();
    const setString = jest.spyOn(store, 'setString');
    const list = createPersistedEntryList(store, 'favourites');
    const listener = jest.fn();

    list.subscribe(listener);
    list.update((entries) => entries);

    expect(setString).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
  });
});
