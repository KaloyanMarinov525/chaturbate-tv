import { createEnv } from '@t3-oss/env-core';
import * as zod from 'zod';

export const DATA_SOURCES = ['live', 'fixtures'] as const;

export type DataSourceMode = (typeof DATA_SOURCES)[number];

export interface RuntimeEnvironment {
  EXPO_PUBLIC_CHATURBATE_CAMPAIGN: string | undefined;
  EXPO_PUBLIC_DATA_SOURCE: string | undefined;
}

/**
 * Validates the environment with t3-env. A bad value (e.g. a typo in EXPO_PUBLIC_DATA_SOURCE)
 * throws at startup with the variable named, instead of quietly running in the wrong mode.
 */
export const createAppEnv = (runtimeEnvironment: RuntimeEnvironment) =>
  createEnv({
    clientPrefix: 'EXPO_PUBLIC_',
    client: {
      /**
       * Affiliate campaign code (`wm`). Optional: without it, Home explains how to add one
       * (and fixtures mode does not need it).
       */
      EXPO_PUBLIC_CHATURBATE_CAMPAIGN: zod
        .string()
        .trim()
        .transform((value) => (value.length > 0 ? value : undefined))
        .optional(),
      EXPO_PUBLIC_DATA_SOURCE: zod.enum(DATA_SOURCES).default('live'),
    },
    runtimeEnvStrict: runtimeEnvironment,
    // `KEY=` in .env means "not set".
    emptyStringAsUndefined: true,
  });

// Expo inlines EXPO_PUBLIC_* at bundle time only for literal `process.env.NAME` accesses,
// so every variable is read explicitly here.
export const env = createAppEnv({
  EXPO_PUBLIC_CHATURBATE_CAMPAIGN: process.env.EXPO_PUBLIC_CHATURBATE_CAMPAIGN,
  EXPO_PUBLIC_DATA_SOURCE: process.env.EXPO_PUBLIC_DATA_SOURCE,
});
