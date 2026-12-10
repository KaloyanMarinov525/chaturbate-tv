import type { RoomGridHandle } from '@/components/organisms/RoomGrid';
import type { FocusPropsFor } from '@/features/home/hooks/useInitialListFocus.types';
import type { RefObject } from 'react';

/** Only HomeScreen's own state: the sections read their data themselves. */
export interface UseHomeGridHeaderOptions {
  /** The grid the shelves sit in: a focused shelf scrolls it so the whole shelf is in view. */
  gridRef: RefObject<RoomGridHandle | null>;
  /** Each shelf's share of the screen's focus, so focus lands in exactly one list. */
  focusPropsFor: FocusPropsFor;
}
