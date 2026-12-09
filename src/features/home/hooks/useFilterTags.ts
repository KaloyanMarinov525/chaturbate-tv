import { selectFilterTags } from '@/features/home/store/homeSelectors';
import { useAppSelector } from '@/store/hooks';

/** The filter bar's tag chips for the chosen gender, keeping the active tag. */
export const useFilterTags = (): readonly string[] => {
  return useAppSelector(selectFilterTags);
};
