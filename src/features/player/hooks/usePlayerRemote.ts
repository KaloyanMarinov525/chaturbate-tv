import { useCallback, useState } from 'react';
import { useTVEventHandler } from 'react-native';
import { useThrottledCallback } from 'use-debounce';

import { createKeyPressFilter, toPlayerCommand } from '@/features/player/model/remoteCommands';

import type { ZapDirection } from '@/features/player/model/playbackQueue';
import type { TVRemoteEvent } from 'react-native';

/** Held Left/Right repeats quickly; this keeps zapping through rooms at a readable pace. */
const ZAP_REPEAT_INTERVAL_MS = 250;

export interface UsePlayerRemoteOptions {
  onZap: (direction: ZapDirection) => void;
  onRevealOverlay: () => void;
}

export function usePlayerRemote({ onZap, onRevealOverlay }: UsePlayerRemoteOptions): void {
  const [shouldHandlePress] = useState(createKeyPressFilter);
  // The first press zaps at once; presses inside the interval after it are dropped, not queued.
  const zapAtReadablePace = useThrottledCallback(onZap, ZAP_REPEAT_INTERVAL_MS, {
    trailing: false,
  });

  const handleRemoteEvent = useCallback(
    (event: TVRemoteEvent) => {
      const command = toPlayerCommand(event.eventType);

      if (command === null || !shouldHandlePress(event)) {
        return;
      }

      if (command.kind === 'reveal-overlay') {
        onRevealOverlay();

        return;
      }

      zapAtReadablePace(command.direction);
    },
    [onRevealOverlay, shouldHandlePress, zapAtReadablePace],
  );

  useTVEventHandler(handleRemoteEvent);
}
