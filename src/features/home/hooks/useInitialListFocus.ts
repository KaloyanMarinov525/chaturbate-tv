import { useCallback, useState } from 'react';

import type { RoomListId } from '../../player/model/playbackQueue';

export interface ListSize {
  listId: RoomListId;
  count: number;
}

export interface InitialListFocus {
  /** The list whose first card should take focus, until any card has been focused. */
  initialListId: RoomListId | null;
  markCardFocused: () => void;
  /** Hands focus to the first non-empty list again (when a focus restore had nowhere to go). */
  rearmInitialFocus: () => void;
}

/** First non-empty list (top to bottom) gets the screen's initial focus, until a card is focused. */
export function useInitialListFocus(listSizes: readonly ListSize[]): InitialListFocus {
  const [hasFocusedCard, setHasFocusedCard] = useState(false);

  const markCardFocused = useCallback(() => {
    setHasFocusedCard(true);
  }, []);

  const rearmInitialFocus = useCallback(() => {
    setHasFocusedCard(false);
  }, []);

  const initialListId = hasFocusedCard
    ? null
    : (listSizes.find((listSize) => listSize.count > 0)?.listId ?? null);

  return { initialListId, markCardFocused, rearmInitialFocus };
}
