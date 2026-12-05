import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

import { resolveRestoreIndex } from '@/features/player/model/playbackQueue';
import { usePlaybackSessionStore } from '@/features/player/store/playbackSessionStore';
import { resolveFocusAfterResize } from '@/features/rooms/model/listFocus';

import type { RoomListId } from '@/features/player/model/playbackQueue';
import type { Room } from '@/features/rooms/model/room';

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
   * Called when this list cannot keep or take focus because it is empty: the player returned to
   * it after its last room went away, or it emptied while one of its cards had focus (e.g. the
   * last favourite was removed). The screen should hand focus to another list.
   */
  onRequestFocusElsewhere?: () => void;
}

export interface ListFocusRestore {
  /** Index of the card that should take TV focus, or null to leave focus where it is. */
  preferredFocusIndex: number | null;
  /** Pass to every card's onFocus. */
  handleRoomFocus: (room: Room, index: number) => void;
  /** Pass to every card's onBlur. */
  handleRoomBlur: (room: Room, index: number) => void;
}

/**
 * Owns TV focus for one room list:
 * - its first card takes focus when `wantsInitialFocus` (initial screen focus),
 * - when the screen regains focus after the player, the card for the last room watched (which
 *   may differ from the one opened, after zapping) is scrolled into view and focused,
 * - when the list shrinks under the focused card, focus moves to the new last card (or to another
 *   list when this one empties) instead of Android jumping to the top of the screen.
 * A request is cleared as soon as the card reports focus, so a later remount cannot steal it.
 */
export function useListFocusRestore({
  listId,
  usernames,
  scrollToIndex,
  wantsInitialFocus,
  onCardFocus,
  onRequestFocusElsewhere,
}: UseListFocusRestoreOptions): ListFocusRestore {
  const [focusRequest, setFocusRequest] = useState<number | null>(null);
  // Which card of this list has focus right now; a ref, as it changes on every D-pad move.
  const focusedIndexRef = useRef<number | null>(null);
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
      onRequestFocusElsewhere?.();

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

  const moveFocusAfterResize = useEffectEvent((itemCount: number) => {
    const decision = resolveFocusAfterResize(focusedIndexRef.current, itemCount);

    if (decision.kind === 'move') {
      setFocusRequest(decision.index);
    } else if (decision.kind === 'elsewhere') {
      focusedIndexRef.current = null;
      onRequestFocusElsewhere?.();
    }
  });

  const itemCount = usernames.length;

  // A layout effect runs in the same commit that removes the card, before the native blur event
  // for that card can arrive and clear the focused index.
  useLayoutEffect(() => {
    moveFocusAfterResize(itemCount);
  }, [itemCount]);

  const handleRoomFocus = useCallback(
    (_: Room, index: number) => {
      focusedIndexRef.current = index;
      onCardFocus?.();
      setFocusRequest((currentRequest) => (currentRequest === index ? null : currentRequest));
    },
    [onCardFocus],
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
}
