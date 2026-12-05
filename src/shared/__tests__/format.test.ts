import {
  formatClockTime,
  formatCompactCount,
  formatDuration,
  formatInteger,
  formatViewerCount,
} from '../format';

describe('formatCompactCount', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1000, '1K'],
    [1234, '1.2K'],
    [12_345, '12K'],
    [999_499, '999K'],
    [1_250_000, '1.3M'],
    [-5, '0'],
  ])('formats %p as %p', (count, expected) => {
    expect(formatCompactCount(count)).toBe(expected);
  });
});

describe('formatInteger', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1000, '1,000'],
    [1_234_567, '1,234,567'],
    [-4200, '-4,200'],
  ])('formats %p as %p', (value, expected) => {
    expect(formatInteger(value)).toBe(expected);
  });
});

describe('formatViewerCount', () => {
  it('pluralises', () => {
    expect(formatViewerCount(1)).toBe('1 viewer');
    expect(formatViewerCount(2500)).toBe('2.5K viewers');
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '<1m'],
    [59, '<1m'],
    [2700, '45m'],
    [3600, '1h 00m'],
    [7500, '2h 05m'],
  ])('formats %p seconds as %p', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });
});

describe('formatClockTime', () => {
  it('pads hours and minutes', () => {
    const timestamp = new Date(2026, 0, 1, 7, 5).getTime();

    expect(formatClockTime(timestamp)).toBe('07:05');
  });
});
