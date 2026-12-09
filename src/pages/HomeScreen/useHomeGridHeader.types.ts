import type { RoomGridHandle } from '@/components/organisms/RoomGrid';
import type { InitialListFocus } from '@/features/home/hooks/useInitialListFocus.types';
import type { RefObject } from 'react';

/** Only HomeScreen's own state: the sections read their data themselves. */
export interface UseHomeGridHeaderOptions {
  /** The grid the shelves sit in: a focused shelf scrolls it so the whole shelf is in view. */
  gridRef: RefObject<RoomGridHandle | null>;
  /** Which list takes focus first; shared with the grid so focus lands in exactly one place. */
  initialFocus: InitialListFocus;
}
