import { ScrollView, View } from 'react-native';

import { FocusableButton } from '@/components/atoms/FocusableButton';
import { useFilterTags } from '@/features/home/hooks/useFilterTags';
import { useRoomFiltersStore } from '@/features/home/store/roomFiltersStore';

import { GENDER_OPTIONS, SORT_OPTIONS } from './FilterBar.constants';
import { styles } from './FilterBar.styles';

/** Home's gender, sort and tag filters, read from and written to the filters store. */
export const FilterBar = () => {
  const { filters, setGender, setSort, toggleTag, clearTag } = useRoomFiltersStore();
  const filterTags = useFilterTags();

  return (
    <View style={styles.container}>
      <View style={styles.chipRow}>
        {GENDER_OPTIONS.map((option) => (
          <FocusableButton
            key={option.value}
            label={option.label}
            variant="chip"
            isSelected={filters.gender === option.value}
            onPress={() => setGender(option.value)}
          />
        ))}

        <View style={styles.divider} />

        {SORT_OPTIONS.map((option) => (
          <FocusableButton
            key={option.value}
            label={option.label}
            variant="chip"
            isSelected={filters.sort === option.value}
            onPress={() => setSort(option.value)}
          />
        ))}
      </View>

      {filterTags.length > 0 ? (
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
            onPress={clearTag}
          />
          {filterTags.map((tag) => (
            <FocusableButton
              key={tag}
              label={`#${tag}`}
              variant="chip"
              isSelected={filters.tag === tag}
              onPress={() => toggleTag(tag)}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
};
