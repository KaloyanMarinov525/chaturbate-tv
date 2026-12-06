import type { RoomGender } from '@/features/rooms/model/room.types';

/** Usernames the fixture stream resolver maps to non-playable states. */
export const FIXTURE_SPECIAL_USERNAMES = {
  offline: 'demo_offline',
  private: 'demo_private',
  blocked: 'demo_blocked',
} as const;

export const NAME_PARTS_FIRST = [
  'amber',
  'cobalt',
  'misty',
  'sunny',
  'velvet',
  'nova',
  'echo',
  'lunar',
];

export const NAME_PARTS_SECOND = ['fox', 'river', 'harbor', 'meadow', 'comet', 'willow'];

export const FIXTURE_TAGS = [
  'music',
  'chill',
  'talk',
  'gaming',
  'art',
  'cooking',
  'travel',
  'fitness',
];

export const FIXTURE_SUBJECTS = [
  'Chill evening playlist and chat',
  'Sketching landscapes live, say hi!',
  'Cooking pasta from scratch tonight',
  'Late night lo-fi session',
  'Travel stories and photo slideshow',
  'Morning stretch and coffee',
];

export const FIXTURE_GENDERS: readonly RoomGender[] = ['female', 'male', 'couple', 'trans'];

export const SIMULATED_LATENCY_MS = 600;
