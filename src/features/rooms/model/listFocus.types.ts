/**
 * What to do with TV focus after a list changes size while one of its cards has focus.
 * Cards are keyed by position, so the focused native view survives unless its slot is removed.
 */
export type ListResizeFocus = KeepListFocus | MoveListFocus | ListFocusElsewhere;

/** The focused card is still there: leave focus alone. */
export interface KeepListFocus {
  kind: 'keep';
}

/** The focused slot is gone: focus the card now at `index`. */
export interface MoveListFocus {
  kind: 'move';
  index: number;
}

/** The list is empty: focus has to go to another list. */
export interface ListFocusElsewhere {
  kind: 'elsewhere';
}
