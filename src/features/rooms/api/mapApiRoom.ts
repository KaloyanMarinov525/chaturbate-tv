import { normalizeUsername } from '@/features/rooms/model/room';
import { toDisplayText } from '@/shared/text';

import type { ApiRoom } from './onlineRoomsSchema';
import type { Room, RoomGender, RoomShow } from '@/features/rooms/model/room';

const GENDER_BY_API_CODE: Readonly<Record<string, RoomGender>> = {
  f: 'female',
  m: 'male',
  c: 'couple',
  t: 'trans',
  // Older feed versions used "s" for trans performers.
  s: 'trans',
};

const SHOW_BY_API_VALUE: Readonly<Record<string, RoomShow>> = {
  public: 'public',
  private: 'private',
  group: 'group',
  away: 'away',
};

export interface MapApiRoomOptions {
  /** Snapshot timestamp, used to cache-bust thumbnails so they refresh with the feed. */
  fetchedAt: number;
}

export function mapGender(apiGender: string | undefined): RoomGender | null {
  if (apiGender === undefined) {
    return null;
  }

  return GENDER_BY_API_CODE[apiGender.trim().toLowerCase()] ?? null;
}

export function mapShow(apiShow: string | undefined): RoomShow {
  if (apiShow === undefined) {
    return 'unknown';
  }

  return SHOW_BY_API_VALUE[apiShow.trim().toLowerCase()] ?? 'unknown';
}

export function normalizeTags(apiTags: readonly string[] | undefined): string[] {
  if (apiTags === undefined) {
    return [];
  }

  const uniqueTags = new Set<string>();

  for (const apiTag of apiTags) {
    const tag = apiTag.trim().replace(/^#/, '').toLowerCase();

    if (tag.length > 0) {
      uniqueTags.add(tag);
    }
  }

  return [...uniqueTags];
}

export function appendCacheBuster(url: string, version: number): string {
  if (url.length === 0) {
    return url;
  }

  const separator = url.includes('?') ? '&' : '?';

  return `${url}${separator}refresh=${version}`;
}

function toNonNegativeInteger(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value < 0) {
    return 0;
  }

  return Math.round(value);
}

export function mapApiRoom(apiRoom: ApiRoom, options: MapApiRoomOptions): Room {
  const username = normalizeUsername(apiRoom.username);
  const displayName = toDisplayText(apiRoom.display_name ?? '') || apiRoom.username.trim();
  const rawThumbnailUrl = apiRoom.image_url_360x270 ?? apiRoom.image_url ?? '';

  return {
    username,
    displayName,
    thumbnailUrl: appendCacheBuster(rawThumbnailUrl.trim(), options.fetchedAt),
    subject: toDisplayText(apiRoom.room_subject ?? ''),
    viewerCount: toNonNegativeInteger(apiRoom.num_users),
    followerCount: toNonNegativeInteger(apiRoom.num_followers),
    tags: normalizeTags(apiRoom.tags),
    gender: mapGender(apiRoom.gender),
    isHd: apiRoom.is_hd ?? false,
    isNew: apiRoom.is_new ?? false,
    secondsOnline: toNonNegativeInteger(apiRoom.seconds_online),
    currentShow: mapShow(apiRoom.current_show),
  };
}
