import { completeApiRoom, createApiRoomPage, minimalApiRoom } from './apiRooms.fixtures';
import { FeedError } from './feedError';
import { buildFeedPageUrl, fetchOnlineRoomsSnapshot, parseFeedPage } from './onlineRoomsClient';
import { FEED_MAX_PAGES, FEED_PAGE_SIZE } from './onlineRoomsClient.constants';

import type { RequestJson } from './onlineRoomsClient.types';

const FIXED_NOW = () => 1_000;
const ORIGIN = 'https://site.test';

const readOffset = (url: string): number => {
  const offsetMatch = /[?&]offset=(\d+)/.exec(url);

  return Number(offsetMatch?.[1] ?? Number.NaN);
};

describe('buildFeedPageUrl', () => {
  it('builds the affiliate feed URL with encoded parameters', () => {
    expect(
      buildFeedPageUrl({ origin: ORIGIN, campaignCode: 'Ab C&1', offset: 500, limit: 500 }),
    ).toBe(
      'https://site.test/api/public/affiliates/onlinerooms/' +
        '?wm=Ab%20C%261&client_ip=request_ip&format=json&limit=500&offset=500',
    );
  });
});

describe('parseFeedPage', () => {
  it('maps valid rooms and counts invalid ones', () => {
    const page = parseFeedPage(
      { results: [completeApiRoom, { username: '' }, minimalApiRoom, 'garbage'], count: 99 },
      FIXED_NOW(),
    );

    expect(page.rooms.map((room) => room.username)).toEqual(['sample_room', 'minimal_room']);
    expect(page.itemCount).toBe(4);
    expect(page.droppedCount).toBe(2);
    expect(page.totalCount).toBe(99);
  });

  it.each([
    ['null', null],
    ['an HTML string', '<html>blocked</html>'],
    ['a missing results array', { count: 1 }],
    ['a non-numeric count', { results: [], count: 'many' }],
  ])('throws invalid-response for %s', (_, json) => {
    expect(() => parseFeedPage(json, FIXED_NOW())).toThrow(FeedError);

    try {
      parseFeedPage(json, FIXED_NOW());
    } catch (error) {
      expect((error as FeedError).kind).toBe('invalid-response');
    }
  });
});

describe('fetchOnlineRoomsSnapshot', () => {
  it('fails fast with config-missing when no campaign code is set', async () => {
    const requestJson = jest.fn<ReturnType<RequestJson>, Parameters<RequestJson>>();

    await expect(
      fetchOnlineRoomsSnapshot({ origin: ORIGIN, campaignCode: '  ', requestJson, now: FIXED_NOW }),
    ).rejects.toMatchObject({ kind: 'config-missing' });
    expect(requestJson).not.toHaveBeenCalled();
  });

  it('pages through the feed until a short page and combines the results', async () => {
    const totalCount = FEED_PAGE_SIZE + 120;
    const requestJson = jest.fn<ReturnType<RequestJson>, Parameters<RequestJson>>((url) => {
      const offset = readOffset(url);
      const pageSize = Math.min(FEED_PAGE_SIZE, totalCount - offset);

      return Promise.resolve(createApiRoomPage(pageSize, offset, totalCount));
    });

    const snapshot = await fetchOnlineRoomsSnapshot({
      origin: ORIGIN,
      campaignCode: 'abc',
      requestJson,
      now: FIXED_NOW,
    });

    expect(requestJson).toHaveBeenCalledTimes(2);
    expect(snapshot.rooms).toHaveLength(totalCount);
    expect(snapshot.totalCount).toBe(totalCount);
    expect(snapshot.isTruncated).toBe(false);
    expect(snapshot.fetchedAt).toBe(1_000);
  });

  it('stops when the offset reaches the reported total even if the page was full', async () => {
    const requestJson = jest.fn<ReturnType<RequestJson>, Parameters<RequestJson>>(() =>
      Promise.resolve(createApiRoomPage(FEED_PAGE_SIZE, 0, FEED_PAGE_SIZE)),
    );

    const snapshot = await fetchOnlineRoomsSnapshot({
      origin: ORIGIN,
      campaignCode: 'abc',
      requestJson,
      now: FIXED_NOW,
    });

    expect(requestJson).toHaveBeenCalledTimes(1);
    expect(snapshot.isTruncated).toBe(false);
  });

  it('de-duplicates rooms that shift between pages', async () => {
    const requestJson = jest.fn<ReturnType<RequestJson>, Parameters<RequestJson>>((url) => {
      const offset = readOffset(url);

      // Second page starts 10 rooms early, repeating the tail of page one.
      return Promise.resolve(
        offset === 0
          ? createApiRoomPage(FEED_PAGE_SIZE, 0, 600)
          : createApiRoomPage(100, FEED_PAGE_SIZE - 10, 600),
      );
    });

    const snapshot = await fetchOnlineRoomsSnapshot({
      origin: ORIGIN,
      campaignCode: 'abc',
      requestJson,
      now: FIXED_NOW,
    });

    expect(snapshot.rooms).toHaveLength(FEED_PAGE_SIZE + 90);
    expect(new Set(snapshot.rooms.map((room) => room.username)).size).toBe(snapshot.rooms.length);
  });

  it('marks the snapshot truncated when the page cap is hit', async () => {
    const hugeTotal = FEED_PAGE_SIZE * (FEED_MAX_PAGES + 5);
    const requestJson = jest.fn<ReturnType<RequestJson>, Parameters<RequestJson>>((url) =>
      Promise.resolve(createApiRoomPage(FEED_PAGE_SIZE, readOffset(url), hugeTotal)),
    );

    const snapshot = await fetchOnlineRoomsSnapshot({
      origin: ORIGIN,
      campaignCode: 'abc',
      requestJson,
      now: FIXED_NOW,
    });

    expect(requestJson).toHaveBeenCalledTimes(FEED_MAX_PAGES);
    expect(snapshot.isTruncated).toBe(true);
    expect(snapshot.totalCount).toBe(hugeTotal);
  });

  it('accumulates dropped item counts across pages', async () => {
    const requestJson = jest.fn<ReturnType<RequestJson>, Parameters<RequestJson>>(() =>
      Promise.resolve({ results: [minimalApiRoom, { nope: true }], count: 2 }),
    );

    const snapshot = await fetchOnlineRoomsSnapshot({
      origin: ORIGIN,
      campaignCode: 'abc',
      requestJson,
      now: FIXED_NOW,
    });

    expect(snapshot.rooms).toHaveLength(1);
    expect(snapshot.droppedCount).toBe(1);
  });

  it('propagates feed errors from the request layer', async () => {
    const requestJson = jest.fn<ReturnType<RequestJson>, Parameters<RequestJson>>(() =>
      Promise.reject(new FeedError('http', 'HTTP 503', 503)),
    );

    await expect(
      fetchOnlineRoomsSnapshot({
        origin: ORIGIN,
        campaignCode: 'abc',
        requestJson,
        now: FIXED_NOW,
      }),
    ).rejects.toMatchObject({ kind: 'http', httpStatus: 503 });
  });
});
