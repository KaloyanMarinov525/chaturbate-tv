import { createKeyPressFilter, toPlayerCommand } from '../remoteCommands';

describe('toPlayerCommand', () => {
  it.each(['left', 'longLeft', 'previous', 'rewind', 'longRewind', 'channelDown'])(
    'zaps to the previous room on %s',
    (eventType) => {
      expect(toPlayerCommand(eventType)).toEqual({ kind: 'zap', direction: 'previous' });
    },
  );

  it.each(['right', 'longRight', 'next', 'fastForward', 'longFastForward', 'channelUp'])(
    'zaps to the next room on %s',
    (eventType) => {
      expect(toPlayerCommand(eventType)).toEqual({ kind: 'zap', direction: 'next' });
    },
  );

  it.each(['up', 'longUp', 'down', 'longDown', 'info', 'menu', 'playPause'])(
    'reveals the overlay on %s',
    (eventType) => {
      expect(toPlayerCommand(eventType)).toEqual({ kind: 'reveal-overlay' });
    },
  );

  it('ignores OK (handled as a press by the focused surface) and focus events', () => {
    expect(toPlayerCommand('select')).toBeNull();
    expect(toPlayerCommand('longSelect')).toBeNull();
    expect(toPlayerCommand('focus')).toBeNull();
    expect(toPlayerCommand('blur')).toBeNull();
  });
});

describe('createKeyPressFilter', () => {
  it('acts on key-up when the platform only sends key-up (Android TV default)', () => {
    const shouldHandle = createKeyPressFilter();

    expect(shouldHandle({ eventType: 'right', eventKeyAction: 1 })).toBe(true);
    expect(shouldHandle({ eventType: 'right', eventKeyAction: 1 })).toBe(true);
  });

  it('acts on key-down and swallows the matching key-up when both are sent', () => {
    const shouldHandle = createKeyPressFilter();

    expect(shouldHandle({ eventType: 'right', eventKeyAction: 0 })).toBe(true);
    expect(shouldHandle({ eventType: 'right', eventKeyAction: 1 })).toBe(false);
    expect(shouldHandle({ eventType: 'right', eventKeyAction: 0 })).toBe(true);
    expect(shouldHandle({ eventType: 'right', eventKeyAction: '1' })).toBe(false);
  });

  it('lets every held-key repeat through but not the final release', () => {
    const shouldHandle = createKeyPressFilter();

    expect(shouldHandle({ eventType: 'longLeft', eventKeyAction: 0 })).toBe(true);
    expect(shouldHandle({ eventType: 'longLeft', eventKeyAction: 0 })).toBe(true);
    expect(shouldHandle({ eventType: 'longLeft', eventKeyAction: 1 })).toBe(false);
  });

  it('tracks keys independently and passes events without a key action', () => {
    const shouldHandle = createKeyPressFilter();

    expect(shouldHandle({ eventType: 'left', eventKeyAction: 0 })).toBe(true);
    expect(shouldHandle({ eventType: 'up', eventKeyAction: 1 })).toBe(true);
    expect(shouldHandle({ eventType: 'left', eventKeyAction: 1 })).toBe(false);
    expect(shouldHandle({ eventType: 'menu' })).toBe(true);
    expect(shouldHandle({ eventType: 'menu', eventKeyAction: -1 })).toBe(true);
  });
});
