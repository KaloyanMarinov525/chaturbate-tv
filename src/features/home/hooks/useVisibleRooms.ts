import { selectVisibleRooms, selectVisibleUsernames } from '@/features/home/store/homeSelectors';
import { useAppSelector } from '@/store/hooks';

import type { VisibleRooms } from './useVisibleRooms.types';

/** Home's filtered rooms; memoised selectors, so any component can read them for free. */
export const useVisibleRooms = (): VisibleRooms => {
  return {
    visibleRooms: useAppSelector(selectVisibleRooms),
    visibleUsernames: useAppSelector(selectVisibleUsernames),
  };
};
