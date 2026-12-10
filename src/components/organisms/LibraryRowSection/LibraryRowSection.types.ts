import type { LibraryListId } from '@/features/library/model/libraryLists.types';
import type { ListFocusCoordination } from '@/features/rooms/hooks/useListFocus.types';

/** The section reads its rooms itself; the screen only wires focus between its lists. */
export interface LibraryRowSectionProps extends ListFocusCoordination {
  listId: LibraryListId;
  title: string;
  /** Called with the row's top (dp within the grid header) whenever one of its cards is focused. */
  onRowFocus: (rowTop: number) => void;
}
