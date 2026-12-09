import { useCallback, useState } from 'react';
import { useTVEventHandler } from 'react-native';
import { useThrottledCallback } from 'use-debounce';

import { createKeyPressFilter, toPlayerCommand } from '@/features/player/model/remoteCommands';

import { ZAP_REPEAT_INTERVAL_MS } from './usePlayerRemote.constants';

import type { UsePlayerRemoteOptions } from './usePlayerRemote.types';
import type { TVRemoteEvent } from 'react-native';

export const usePlayerRemote = ({ onZap, onRevealOverlay }: UsePlayerRemoteOptions): void => {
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
};
