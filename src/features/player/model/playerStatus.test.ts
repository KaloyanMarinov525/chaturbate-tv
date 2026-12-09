import { derivePlayerStatus } from './playerStatus';

import type { PlayerStatusInput } from './playerStatus.types';

const PLAYABLE = { kind: 'playable', hlsUrl: 'https://cdn.test/a.m3u8', resolvedAt: 1 } as const;

const createInput = (overrides: Partial<PlayerStatusInput> = {}): PlayerStatusInput => {
  return {
    resolution: PLAYABLE,
    hasFirstFrame: true,
    isBuffering: false,
    playbackFailure: null,
    roomName: 'Demo Room',
    ...overrides,
  };
};

describe('derivePlayerStatus', () => {
  it('shows nothing while the stream plays', () => {
    expect(derivePlayerStatus(createInput())).toBeNull();
  });

  it('names the room while the lookup runs', () => {
    expect(derivePlayerStatus(createInput({ resolution: null }))).toEqual({
      kind: 'connecting',
      label: 'Connecting to Demo Room…',
    });
  });

  it('shows a starting state until the first frame, then a spinner while rebuffering', () => {
    expect(derivePlayerStatus(createInput({ hasFirstFrame: false, isBuffering: true }))).toEqual({
      kind: 'connecting',
      label: 'Starting stream…',
    });
    expect(derivePlayerStatus(createInput({ isBuffering: true }))).toEqual({ kind: 'buffering' });
  });

  it('describes lookup problems before playback ever starts', () => {
    const status = derivePlayerStatus(
      createInput({
        resolution: { kind: 'unavailable', reason: 'offline', message: null },
        hasFirstFrame: false,
      }),
    );

    expect(status).toMatchObject({ kind: 'problem', problem: { title: 'Room is offline' } });
  });

  it('describes playback failures over buffering', () => {
    const status = derivePlayerStatus(
      createInput({
        isBuffering: true,
        playbackFailure: { kind: 'network', httpStatus: null, detail: 'x' },
      }),
    );

    expect(status).toMatchObject({ kind: 'problem', problem: { title: 'Stream connection lost' } });
  });
});
