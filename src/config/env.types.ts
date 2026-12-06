import type { DATA_SOURCES } from './env.constants';

export type DataSourceMode = (typeof DATA_SOURCES)[number];

export interface RuntimeEnvironment {
  EXPO_PUBLIC_CHATURBATE_CAMPAIGN: string | undefined;
  EXPO_PUBLIC_DATA_SOURCE: string | undefined;
}
