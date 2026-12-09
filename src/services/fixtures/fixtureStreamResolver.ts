// Stream resolver for `EXPO_PUBLIC_DATA_SOURCE=fixtures`. Plays public HLS test streams and maps
// the special demo usernames to each non-playable state, so every player screen can be checked
// on an emulator without touching the real site.
import { normalizeUsername } from '@/features/rooms/model/room';

import { FIXTURE_SPECIAL_USERNAMES } from './fixtureRooms.constants';
import { FIXTURE_TEST_STREAMS, SIMULATED_LATENCY_MS } from './fixtureStreamResolver.constants';

import type { StreamResolution, StreamResolver } from '@/services/streamResolver.types';

const hashUsername = (username: string): number => {
  let hash = 0;

  for (const character of username) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }

  return hash;
};

export const resolveFixtureStream = (username: string, now: number): StreamResolution => {
  const slug = normalizeUsername(username);

  switch (slug) {
    case FIXTURE_SPECIAL_USERNAMES.offline:
      return { kind: 'unavailable', reason: 'offline', message: null };
    case FIXTURE_SPECIAL_USERNAMES.private:
      return { kind: 'unavailable', reason: 'private', message: null };
    case FIXTURE_SPECIAL_USERNAMES.blocked:
      return { kind: 'blocked', reason: 'challenge', httpStatus: 403 };

    default: {
      const streamIndex = hashUsername(slug) % FIXTURE_TEST_STREAMS.length;

      return {
        kind: 'playable',
        hlsUrl: FIXTURE_TEST_STREAMS[streamIndex] ?? FIXTURE_TEST_STREAMS[0],
        resolvedAt: now,
      };
    }
  }
};

const createAbortError = (): Error => {
  const error = new Error('Aborted');

  error.name = 'AbortError';

  return error;
};

export const createFixtureStreamResolver = (): StreamResolver => {
  return {
    resolve: (username, options = {}) =>
      new Promise((resolve, reject) => {
        const { signal } = options;

        if (signal?.aborted) {
          reject(createAbortError());

          return;
        }

        const timeoutHandle = setTimeout(() => {
          signal?.removeEventListener('abort', handleAbort);
          resolve(resolveFixtureStream(username, Date.now()));
        }, SIMULATED_LATENCY_MS);

        const handleAbort = () => {
          clearTimeout(timeoutHandle);
          reject(createAbortError());
        };

        signal?.addEventListener('abort', handleAbort);
      }),
  };
};
