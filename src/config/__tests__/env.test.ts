import { parseAppConfig } from '../env';

describe('parseAppConfig', () => {
  it('trims the campaign code and defaults to the live data source', () => {
    expect(parseAppConfig({ campaignCode: '  ABC123 ', dataSource: undefined })).toEqual({
      campaignCode: 'ABC123',
      dataSource: 'live',
    });
  });

  it('treats a blank campaign code as missing', () => {
    expect(parseAppConfig({ campaignCode: '   ', dataSource: 'live' }).campaignCode).toBeNull();
    expect(parseAppConfig({ campaignCode: undefined, dataSource: 'live' }).campaignCode).toBeNull();
  });

  it('only switches to fixtures for the exact value', () => {
    expect(parseAppConfig({ campaignCode: undefined, dataSource: 'fixtures' }).dataSource).toBe(
      'fixtures',
    );
    expect(parseAppConfig({ campaignCode: undefined, dataSource: 'FIXTURES!' }).dataSource).toBe(
      'live',
    );
  });
});
