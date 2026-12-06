import { DEFAULT_ROOM_FILTERS } from '@/features/rooms/model/selectors.constants';

import { useRoomFiltersStore } from './roomFiltersStore';

describe('useRoomFiltersStore', () => {
  beforeEach(() => {
    useRoomFiltersStore.setState(useRoomFiltersStore.getInitialState(), true);
  });

  it('changes one filter and keeps the others', () => {
    useRoomFiltersStore.getState().toggleTag('music');
    useRoomFiltersStore.getState().setGender('couple');
    useRoomFiltersStore.getState().setSort('most-viewers');

    expect(useRoomFiltersStore.getState().filters).toEqual({
      gender: 'couple',
      tag: 'music',
      sort: 'most-viewers',
    });
  });

  it('clears the tag when the active tag is selected again', () => {
    useRoomFiltersStore.getState().toggleTag('music');
    useRoomFiltersStore.getState().toggleTag('music');

    expect(useRoomFiltersStore.getState().filters.tag).toBeNull();
  });

  it('resets every filter', () => {
    useRoomFiltersStore.getState().toggleTag('music');
    useRoomFiltersStore.getState().setGender('male');
    useRoomFiltersStore.getState().reset();

    expect(useRoomFiltersStore.getState().filters).toEqual(DEFAULT_ROOM_FILTERS);
  });
});
