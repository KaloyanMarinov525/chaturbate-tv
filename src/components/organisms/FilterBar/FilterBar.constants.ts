import type { FilterOption } from './FilterBar.types';
import type { GenderFilter, RoomSort } from '../../../features/rooms/model/selectors';

export const GENDER_OPTIONS: readonly FilterOption<GenderFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'female', label: 'Women' },
  { value: 'male', label: 'Men' },
  { value: 'couple', label: 'Couples' },
  { value: 'trans', label: 'Trans' },
];

export const SORT_OPTIONS: readonly FilterOption<RoomSort>[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'most-viewers', label: 'Most viewers' },
  { value: 'just-started', label: 'Just started' },
];
