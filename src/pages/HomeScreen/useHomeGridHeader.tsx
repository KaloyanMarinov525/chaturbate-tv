import { useCallback } from 'react';

import { FilterBar } from '@/components/organisms/FilterBar';
import { LibraryRowSection } from '@/components/organisms/LibraryRowSection';

import type { UseHomeGridHeaderOptions } from './useHomeGridHeader.types';
import type { ReactElement } from 'react';

/**
 * What Home's grid scrolls above the rooms: the Favourites and Recently watched shelves and the
 * filters. Pass it as RoomGrid's `header`; this only wires focus and scrolling between them.
 */
export const useHomeGridHeader = ({
  gridRef,
  initialFocus,
}: UseHomeGridHeaderOptions): ReactElement => {
  const { initialListId, markCardFocused, rearmInitialFocus } = initialFocus;

  const revealHeaderSection = useCallback(
    (sectionTop: number) => {
      gridRef.current?.revealHeaderSection(sectionTop);
    },
    [gridRef],
  );

  return (
    <>
      <LibraryRowSection
        listId="favourites"
        title="Favourites"
        wantsInitialFocus={initialListId === 'favourites'}
        onCardFocus={markCardFocused}
        onRequestFocusElsewhere={rearmInitialFocus}
        onRowFocus={revealHeaderSection}
      />

      <LibraryRowSection
        listId="recents"
        title="Recently watched"
        wantsInitialFocus={initialListId === 'recents'}
        onCardFocus={markCardFocused}
        onRequestFocusElsewhere={rearmInitialFocus}
        onRowFocus={revealHeaderSection}
      />

      <FilterBar />
    </>
  );
};
