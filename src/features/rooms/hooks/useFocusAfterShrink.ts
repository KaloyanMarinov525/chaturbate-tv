import { useEffectEvent, useLayoutEffect } from 'react';

import { resolveFocusAfterShrink } from '@/features/rooms/model/listFocus';

import type { UseFocusAfterShrinkOptions } from './useFocusAfterShrink.types';

/**
 * When the list shrinks under its focused card (a favourite removed, a feed refresh), focuses the
 * new last card instead of letting Android jump to the top of the screen. When the list is empty,
 * focus has to leave it: `onNoCardToFocus`.
 */
export const useFocusAfterShrink = ({
  itemCount,
  focusedIndexRef,
  requestFocus,
  onNoCardToFocus,
}: UseFocusAfterShrinkOptions): void => {
  const moveFocusAfterShrink = useEffectEvent((currentItemCount: number) => {
    const decision = resolveFocusAfterShrink(focusedIndexRef.current, currentItemCount);

    if (decision.kind === 'move') {
      requestFocus(decision.index);
    } else if (decision.kind === 'noCard') {
      focusedIndexRef.current = null;
      onNoCardToFocus?.();
    }
  });

  // A layout effect runs in the same commit that removes the card, before the native blur event
  // for that card can arrive and clear the focused index.
  useLayoutEffect(() => {
    moveFocusAfterShrink(itemCount);
  }, [itemCount]);
};
