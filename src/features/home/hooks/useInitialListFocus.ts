import { useCallback, useState } from 'react';

import type { RoomListId } from '@/features/player/model/playbackQueue';

export interface ListSize {
  listId: RoomListId;
  count: number;
}

export interface InitialListFocus {
  /** The list whose first card should take focus, until any card has been focused. */
  initialListId: RoomListId | null;
  /**
   * True when focus has not settled yet and there is no card to give it to (loading, error or
   * empty states): the screen should focus a button instead, so the remote has a visible target.
   */
  wantsFallbackFocus: boolean;
  markCardFocused: () => void;
  /** Hands focus to the first non-empty list again (Back to top, or the focused list emptied). */
  rearmInitialFocus: () => void;
}

/** First non-empty list (top to bottom) gets the screen's focus, until a card is focused. */
export function useInitialListFocus(listSizes: readonly ListSize[]): InitialListFocus {
  const [hasFocusedCard, setHasFocusedCard] = useState(false);

  const markCardFocused = useCallback(() => {
    setHasFocusedCard(true);
  }, []);

  const rearmInitialFocus = useCallback(() => {
    setHasFocusedCard(false);
  }, []);

  const firstListWithCards = listSizes.find((listSize) => listSize.count > 0)?.listId ?? null;
  const initialListId = hasFocusedCard ? null : firstListWithCards;

  return {
    initialListId,
    wantsFallbackFocus: !hasFocusedCard && firstListWithCards === null,
    markCardFocused,
    rearmInitialFocus,
  };
}
