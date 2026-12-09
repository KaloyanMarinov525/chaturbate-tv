import { useNavigation } from 'expo-router';
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

import { resolveRestoreIndex } from '@/features/player/model/playbackQueue';
import { consumeFocusRestoreTarget } from '@/features/player/store/playbackSessionThunks';
import { resolveFocusAfterResize } from '@/features/rooms/model/listFocus';
import { useAppDispatch } from '@/store/hooks';
import { IS_TVOS } from '@/theme/platform.constants';

import type { ListFocusRestore, UseListFocusRestoreOptions } from './useListFocusRestore.types';
import type { Room } from '@/features/rooms/model/room.types';
import type { NativeStackNavigationProp } from 'expo-router';
import type { ParamListBase } from 'expo-router/react-navigation';

/**
 * Owns TV focus for one room list:
 * - its first card takes focus when `wantsInitialFocus` (initial screen focus),
 * - when the screen comes back after the player, the card for the last room watched (which may
 *   differ from the one opened, after zapping) is scrolled into view and, once the screen has
 *   finished appearing, focused,
 * - when the list shrinks under the focused card, focus moves to the new last card (or to another
 *   list when this one empties) instead of Android jumping to the top of the screen.
 * A request is cleared as soon as the card reports focus, so a later remount cannot steal it.
 */
export const useListFocusRestore = ({
  listId,
  usernames,
  scrollToIndex,
  wantsInitialFocus,
  onCardFocus,
  onRequestFocusElsewhere,
}: UseListFocusRestoreOptions): ListFocusRestore => {
  const [focusRequest, setFocusRequest] = useState<number | null>(null);
  // Which card of this list has focus right now; a ref, as it changes on every D-pad move.
  const focusedIndexRef = useRef<number | null>(null);
  // Card to focus once the screen has finished appearing after the player (see below).
  const pendingRestoreIndexRef = useRef<number | null>(null);
  // Card that was asked to take focus after the player, until it has.
  const restoringIndexRef = useRef<number | null>(null);
  const hasScreenAppearedRef = useRef(false);
  const dispatch = useAppDispatch();

  const prepareFocusRestore = useEffectEvent(() => {
    const target = dispatch(consumeFocusRestoreTarget(listId));

    if (target === null) {
      return;
    }

    const restoreIndex = resolveRestoreIndex(usernames, target);

    if (restoreIndex === -1) {
      onRequestFocusElsewhere?.();

      return;
    }

    // Scroll now, so the list is already in place while the screen fades back in.
    scrollToIndex(restoreIndex);
    pendingRestoreIndexRef.current = restoreIndex;
  });

  const applyFocusRestore = useEffectEvent(() => {
    const restoreIndex = pendingRestoreIndexRef.current;

    pendingRestoreIndexRef.current = null;

    // Without zapping, the system has already put focus on the right card. A request would then
    // never be cleared (the card reports no new focus), and would steal focus when the card is
    // rendered again after scrolling away and back.
    if (restoreIndex === null || restoreIndex === focusedIndexRef.current) {
      return;
    }

    // Again: the system's own refocus (see below) may have scrolled back to the room that was
    // opened. After a long zap the card to focus would then not be rendered, and never take focus.
    scrollToIndex(restoreIndex);
    restoringIndexRef.current = restoreIndex;
    setFocusRequest(restoreIndex);
  });

  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

  useEffect(() => {
    // 'focus' fires when this screen becomes the top of the stack again (e.g. Back from the
    // player). As the screen appears, the system puts focus back on the card that last had it (the
    // room that was opened), which would override a focus request made before that. So the request
    // waits for 'transitionEnd', when the screen has finished appearing: after zapping, focus then
    // lands on the room last watched. Android sends 'focus' first; tvOS closes the player natively
    // and sends 'transitionEnd' first, so whichever comes last applies the request. The Effect
    // Events always see the current list.
    const unsubscribeBlur = navigation.addListener('blur', () => {
      hasScreenAppearedRef.current = false;
    });
    const unsubscribeFocus = navigation.addListener('focus', () => {
      prepareFocusRestore();

      if (hasScreenAppearedRef.current) {
        applyFocusRestore();
      }
    });
    const unsubscribeTransitionEnd = navigation.addListener('transitionEnd', (event) => {
      if (!event.data.closing) {
        hasScreenAppearedRef.current = true;
        applyFocusRestore();
      }
    });

    return () => {
      unsubscribeBlur();
      unsubscribeFocus();
      unsubscribeTransitionEnd();
    };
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

      if (restoringIndexRef.current === index) {
        restoringIndexRef.current = null;

        // A card rendered for the request takes focus before Android has laid it out, so Android
        // scrolls to the wrong place (the top of the list). By now it has its position.
        if (!IS_TVOS) {
          scrollToIndex(index);
        }
      }
    },
    [onCardFocus, scrollToIndex],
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
