import { SavedRoomsSection } from '@/components/organisms/SavedRoomsSection';
import { useFavouriteRooms } from '@/features/favourites/hooks/useFavouriteRooms';

import type { SavedRoomsFocusProps } from '@/components/organisms/SavedRoomsSection';

export const FavouritesSection = (focusProps: SavedRoomsFocusProps) => {
  const favouriteRooms = useFavouriteRooms();

  return (
    <SavedRoomsSection
      {...focusProps}
      listId="favourites"
      title="Favourites"
      savedRooms={favouriteRooms}
    />
  );
};
