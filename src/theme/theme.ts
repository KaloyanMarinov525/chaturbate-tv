import { IS_TVOS } from './platform.constants';

import type { TypographyVariant } from './theme.types';
import type { TextStyle } from 'react-native';

const designScale = IS_TVOS ? 2 : 1;

/**
 * Converts a size from the design, made for Android TV's 960x540dp canvas. tvOS lays the same
 * screen out on 1920x1080 points, so sizes double there. Every size in the UI goes through this:
 * the tokens below already do, other numbers in styles and constants call it themselves.
 */
export const scaleSize = (size: number): number => {
  return size * designScale;
};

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
  xxs: scaleSize(2),
  xs: scaleSize(4),
  sm: scaleSize(8),
  md: scaleSize(12),
  lg: scaleSize(16),
  xl: scaleSize(24),
  xxl: scaleSize(32),
} as const;

/** Overscan-safe margins for a 960x540dp TV canvas (5% horizontal / vertical guidance). */
export const tvSafeArea = {
  horizontal: scaleSize(48),
  vertical: scaleSize(27),
} as const;

export const radii = {
  sm: scaleSize(6),
  md: scaleSize(10),
  lg: scaleSize(16),
  pill: 999,
} as const;

export const focusAnimation = {
  cardScale: 1.08,
  chipScale: 1.06,
  durationMs: 160,
} as const;

export const typography: Readonly<Record<TypographyVariant, TextStyle>> = {
  title: { fontSize: scaleSize(30), fontWeight: '700', letterSpacing: scaleSize(0.2) },
  heading: { fontSize: scaleSize(20), fontWeight: '700' },
  subheading: { fontSize: scaleSize(16), fontWeight: '600' },
  body: { fontSize: scaleSize(14), fontWeight: '400' },
  caption: { fontSize: scaleSize(12), fontWeight: '500' },
  label: { fontSize: scaleSize(13), fontWeight: '600', letterSpacing: scaleSize(0.3) },
};

/** Room card geometry: thumbnails are 4:3 (the feed serves 360x270). */
export const roomCardLayout = {
  // 960dp-wide TV canvas minus overscan margins fits five 156dp cards.
  minimumWidth: scaleSize(150),
  gap: scaleSize(20),
  thumbnailAspectRatio: 4 / 3,
  metaHeight: scaleSize(46),
} as const;

export const getRoomCardHeight = (cardWidth: number): number => {
  return Math.round(cardWidth / roomCardLayout.thumbnailAspectRatio) + roomCardLayout.metaHeight;
};
