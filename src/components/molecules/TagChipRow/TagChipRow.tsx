import { ScrollView } from 'react-native';

import { FocusableButton } from '@/components/atoms/FocusableButton';

import { styles } from './TagChipRow.styles';

import type { TagChipRowProps } from './TagChipRow.types';

/** Horizontally scrolling #tag chips. */
export const TagChipRow = ({ tags, onSelectTag }: TagChipRowProps) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {tags.map((tag) => (
        <FocusableButton
          key={tag}
          label={`#${tag}`}
          variant="chip"
          onPress={() => {
            onSelectTag(tag);
          }}
        />
      ))}
    </ScrollView>
  );
};
