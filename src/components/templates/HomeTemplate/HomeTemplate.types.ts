import type { RoomGridProps } from '@/components/organisms/RoomGrid';
import type { ReactNode } from 'react';

export interface HomeTemplateProps {
  /** Status, refresh and navigation actions. */
  header: ReactNode;
  /** Favourites and recently watched rows. */
  shelves: ReactNode;
  filterBar: ReactNode;
  /** Heading above the grid; omitted while there is nothing to list. */
  gridTitle: ReactNode;
  /** The grid itself; the template supplies its list header. */
  grid: Omit<RoomGridProps, 'header'>;
}
