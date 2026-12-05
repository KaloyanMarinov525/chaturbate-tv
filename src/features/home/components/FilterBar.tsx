import { ScrollView, StyleSheet, View } from 'react-native';

import { FocusableButton } from '../../../ui/FocusableButton';
import { colors, spacing } from '../../../ui/theme';

import type { GenderFilter, RoomFilters, RoomSort } from '../../rooms/model/selectors';

const GENDER_OPTIONS: readonly { value: GenderFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'female', label: 'Women' },
  { value: 'male', label: 'Men' },
  { value: 'couple', label: 'Couples' },
  { value: 'trans', label: 'Trans' },
];

const SORT_OPTIONS: readonly { value: RoomSort; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'most-viewers', label: 'Most viewers' },
  { value: 'just-started', label: 'Just started' },
];

export interface FilterBarProps {
  filters: RoomFilters;
  popularTags: readonly string[];
  onGenderChange: (gender: GenderFilter) => void;
  onSortChange: (sort: RoomSort) => void;
  onTagToggle: (tag: string) => void;
  onTagClear: () => void;
}

export function FilterBar({
  filters,
  popularTags,
  onGenderChange,
  onSortChange,
  onTagToggle,
  onTagClear,
}: FilterBarProps) {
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
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  divider: {
    width: 2,
    height: 24,
    marginHorizontal: spacing.sm,
    backgroundColor: colors.border,
  },
  tagRow: {
    marginHorizontal: -spacing.sm,
  },
  tagRowContent: {
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
