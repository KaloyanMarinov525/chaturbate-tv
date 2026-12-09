import { MILLION, THOUSAND } from './format.constants';

const formatScaled = (value: number, divisor: number, suffix: string): string => {
  const scaledValue = value / divisor;
  // One decimal below 10 (1.2K), none above (12K).
  const fractionDigits = scaledValue < 10 ? 1 : 0;
  const rounded = scaledValue.toFixed(fractionDigits).replace(/\.0$/, '');

  return `${rounded}${suffix}`;
};

/** 999 -> "999", 1234 -> "1.2K", 12345 -> "12K", 1250000 -> "1.3M". */
export const formatCompactCount = (count: number): string => {
  const safeCount = Math.max(0, Math.round(count));

  if (safeCount < THOUSAND) {
    return String(safeCount);
  }

  if (safeCount < MILLION) {
    return formatScaled(safeCount, THOUSAND, 'K');
  }

  return formatScaled(safeCount, MILLION, 'M');
};

/** 1234567 -> "1,234,567" (no Intl dependency, so identical on every TV runtime). */
export const formatInteger = (value: number): string => {
  const sign = value < 0 ? '-' : '';
  const digits = String(Math.abs(Math.round(value)));

  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const formatViewerCount = (count: number): string => {
  return `${formatCompactCount(count)} ${count === 1 ? 'viewer' : 'viewers'}`;
};

/** 59 -> "<1m", 2700 -> "45m", 7500 -> "2h 05m". */
export const formatDuration = (totalSeconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const totalMinutes = Math.floor(safeSeconds / 60);

  if (totalMinutes < 1) {
    return '<1m';
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }

  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
};

/** Local wall-clock time as HH:MM (no Intl dependency). */
export const formatClockTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes}`;
};
