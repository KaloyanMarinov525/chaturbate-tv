import { selectFavouriteUsernames } from '@/features/favourites/store/favouritesSelectors';
import { useAppSelector } from '@/store/hooks';

export function useFavouriteUsernames(): ReadonlySet<string> {
  return useAppSelector(selectFavouriteUsernames);
}
