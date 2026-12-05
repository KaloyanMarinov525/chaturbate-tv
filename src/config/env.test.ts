import { createAppEnv } from './env';

describe('createAppEnv', () => {
  // t3-env reports what failed through console.error before throwing.
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('trims the campaign code and defaults to the live data source', () => {
    const appEnv = createAppEnv({
      EXPO_PUBLIC_CHATURBATE_CAMPAIGN: '  ABC123 ',
      EXPO_PUBLIC_DATA_SOURCE: undefined,
    });

    expect(appEnv.EXPO_PUBLIC_CHATURBATE_CAMPAIGN).toBe('ABC123');
    expect(appEnv.EXPO_PUBLIC_DATA_SOURCE).toBe('live');
  });

  it('treats an empty or blank campaign code as not set', () => {
    for (const campaignCode of [undefined, '', '   ']) {
      const appEnv = createAppEnv({
        EXPO_PUBLIC_CHATURBATE_CAMPAIGN: campaignCode,
        EXPO_PUBLIC_DATA_SOURCE: 'live',
      });

      expect(appEnv.EXPO_PUBLIC_CHATURBATE_CAMPAIGN).toBeUndefined();
    }
  });

  it('treats an empty data source as the live default', () => {
    expect(
      createAppEnv({ EXPO_PUBLIC_CHATURBATE_CAMPAIGN: undefined, EXPO_PUBLIC_DATA_SOURCE: '' })
        .EXPO_PUBLIC_DATA_SOURCE,
    ).toBe('live');
  });

  it('switches to fixtures', () => {
    expect(
      createAppEnv({
        EXPO_PUBLIC_CHATURBATE_CAMPAIGN: undefined,
        EXPO_PUBLIC_DATA_SOURCE: 'fixtures',
      }).EXPO_PUBLIC_DATA_SOURCE,
    ).toBe('fixtures');
  });

  it('rejects an unknown data source instead of guessing', () => {
    expect(() =>
      createAppEnv({
        EXPO_PUBLIC_CHATURBATE_CAMPAIGN: undefined,
        EXPO_PUBLIC_DATA_SOURCE: 'FIXTURES!',
      }),
    ).toThrow('Invalid environment variables');
  });
});
