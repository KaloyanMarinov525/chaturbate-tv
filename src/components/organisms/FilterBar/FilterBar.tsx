import { ScrollView, View } from 'react-native';

import { FocusableButton } from '@/components/atoms/FocusableButton';
import { useFilterTags } from '@/features/home/hooks/useFilterTags';
import {
  genderChanged,
  selectRoomFilters,
  sortChanged,
  tagCleared,
  tagToggled,
} from '@/features/home/store/roomFiltersSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { GENDER_OPTIONS, SORT_OPTIONS } from './FilterBar.constants';
import { styles } from './FilterBar.styles';

/** Home's gender, sort and tag filters, read from and dispatched to the filters slice. */
export const FilterBar = () => {
  const filters = useAppSelector(selectRoomFilters);
  const dispatch = useAppDispatch();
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
            onPress={() => dispatch(genderChanged(option.value))}
          />
        ))}

        <View style={styles.divider} />

        {SORT_OPTIONS.map((option) => (
          <FocusableButton
            key={option.value}
            label={option.label}
            variant="chip"
            isSelected={filters.sort === option.value}
            onPress={() => dispatch(sortChanged(option.value))}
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
            onPress={() => dispatch(tagCleared())}
          />
          {filterTags.map((tag) => (
            <FocusableButton
              key={tag}
              label={`#${tag}`}
              variant="chip"
              isSelected={filters.tag === tag}
              onPress={() => dispatch(tagToggled(tag))}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
};
