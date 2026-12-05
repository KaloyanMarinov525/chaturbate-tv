import { ScrollView, View } from 'react-native';

import { FocusableButton } from '@/components/atoms/FocusableButton';

import { GENDER_OPTIONS, SORT_OPTIONS } from './FilterBar.constants';
import { styles } from './FilterBar.styles';

import type { FilterBarProps } from './FilterBar.types';

export const FilterBar = ({
  filters,
  popularTags,
  onGenderChange,
  onSortChange,
  onTagToggle,
  onTagClear,
}: FilterBarProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.chipRow}>
        {GENDER_OPTIONS.map((option) => (
          <FocusableButton
            key={option.value}
            label={option.label}
            variant="chip"
            isSelected={filters.gender === option.value}
            onPress={() => onGenderChange(option.value)}
          />
        ))}

        <View style={styles.divider} />

        {SORT_OPTIONS.map((option) => (
          <FocusableButton
            key={option.value}
            label={option.label}
            variant="chip"
            isSelected={filters.sort === option.value}
            onPress={() => onSortChange(option.value)}
          />
        ))}
      </View>

      {popularTags.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagRowContent}
          // Room for the focus scale so the first/last chip is not clipped.
          style={styles.tagRow}
        >
          <FocusableButton
            label="All tags"
            variant="chip"
            isSelected={filters.tag === null}
            onPress={onTagClear}
          />
          {popularTags.map((tag) => (
            <FocusableButton
              key={tag}
              label={`#${tag}`}
              variant="chip"
              isSelected={filters.tag === tag}
              onPress={() => onTagToggle(tag)}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
};
