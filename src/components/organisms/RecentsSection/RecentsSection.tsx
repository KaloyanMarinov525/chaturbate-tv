import { SavedRoomsSection } from '@/components/organisms/SavedRoomsSection';
import { useRecentRooms } from '@/features/recents/hooks/useRecentRooms';

import type { SavedRoomsFocusProps } from '@/components/organisms/SavedRoomsSection';

export const RecentsSection = (focusProps: SavedRoomsFocusProps) => {
  const recentRooms = useRecentRooms();

  return (
    <SavedRoomsSection
      {...focusProps}
      listId="recents"
      title="Recently watched"
      savedRooms={recentRooms}
    />
  );
};
