import { useCallback, useEffect, useState } from 'react';

import { streamResolver } from '@/services/appServices';
import { isAbortError } from '@/services/http/fetchWithTimeout';

import type { ResolvedStream, SettledLookup } from './useResolvedStream.types';
import type { StreamResolution } from '@/services/streamResolver.types';

const toUnexpectedFailure = (error: unknown): StreamResolution => {
  return {
    kind: 'error',
    reason: 'unexpected-response',
    detail: error instanceof Error ? error.message : String(error),
  };
};

/**
 * Resolves the HLS URL for a room. Each new room or retry cancels the previous lookup; results are
 * never cached because the site's playlist URLs only work once.
 */
export const useResolvedStream = (username: string): ResolvedStream => {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<SettledLookup | null>(null);
  const requestKey = `${username}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    const settle = (resolution: StreamResolution) => {
      if (!controller.signal.aborted) {
        setSettled({ requestKey, resolution });
      }
    };

    streamResolver.resolve(username, { signal: controller.signal }).then(settle, (error) => {
      if (!isAbortError(error)) {
        settle(toUnexpectedFailure(error));
      }
    });

    return () => {
      controller.abort();
    };
  }, [requestKey, username]);

  const retry = useCallback(() => {
    setAttempt((currentAttempt) => currentAttempt + 1);
  }, []);

  return {
    requestKey,
    resolution: settled?.requestKey === requestKey ? settled.resolution : null,
    retry,
  };
};
