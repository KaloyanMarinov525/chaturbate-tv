import type { ReactNode } from 'react';

export interface HeaderProps {
  /** Screen title: text, or text with a nested `AppText` for a styled part (Home's "TV"). */
  title: ReactNode;
  /** Small label next to the title, e.g. "DEMO DATA". */
  badge?: string;
  /** Muted line under the title, e.g. Home's feed status. */
  subtitle?: string;
  /** Red line under the subtitle, e.g. a background refresh that failed. */
  warning?: string | null;
  /** Buttons at the end of the title row. */
  actions?: ReactNode;
  /** Full-width content under the title row, e.g. Search's field and tag chips. */
  children?: ReactNode;
}
