import type { GenderFilter, RoomFilters, RoomSort } from '../../../features/rooms/model/selectors';

export interface FilterOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface FilterBarProps {
  filters: RoomFilters;
  popularTags: readonly string[];
  onGenderChange: (gender: GenderFilter) => void;
  onSortChange: (sort: RoomSort) => void;
  onTagToggle: (tag: string) => void;
  onTagClear: () => void;
}
