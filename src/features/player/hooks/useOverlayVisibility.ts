import { useCallback, useEffect, useState } from 'react';

import { OVERLAY_AUTO_HIDE_MS } from './useOverlayVisibility.constants';

import type { OverlayVisibility } from './useOverlayVisibility.types';

/**
 * Auto-hiding overlay state. While `isPinned` (e.g. connecting or buffering) the overlay stays up;
 * the countdown starts once it is released.
 */
export const useOverlayVisibility = (isPinned: boolean): OverlayVisibility => {
  const [isVisible, setIsVisible] = useState(true);
  const [revealCount, setRevealCount] = useState(0);

  useEffect(() => {
    if (!isVisible || isPinned) {
      return;
    }

    const timeoutHandle = setTimeout(() => {
      setIsVisible(false);
    }, OVERLAY_AUTO_HIDE_MS);

    return () => {
      clearTimeout(timeoutHandle);
    };
  }, [isPinned, isVisible, revealCount]);

  const reveal = useCallback(() => {
    setIsVisible(true);
    setRevealCount((count) => count + 1);
  }, []);

  return { isVisible: isVisible || isPinned, reveal };
};
