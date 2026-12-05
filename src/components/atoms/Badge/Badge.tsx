import { View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';

import { styles } from './Badge.styles';

import type { BadgeProps } from './Badge.types';

/** Small label on top of a thumbnail, e.g. "HD" or the favourite heart. */
export const Badge = ({ label, tone = 'neutral' }: BadgeProps) => {
  return (
    <View style={[styles.badge, tone === 'favourite' && styles.badgeFavourite]}>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
};
