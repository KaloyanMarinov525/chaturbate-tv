import type { RoomGender, RoomShow } from '@/features/rooms/model/room.types';

export const GENDER_BY_API_CODE: Readonly<Record<string, RoomGender>> = {
  f: 'female',
  m: 'male',
  c: 'couple',
  t: 'trans',
  // Older feed versions used "s" for trans performers.
  s: 'trans',
};

export const SHOW_BY_API_VALUE: Readonly<Record<string, RoomShow>> = {
  public: 'public',
  private: 'private',
  group: 'group',
  away: 'away',
};
