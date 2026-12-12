import { createAppEnv } from './env';

const MOCK_ORIGIN = 'http://localhost:8090';

describe('createAppEnv', () => {
  // t3-env reports what failed through console.error before throwing.
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('trims the campaign code and the site origin', () => {
    const appEnv = createAppEnv({
      EXPO_PUBLIC_CHATURBATE_CAMPAIGN: '  ABC123 ',
      EXPO_PUBLIC_SITE_ORIGIN: ` ${MOCK_ORIGIN} `,
    });

    expect(appEnv.EXPO_PUBLIC_CHATURBATE_CAMPAIGN).toBe('ABC123');
    expect(appEnv.EXPO_PUBLIC_SITE_ORIGIN).toBe(MOCK_ORIGIN);
  });

  it('treats an empty or blank campaign code as not set', () => {
    for (const campaignCode of [undefined, '', '   ']) {
      const appEnv = createAppEnv({
        EXPO_PUBLIC_CHATURBATE_CAMPAIGN: campaignCode,
        EXPO_PUBLIC_SITE_ORIGIN: MOCK_ORIGIN,
      });

      expect(appEnv.EXPO_PUBLIC_CHATURBATE_CAMPAIGN).toBeUndefined();
    }
  });

  it('accepts an HTTPS origin', () => {
    expect(
      createAppEnv({
        EXPO_PUBLIC_CHATURBATE_CAMPAIGN: undefined,
        EXPO_PUBLIC_SITE_ORIGIN: 'https://site.example',
      }).EXPO_PUBLIC_SITE_ORIGIN,
    ).toBe('https://site.example');
  });

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['with a path', `${MOCK_ORIGIN}/api`],
    ['with a trailing slash', `${MOCK_ORIGIN}/`],
    ['without a scheme', 'localhost:8090'],
  ])('rejects a site origin that is %s instead of guessing', (_, siteOrigin) => {
    expect(() =>
      createAppEnv({
        EXPO_PUBLIC_CHATURBATE_CAMPAIGN: undefined,
        EXPO_PUBLIC_SITE_ORIGIN: siteOrigin,
      }),
    ).toThrow('Invalid environment variables');
  });
});
