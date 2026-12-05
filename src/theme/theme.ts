import type { TextStyle } from 'react-native';

/** RGB of the dark scrims, for building translucent variants (e.g. gradients). */
export const scrimRgb = '5, 5, 10';
/** Opacity of `colors.scrimStrong`; gradients that lead into it end at this value. */
export const scrimStrongOpacity = 0.9;

export const colors = {
  background: '#0B0B12',
  surface: '#16151F',
  surfaceRaised: '#211F2E',
  border: '#2E2B3D',
  textPrimary: '#FFFFFF',
  textSecondary: '#C2BDD6',
  textMuted: '#8A85A0',
  accent: '#7C5CFF',
  accentSecondary: '#E0457B',
  focusRing: '#FFFFFF',
  live: '#FF3B5C',
  online: '#34D399',
  offline: '#6B6880',
  danger: '#F87171',
  scrim: `rgba(${scrimRgb}, 0.72)`,
  scrimStrong: `rgba(${scrimRgb}, ${scrimStrongOpacity})`,
  scrimLight: `rgba(${scrimRgb}, 0.45)`,
  skeleton: '#232131',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Overscan-safe margins for a 960x540dp TV canvas (5% horizontal / vertical guidance). */
export const tvSafeArea = {
  horizontal: 48,
  vertical: 27,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;

export const focusAnimation = {
  cardScale: 1.08,
  chipScale: 1.06,
  durationMs: 160,
} as const;

export type TypographyVariant = 'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'label';

export const typography: Readonly<Record<TypographyVariant, TextStyle>> = {
  title: { fontSize: 30, fontWeight: '700', letterSpacing: 0.2 },
  heading: { fontSize: 20, fontWeight: '700' },
  subheading: { fontSize: 16, fontWeight: '600' },
  body: { fontSize: 14, fontWeight: '400' },
  caption: { fontSize: 12, fontWeight: '500' },
  label: { fontSize: 13, fontWeight: '600', letterSpacing: 0.3 },
};

/** Room card geometry: thumbnails are 4:3 (the feed serves 360x270). */
export const roomCardLayout = {
  // 960dp-wide TV canvas minus overscan margins fits five 156dp cards.
  minimumWidth: 150,
  gap: 20,
  thumbnailAspectRatio: 4 / 3,
  metaHeight: 46,
} as const;

export function getRoomCardHeight(cardWidth: number): number {
  return Math.round(cardWidth / roomCardLayout.thumbnailAspectRatio) + roomCardLayout.metaHeight;
}
