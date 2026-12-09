import { normalizeUsername } from '@/features/rooms/model/room';
import { toDisplayText } from '@/utils/text';

import { GENDER_BY_API_CODE, SHOW_BY_API_VALUE } from './mapApiRoom.constants';

import type { MapApiRoomOptions } from './mapApiRoom.types';
import type { ApiRoom } from './onlineRoomsSchema.types';
import type { Room, RoomGender, RoomShow } from '@/features/rooms/model/room.types';

export const mapGender = (apiGender: string | undefined): RoomGender | null => {
  if (apiGender === undefined) {
    return null;
  }

  return GENDER_BY_API_CODE[apiGender.trim().toLowerCase()] ?? null;
};

export const mapShow = (apiShow: string | undefined): RoomShow => {
  if (apiShow === undefined) {
    return 'unknown';
  }

  return SHOW_BY_API_VALUE[apiShow.trim().toLowerCase()] ?? 'unknown';
};

export const normalizeTags = (apiTags: readonly string[] | undefined): string[] => {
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
};

export const appendCacheBuster = (url: string, version: number): string => {
  if (url.length === 0) {
    return url;
  }

  const separator = url.includes('?') ? '&' : '?';

  return `${url}${separator}refresh=${version}`;
};

const toNonNegativeInteger = (value: number | undefined): number => {
  if (value === undefined || !Number.isFinite(value) || value < 0) {
    return 0;
  }

  return Math.round(value);
};

export const mapApiRoom = (apiRoom: ApiRoom, options: MapApiRoomOptions): Room => {
  const username = normalizeUsername(apiRoom.username);
  const rawThumbnailUrl = apiRoom.image_url_360x270 ?? apiRoom.image_url ?? '';

  return {
    username,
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
};
