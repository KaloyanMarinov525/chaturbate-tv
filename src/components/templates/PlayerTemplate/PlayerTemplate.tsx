import { View } from 'react-native';

import { styles } from './PlayerTemplate.styles';

import type { PlayerTemplateProps } from './PlayerTemplate.types';

/** Player layout: the video stage, the info overlay above it, and the status panel on top. */
export const PlayerTemplate = ({ stage, overlay, status }: PlayerTemplateProps) => {
  return (
    <View style={styles.screen}>
      {stage}
      {overlay}
      {status}
    </View>
  );
};
