import type { LibraryListId } from '@/features/library/model/libraryLists.types';

/** The section reads its rooms itself; the screen only wires focus between its lists. */
export interface LibraryRowSectionProps {
  listId: LibraryListId;
  title: string;
  wantsInitialFocus: boolean;
  onCardFocus: () => void;
  onRequestFocusElsewhere: () => void;
  /** Called with the row's top (dp within the grid header) whenever one of its cards is focused. */
  onRowFocus: (rowTop: number) => void;
}
