import { useCallback, useState } from 'react';

import type { FocusPropsFor, InitialListFocus, ListSize } from './useInitialListFocus.types';

/**
 * Shares TV focus between a screen's lists. The first list with cards (in `listSizes` order) has
 * its first card take focus, until a card of any list has been focused. `focusFirstList` starts
 * that over: on Back to top, and when a list has no card left for focus.
 */
export const useInitialListFocus = (listSizes: readonly ListSize[]): InitialListFocus => {
  const [hasFocusedCard, setHasFocusedCard] = useState(false);

  const handleCardFocus = useCallback(() => {
    setHasFocusedCard(true);
  }, []);

  const focusFirstList = useCallback(() => {
    setHasFocusedCard(false);
  }, []);

  const firstListWithCards = listSizes.find((listSize) => listSize.count > 0)?.listId ?? null;
  const initialListId = hasFocusedCard ? null : firstListWithCards;

  const focusPropsFor: FocusPropsFor = (listId) => ({
    wantsInitialFocus: listId === initialListId,
    onCardFocus: handleCardFocus,
    onNoCardToFocus: focusFirstList,
  });

  return {
    focusPropsFor,
    wantsFallbackFocus: !hasFocusedCard && firstListWithCards === null,
    focusFirstList,
  };
};
