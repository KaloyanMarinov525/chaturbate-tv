#!/usr/bin/env node
/**
 * A stand-in for the site, on this computer: the room feed and the stream lookup, answered in the
 * site's own formats with made-up rooms and public HLS test streams. With
 * EXPO_PUBLIC_SITE_ORIGIN=http://localhost:8090 the app runs its real feed client and stream
 * resolver against it and never contacts the real site.
 *
 *   npm run mock-site                   # 48 demo rooms plus the special ones below
 *   npm run mock-site -- --rooms 5000   # thousands of rooms: feed paging, holding Up/Down
 *
 * demo_offline and demo_private answer as offline and private, demo_blocked with a challenge page
 * (HTTP 403). Thumbnails come from picsum.photos.
 *
 * It only listens on this computer. Android devices and emulators reach it through `adb reverse`,
 * which this script keeps set up for every connected one; the tvOS simulator shares localhost.
 *
 * Keep the answers in step with what the app parses: src/features/rooms/api/onlineRoomsClient.ts
 * (feed) and src/services/streamResolver.ts (stream lookup).
 */
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import path from 'node:path';

import { executableSuffix, findAndroidHome } from './toolchain.mjs';

const PORT = 8090;
const HOST = '127.0.0.1';
const RESPONSE_DELAY_MS = 500;
const ADB_CHECK_INTERVAL_MS = 5_000;
const ADB_TIMEOUT_MS = 10_000;
const DEFAULT_ROOM_COUNT = 48;

const FEED_PATH = '/api/public/affiliates/onlinerooms/';
const EDGE_HLS_PATH = '/get_edge_hls_url_ajax/';

const BLOCKED_ROOM = 'demo_blocked';
/** Placed near the top of the list so they are easy to reach with the D-pad. */
const SPECIAL_ROOMS = ['demo_offline', 'demo_private', BLOCKED_ROOM];
const STATUS_BY_SPECIAL_ROOM = { demo_offline: 'offline', demo_private: 'private' };
/** What a Cloudflare challenge looks like to the stream resolver. */
const CHALLENGE_PAGE = '<!DOCTYPE html><html><head><title>Just a moment...</title></head></html>';

/** Long-lived public test streams with 16:9 ladders, like real rooms. */
const TEST_STREAMS = [
  'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
];

// Deliberately neutral content.
const NAME_PARTS_FIRST = ['amber', 'cobalt', 'misty', 'sunny', 'velvet', 'nova', 'echo', 'lunar'];
const NAME_PARTS_SECOND = ['fox', 'river', 'harbor', 'meadow', 'comet', 'willow'];
const TAGS = ['music', 'chill', 'talk', 'gaming', 'art', 'cooking', 'travel', 'fitness'];
const GENDER_CODES = ['f', 'm', 'c', 't'];
const SUBJECTS = [
  'Chill evening playlist and chat',
  'Sketching landscapes live, say hi!',
  'Cooking pasta from scratch tonight',
  'Late night lo-fi session',
  'Travel stories and photo slideshow',
  'Morning stretch and coffee',
];

/** Progress output on stdout (lint allows console only for warnings and errors). */
const log = (message) => {
  process.stdout.write(`${message}\n`);
};

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const sleep = (milliseconds) => {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
};

const readRoomCount = () => {
  const flagIndex = process.argv.indexOf('--rooms');

  if (flagIndex === -1) {
    return DEFAULT_ROOM_COUNT;
  }

  const roomCount = Number(process.argv[flagIndex + 1]);

  if (!Number.isInteger(roomCount) || roomCount < 1) {
    fail('--rooms needs a whole number above 0, e.g. --rooms 5000.');
  }

  return roomCount;
};

/** demo_amber_fox, demo_amber_river, …; past the last pair the names repeat with _2, _3, … */
const createUsernames = (roomCount) => {
  const pairCount = NAME_PARTS_FIRST.length * NAME_PARTS_SECOND.length;
  const usernames = Array.from({ length: roomCount }, (_, index) => {
    const firstIndex = Math.floor(index / NAME_PARTS_SECOND.length) % NAME_PARTS_FIRST.length;
    const firstPart = NAME_PARTS_FIRST[firstIndex];
    const secondPart = NAME_PARTS_SECOND[index % NAME_PARTS_SECOND.length];
    const round = Math.floor(index / pairCount);

    return `demo_${firstPart}_${secondPart}${round > 0 ? `_${round + 1}` : ''}`;
  });

  usernames.splice(2, 0, ...SPECIAL_ROOMS);

  return usernames;
};

/** One feed item, shaped like the affiliate online-rooms API. */
const createApiRoom = (username, index, refreshDrift) => {
  return {
    username,
    num_users: Math.max(1, 4200 - index * 97 + refreshDrift * 13),
    num_followers: Math.max(0, 10_000 - index * 150),
    image_url_360x270: `https://picsum.photos/seed/${username}/360/270`,
    room_subject: SUBJECTS[index % SUBJECTS.length],
    tags: [TAGS[index % TAGS.length], TAGS[(index * 3 + 1) % TAGS.length]],
    gender: GENDER_CODES[index % GENDER_CODES.length],
    is_hd: index % 3 !== 0,
    is_new: index % 9 === 0,
    seconds_online: 300 + ((index * 977) % 20_000),
    current_show: 'public',
  };
};

const hashUsername = (username) => {
  let hash = 0;

  for (const character of username) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }

  return hash;
};

const sendJson = (response, status, body) => {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
};

const readBody = async (request) => {
  let body = '';

  for await (const chunk of request) {
    body += chunk;
  }

  return body;
};

const usernames = createUsernames(readRoomCount());
const knownUsernames = new Set(usernames);

/** GET: one page (`limit`, `offset`) of `{ count, results }`. */
const answerFeed = (url, response) => {
  const offset = Number(url.searchParams.get('offset') ?? 0);
  const limit = Number(url.searchParams.get('limit') ?? 100);
  // Viewer counts drift a little every minute, so refreshes visibly change the list.
  const refreshDrift = Math.floor(Date.now() / 60_000) % 7;
  const results = usernames
    .slice(offset, offset + limit)
    .map((username, pageIndex) => createApiRoom(username, offset + pageIndex, refreshDrift));

  sendJson(response, 200, { count: usernames.length, results });
};

/** POST room_slug: `{ success, url, room_status, hidden_message }`, or a challenge page. */
const answerEdgeHls = async (request, response) => {
  const slug = new URLSearchParams(await readBody(request)).get('room_slug') ?? '';

  if (slug === BLOCKED_ROOM) {
    response.writeHead(403, { 'Content-Type': 'text/html' });
    response.end(CHALLENGE_PAGE);

    return;
  }

  // Like the site, a room it does not know is offline.
  const status = STATUS_BY_SPECIAL_ROOM[slug] ?? (knownUsernames.has(slug) ? 'public' : 'offline');

  sendJson(
    response,
    200,
    status === 'public'
      ? {
          success: true,
          url: TEST_STREAMS[hashUsername(slug) % TEST_STREAMS.length],
          room_status: 'public',
          hidden_message: '',
        }
      : { success: false, url: '', room_status: status, hidden_message: '' },
  );
};

const handleRequest = async (request, response) => {
  const url = new URL(request.url ?? '/', `http://${HOST}`);

  // Long enough for the app's loading states to show.
  await sleep(RESPONSE_DELAY_MS);

  if (request.method === 'GET' && url.pathname === FEED_PATH) {
    answerFeed(url, response);
  } else if (request.method === 'POST' && url.pathname === EDGE_HLS_PATH) {
    await answerEdgeHls(request, response);
  } else {
    sendJson(response, 404, { detail: 'Not found' });
  }

  // The path only: the feed's query holds the campaign code.
  log(`${response.statusCode} ${request.method} ${url.pathname}`);
};

const androidHome = findAndroidHome();
const adb = androidHome && path.join(androidHome, 'platform-tools', `adb${executableSuffix}`);
const reverseRule = `tcp:${PORT} tcp:${PORT}`;

/** Runs adb and returns its stdout, or null when it fails. */
const runAdb = (args) => {
  return new Promise((resolve) => {
    execFile(adb, args, { timeout: ADB_TIMEOUT_MS }, (error, stdout) => {
      resolve(error ? null : stdout);
    });
  });
};

/**
 * Points localhost:PORT on every connected Android device at this computer, as Expo does for
 * Metro. A rule already in place is left alone: replacing it would cut requests in flight.
 */
const reverseAndroidPorts = async () => {
  const deviceList = (await runAdb(['devices'])) ?? '';
  const serials = deviceList
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim().split(/\s+/))
    .filter(([, state]) => state === 'device')
    .map(([serial]) => serial);

  for (const serial of serials) {
    const rules = await runAdb(['-s', serial, 'reverse', '--list']);

    if (rules === null || rules.includes(reverseRule)) {
      continue;
    }

    if ((await runAdb(['-s', serial, 'reverse', ...reverseRule.split(' ')])) !== null) {
      log(`${serial} reaches the mock site at localhost:${PORT} (adb reverse).`);
    }
  }
};

/** Devices come and go (emulator restarts, the TV reconnecting), so this keeps checking. */
const keepAndroidPortsReversed = async () => {
  await reverseAndroidPorts();
  setTimeout(keepAndroidPortsReversed, ADB_CHECK_INTERVAL_MS);
};

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error(error);

    if (!response.headersSent) {
      sendJson(response, 500, { detail: 'Mock site error' });
    }
  });
});

server.on('error', (error) => {
  fail(
    error.code === 'EADDRINUSE'
      ? `Port ${PORT} is in use: is the mock site already running?`
      : error.message,
  );
});

server.listen(PORT, HOST, () => {
  log(`Mock site with ${usernames.length} rooms on http://localhost:${PORT} (Ctrl+C stops it).`);
  log(`The app uses it with EXPO_PUBLIC_SITE_ORIGIN=http://localhost:${PORT} in .env.`);

  if (adb) {
    keepAndroidPortsReversed();
  } else {
    log('Android SDK not found (set ANDROID_HOME): only the tvOS simulator can reach it.');
  }
});
