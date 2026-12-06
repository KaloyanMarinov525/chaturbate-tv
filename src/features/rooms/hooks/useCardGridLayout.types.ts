export interface CardGridLayout {
  columnCount: number;
  cardWidth: number;
  cardHeight: number;
  gap: number;
  /** Height of one grid row including the gap below it. */
  rowHeight: number;
  contentWidth: number;
}
