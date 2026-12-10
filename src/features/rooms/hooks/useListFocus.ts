import { useCallback, useRef, useState } from 'react';

import { useFocusAfterPlayer } from './useFocusAfterPlayer';
import { useFocusAfterShrink } from './useFocusAfterShrink';

import type { ListFocus, UseListFocusOptions } from './useListFocus.types';
import type { Room } from '@/features/rooms/model/room.types';

/**
 * TV focus for one list of room cards. Focus moves one way only: the list passes
 * `preferredFocusIndex` to its cards as `hasTVPreferredFocus`. Requests come from
 * - the screen's first focus: the first card, when `wantsInitialFocus`,
 * - coming back from the player: the room last watched (`useFocusAfterPlayer`),
 * - the list shrinking under its focused card: the new last card (`useFocusAfterShrink`).
 * A request lasts until its card reports focus, so a card rendered again later (after scrolling
 * away and back) cannot take focus back.
 */
export const useListFocus = ({
  listId,
  usernames,
  scrollToIndex,
  wantsInitialFocus,
  onCardFocus,
  onNoCardToFocus,
}: UseListFocusOptions): ListFocus => {
  // Which card of this list has focus right now; a ref, as it changes on every D-pad move.
  const focusedIndexRef = useRef<number | null>(null);
  const [focusRequest, setFocusRequest] = useState<number | null>(null);

  const { handleCardFocus: handleCardFocusAfterPlayer } = useFocusAfterPlayer({
    listId,
    usernames,
    scrollToIndex,
    focusedIndexRef,
    requestFocus: setFocusRequest,
    onNoCardToFocus,
  });

  useFocusAfterShrink({
    itemCount: usernames.length,
    focusedIndexRef,
    requestFocus: setFocusRequest,
    onNoCardToFocus,
  });

  const handleRoomFocus = useCallback(
    (_: Room, index: number) => {
      focusedIndexRef.current = index;
      setFocusRequest((currentRequest) => (currentRequest === index ? null : currentRequest));
      handleCardFocusAfterPlayer(index);
      onCardFocus?.();
    },
    [handleCardFocusAfterPlayer, onCardFocus],
  );

  const handleRoomBlur = useCallback((_: Room, index: number) => {
    if (focusedIndexRef.current === index) {
      focusedIndexRef.current = null;
    }
  }, []);

  const initialFocusIndex = wantsInitialFocus && usernames.length > 0 ? 0 : null;

  return {
    preferredFocusIndex: focusRequest ?? initialFocusIndex,
    handleRoomFocus,
    handleRoomBlur,
  };
};
