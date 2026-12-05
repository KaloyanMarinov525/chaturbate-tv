import type { RoomGridProps } from '@/components/organisms/RoomGrid';
import type { ReactNode } from 'react';

export interface SearchTemplateProps {
  searchField: ReactNode;
  /** Shown beside the field, e.g. "Open ‘name’". */
  searchAction: ReactNode;
  /** Tag suggestions while the query is empty. */
  suggestions: ReactNode;
  resultsTitle: ReactNode;
  /** The results grid; the template supplies its list header. */
  grid: Omit<RoomGridProps, 'header'>;
}
