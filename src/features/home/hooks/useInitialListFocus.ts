import { useCallback, useState } from 'react';

import type { InitialListFocus, ListSize } from './useInitialListFocus.types';

/** First non-empty list (top to bottom) gets the screen's focus, until a card is focused. */
export const useInitialListFocus = (listSizes: readonly ListSize[]): InitialListFocus => {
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
};
