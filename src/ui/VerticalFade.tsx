import { StyleSheet, View } from 'react-native';

import { scrimRgb } from './theme';

// Enough bands that each opacity step is under 2%, which hides banding even over white video.
const BAND_COUNT = 48;

export interface VerticalFadeProps {
  height: number;
  /** Opacity reached at the bottom edge; the top edge is fully transparent. */
  maxOpacity: number;
}

/**
 * A transparent-to-dark vertical gradient made of thin bands, so text panels blend into bright
 * video without adding a native gradient module. At TV viewing distance the steps are invisible.
 */
export function VerticalFade({ height, maxOpacity }: VerticalFadeProps) {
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
}

const styles = StyleSheet.create({
  // Flex bands are snapped to the pixel grid by layout, so there are no seams between them.
  band: {
    flex: 1,
  },
});
