import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';

import { resolveRestoreIndex } from '../../player/model/playbackQueue';
import { usePlaybackSessionStore } from '../../player/store/playbackSessionStore';

import type { RoomListId } from '../../player/model/playbackQueue';
import type { Room } from '../model/room';

export interface UseListFocusRestoreOptions {
  listId: RoomListId;
  usernames: readonly string[];
  /** Brings the item into view before it is asked to take focus. */
  scrollToIndex: (index: number) => void;
  /** True for the one list that should take focus when the screen first shows content. */
  wantsInitialFocus: boolean;
  /** Called whenever a card in this list gains focus (used to settle initial focus). */
  onCardFocus?: () => void;
  /**
   * Called when the player returns to this list but it is now empty (e.g. its last favourite was
   * removed in the player), so the screen can hand focus to another list instead of none.
   */
  onRestoreFailed?: () => void;
}

export interface ListFocusRestore {
  /** Index of the card that should take TV focus, or null to leave focus where it is. */
  preferredFocusIndex: number | null;
  /** Pass to every card's onFocus. */
  handleRoomFocus: (room: Room, index: number) => void;
}

/**
 * Owns TV focus for one room list:
 * - its first card takes focus when `wantsInitialFocus` (initial screen focus),
 * - when the screen regains focus after the player, the card for the last room watched (which
 *   may differ from the one opened, after zapping) is scrolled into view and focused.
 * The request is cleared as soon as the card reports focus, so a later remount cannot steal it.
 */
export function useListFocusRestore({
  listId,
  usernames,
  scrollToIndex,
  wantsInitialFocus,
  onCardFocus,
  onRestoreFailed,
}: UseListFocusRestoreOptions): ListFocusRestore {
  const [focusRequest, setFocusRequest] = useState<number | null>(null);
  const consumeFocusRestoreTarget = usePlaybackSessionStore(
    (state) => state.consumeFocusRestoreTarget,
  );

  const restoreFocusAfterPlayer = useEffectEvent(() => {
    const target = consumeFocusRestoreTarget(listId);

    if (target === null) {
      return;
    }

    const restoreIndex = resolveRestoreIndex(usernames, target);

    if (restoreIndex === -1) {
      onRestoreFailed?.();

      return;
    }

    scrollToIndex(restoreIndex);
    setFocusRequest(restoreIndex);
  });

  const navigation = useNavigation();

  useEffect(() => {
    // 'focus' fires each time this screen becomes the top of the stack again (e.g. Back from the
    // player); the Effect Event always sees the current list without re-subscribing.
    const unsubscribe = navigation.addListener('focus', () => {
      restoreFocusAfterPlayer();
    });

    return unsubscribe;
  }, [navigation]);

  const handleRoomFocus = useCallback(
    (_: Room, index: number) => {
      onCardFocus?.();
      setFocusRequest((currentRequest) => (currentRequest === index ? null : currentRequest));
    },
    [onCardFocus],
  );

  const initialFocusIndex = wantsInitialFocus && usernames.length > 0 ? 0 : null;

  return {
    preferredFocusIndex: focusRequest ?? initialFocusIndex,
    handleRoomFocus,
  };
}
