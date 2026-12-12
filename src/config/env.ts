import { createEnv } from '@t3-oss/env-core';
import * as zod from 'zod';

import { SITE_ORIGIN_PATTERN } from './env.constants';

import type { RuntimeEnvironment } from './env.types';

/**
 * Validates the environment with t3-env. A bad value (e.g. a site origin with a path) throws at
 * startup with the variable named, instead of quietly sending requests to the wrong place.
 */
export const createAppEnv = (runtimeEnvironment: RuntimeEnvironment) =>
  createEnv({
    clientPrefix: 'EXPO_PUBLIC_',
    client: {
      /** Affiliate campaign code (`wm`). Optional: without it, Home explains how to add one. */
      EXPO_PUBLIC_CHATURBATE_CAMPAIGN: zod
        .string()
        .trim()
        .transform((value) => (value.length > 0 ? value : undefined))
        .optional(),
      /**
       * Where the room feed and stream lookups go: the real site, or the mock site
       * (`npm run mock-site`). Required, so a missing `.env` never falls back to the real site.
       */
      EXPO_PUBLIC_SITE_ORIGIN: zod
        .string()
        .trim()
        .regex(SITE_ORIGIN_PATTERN, 'must be http(s)://host[:port], without a path or trailing /'),
    },
    runtimeEnvStrict: runtimeEnvironment,
    // `KEY=` in .env means "not set".
    emptyStringAsUndefined: true,
  });

// Expo inlines EXPO_PUBLIC_* at bundle time only for literal `process.env.NAME` accesses,
// so every variable is read explicitly here.
export const env = createAppEnv({
  EXPO_PUBLIC_CHATURBATE_CAMPAIGN: process.env.EXPO_PUBLIC_CHATURBATE_CAMPAIGN,
  EXPO_PUBLIC_SITE_ORIGIN: process.env.EXPO_PUBLIC_SITE_ORIGIN,
});

/** The mock site answers over plain HTTP; the real site only over HTTPS. */
export const usesMockSite = env.EXPO_PUBLIC_SITE_ORIGIN.startsWith('http://');
