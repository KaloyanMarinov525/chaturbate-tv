import * as zod from 'zod';

// Optional fields fall back to `undefined` when malformed, so one odd field never drops a room.
const optionalString = zod.string().optional().catch(undefined);
const optionalNumber = zod.number().optional().catch(undefined);
const optionalBoolean = zod.boolean().optional().catch(undefined);
const optionalStringArray = zod.array(zod.string()).optional().catch(undefined);

/**
 * One room from the affiliate online-rooms feed. Only the fields the app needs are declared;
 * unknown keys are stripped. `username` and `num_users` are required, everything else is optional.
 */
export const apiRoomSchema = zod.object({
  username: zod.string().trim().min(1),
  num_users: zod.number().nonnegative(),
  display_name: optionalString,
  image_url: optionalString,
  image_url_360x270: optionalString,
  room_subject: optionalString,
  tags: optionalStringArray,
  gender: optionalString,
  is_hd: optionalBoolean,
  is_new: optionalBoolean,
  seconds_online: optionalNumber,
  num_followers: optionalNumber,
  current_show: optionalString,
});

export type ApiRoom = zod.infer<typeof apiRoomSchema>;

/** Page envelope. Items are validated one by one afterwards so bad rooms can be skipped. */
export const apiFeedPageSchema = zod.object({
  results: zod.array(zod.unknown()),
  count: zod.number().int().nonnegative(),
});

export type ApiFeedPage = zod.infer<typeof apiFeedPageSchema>;
