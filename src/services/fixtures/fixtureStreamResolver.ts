// Stream resolver for `EXPO_PUBLIC_DATA_SOURCE=fixtures`. Plays public HLS test streams and maps
// the special demo usernames to each non-playable state, so every player screen can be checked
// on an emulator without touching the real site.
import { normalizeUsername } from '@/features/rooms/model/room';

import { FIXTURE_SPECIAL_USERNAMES } from './fixtureRooms';

import type { StreamResolution, StreamResolver } from '@/services/streamResolver';

/**
 * Long-lived public test streams (Mux, Apple). All use 16:9 ladders like real rooms; a 224x100
 * ladder made the emulator's software decoder keep a stale crop after a quality switch.
 */
export const FIXTURE_TEST_STREAMS = [
  'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
] as const;

const SIMULATED_LATENCY_MS = 400;

function hashUsername(username: string): number {
  let hash = 0;

  for (const character of username) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }

  return hash;
}

export function resolveFixtureStream(username: string, now: number): StreamResolution {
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
}

function createAbortError(): Error {
  const error = new Error('Aborted');

  error.name = 'AbortError';

  return error;
}

export function createFixtureStreamResolver(): StreamResolver {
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

        function handleAbort() {
          clearTimeout(timeoutHandle);
          reject(createAbortError());
        }

        signal?.addEventListener('abort', handleAbort);
      }),
  };
}
