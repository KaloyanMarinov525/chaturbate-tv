import { View } from 'react-native';

import { scrimRgb } from '../../../theme/theme';

import { BAND_COUNT } from './VerticalFade.constants';
import { styles } from './VerticalFade.styles';

import type { VerticalFadeProps } from './VerticalFade.types';

/**
 * A transparent-to-dark vertical gradient made of thin bands, so text panels blend into bright
 * video without adding a native gradient module. At TV viewing distance the steps are invisible.
 */
export const VerticalFade = ({ height, maxOpacity }: VerticalFadeProps) => {
  return (
    <View style={{ height }} pointerEvents="none">
      {Array.from({ length: BAND_COUNT }, (_, bandIndex) => {
        // Linear ramp: equal steps keep every band edge equally (in)visible.
        const opacity = (maxOpacity * (bandIndex + 1)) / BAND_COUNT;

        return (
          <View
            key={bandIndex}
            style={[styles.band, { backgroundColor: `rgba(${scrimRgb}, ${opacity.toFixed(3)})` }]}
          />
        );
      })}
    </View>
  );
};
