import { useCallback, useRef, useState } from 'react';
import { useTVEventHandler } from 'react-native';

import { createKeyPressFilter, toPlayerCommand } from '../model/remoteCommands';

import type { ZapDirection } from '../model/playbackQueue';
import type { TVRemoteEvent } from 'react-native';

/** Held Left/Right repeats quickly; this keeps zapping through rooms at a readable pace. */
const ZAP_REPEAT_INTERVAL_MS = 250;

export interface UsePlayerRemoteOptions {
  onZap: (direction: ZapDirection) => void;
  onRevealOverlay: () => void;
}

export function usePlayerRemote({ onZap, onRevealOverlay }: UsePlayerRemoteOptions): void {
  const [shouldHandlePress] = useState(createKeyPressFilter);
  const lastZapAtRef = useRef(0);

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

      const now = Date.now();

      if (now - lastZapAtRef.current < ZAP_REPEAT_INTERVAL_MS) {
        return;
      }

      lastZapAtRef.current = now;
      onZap(command.direction);
    },
    [onRevealOverlay, onZap, shouldHandlePress],
  );

  useTVEventHandler(handleRemoteEvent);
}
