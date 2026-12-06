export interface GridRow<Item> {
  rowIndex: number;
  /** Index of the row's first item in the flat list. */
  firstItemIndex: number;
  items: readonly Item[];
}
