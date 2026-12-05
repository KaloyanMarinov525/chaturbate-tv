import * as zod from 'zod';

export type DataSourceMode = 'live' | 'fixtures';

export interface AppConfig {
  /** Affiliate campaign code (`wm`), or null when not configured. */
  campaignCode: string | null;
  dataSource: DataSourceMode;
}

const environmentSchema = zod.object({
  campaignCode: zod
    .string()
    .optional()
    .transform((value) => {
      const trimmedValue = value?.trim() ?? '';

      return trimmedValue.length > 0 ? trimmedValue : null;
    }),
  dataSource: zod
    .string()
    .optional()
    .transform((value): DataSourceMode => (value?.trim() === 'fixtures' ? 'fixtures' : 'live')),
});

export function parseAppConfig(rawEnvironment: {
  campaignCode: string | undefined;
  dataSource: string | undefined;
}): AppConfig {
  return environmentSchema.parse(rawEnvironment);
}

// Expo inlines EXPO_PUBLIC_* at bundle time only for literal `process.env.NAME` accesses,
// so every variable is read explicitly here.
export const appConfig: AppConfig = parseAppConfig({
  campaignCode: process.env.EXPO_PUBLIC_CHATURBATE_CAMPAIGN,
  dataSource: process.env.EXPO_PUBLIC_DATA_SOURCE,
});
