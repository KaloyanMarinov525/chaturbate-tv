import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';

import { resolveRestoreIndex } from '../../player/model/playbackQueue';
import { usePlaybackSessionStore } from '../../player/store/playbackSessionStore';

import type { RoomListId } from '../../player/model/playbackQueue';
import type { RoomGridHandle } from '../components/RoomGrid';
import type { Room } from '../model/room';
import type { RefObject } from 'react';

export interface UseGridFocusRestoreOptions {
  listId: RoomListId;
  usernames: readonly string[];
  gridRef: RefObject<RoomGridHandle | null>;
}

export interface GridFocusRestore {
  /** Index of the card that should take TV focus, or null to leave focus where it is. */
  preferredFocusIndex: number | null;
  /** Pass to every card's onFocus. */
  handleRoomFocus: (room: Room, index: number) => void;
}

/**
 * Owns TV focus for a room grid:
 * - the first card takes focus once rooms are available (initial screen focus),
 * - when the screen regains focus after the player, the card for the last room watched (which
 *   may differ from the one opened, after zapping) is scrolled into view and focused.
 * The request is cleared as soon as the card reports focus, so a later remount cannot steal it.
 */
export function useGridFocusRestore({
  listId,
  usernames,
  gridRef,
}: UseGridFocusRestoreOptions): GridFocusRestore {
  const [focusRequest, setFocusRequest] = useState<number | null>(null);
  const [hasFocusedGrid, setHasFocusedGrid] = useState(false);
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
      return;
    }

    gridRef.current?.scrollToItem(restoreIndex);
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

  const handleRoomFocus = useCallback((_: Room, index: number) => {
    setHasFocusedGrid(true);
    setFocusRequest((currentRequest) => (currentRequest === index ? null : currentRequest));
  }, []);

  const initialFocusIndex = !hasFocusedGrid && usernames.length > 0 ? 0 : null;

  return {
    preferredFocusIndex: focusRequest ?? initialFocusIndex,
    handleRoomFocus,
  };
}
