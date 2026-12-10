import { useCallback, useRef } from 'react';

import { resolveRestoreIndex } from '@/features/player/model/playbackQueue';
import { consumeFocusRestoreTarget } from '@/features/player/store/playbackSessionThunks';
import { useScreenReturn } from '@/hooks/useScreenReturn';
import { useAppDispatch } from '@/store/hooks';
import { IS_TVOS } from '@/theme/platform.constants';

import type { FocusAfterPlayer, UseFocusAfterPlayerOptions } from './useFocusAfterPlayer.types';

/**
 * Back from the player, focuses the card of the room last watched, which after zapping is not the
 * one that was opened. Opening a room and zapping save it in the playback session; only the list it
 * was opened from takes it. When the screen returns, the list finds the card and scrolls to it; once
 * the screen has settled, the card is asked to take focus.
 */
export const useFocusAfterPlayer = ({
  listId,
  usernames,
  scrollToIndex,
  focusedIndexRef,
  requestFocus,
  onNoCardToFocus,
}: UseFocusAfterPlayerOptions): FocusAfterPlayer => {
  const dispatch = useAppDispatch();
  // Card to focus once the screen has settled.
  const pendingIndexRef = useRef<number | null>(null);
  // Card asked to take focus, until it has.
  const requestedIndexRef = useRef<number | null>(null);

  useScreenReturn({
    onReturn: () => {
      pendingIndexRef.current = null;

      const target = dispatch(consumeFocusRestoreTarget(listId));

      if (target === null) {
        return;
      }

      const index = resolveRestoreIndex(usernames, target);

      if (index === -1) {
        onNoCardToFocus?.();

        return;
      }

      // Scroll now, so the list is already in place while the screen fades back in.
      scrollToIndex(index);
      pendingIndexRef.current = index;
    },
    onSettled: () => {
      const index = pendingIndexRef.current;

      pendingIndexRef.current = null;

      // The system has put focus back on the room that was opened. Without zapping that is the
      // right card, and a request would never be cleared (the card reports no new focus): it would
      // take focus back when the card is rendered again after scrolling away.
      if (index === null || index === focusedIndexRef.current) {
        return;
      }

      // The system's refocus may also have scrolled back to the room that was opened. After a long
      // zap the card to focus would then not be rendered, and could not take focus.
      scrollToIndex(index);
      requestedIndexRef.current = index;
      requestFocus(index);
    },
  });

  const handleCardFocus = useCallback(
    (index: number) => {
      if (requestedIndexRef.current !== index) {
        return;
      }

      requestedIndexRef.current = null;

      // A card rendered for the request takes focus before Android has laid it out, so Android
      // scrolls to the wrong place (the top of the list). By now it has its position.
      if (!IS_TVOS) {
        scrollToIndex(index);
      }
    },
    [scrollToIndex],
  );

  return { handleCardFocus };
};
