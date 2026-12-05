import { useCallback, useEffect, useState } from 'react';

export const OVERLAY_AUTO_HIDE_MS = 4_000;

export interface OverlayVisibility {
  isVisible: boolean;
  /** Shows the overlay and restarts the hide timer. */
  reveal: () => void;
}

/**
 * Auto-hiding overlay state. While `isPinned` (e.g. connecting or buffering) the overlay stays up;
 * the countdown starts once it is released.
 */
export function useOverlayVisibility(isPinned: boolean): OverlayVisibility {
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
}
