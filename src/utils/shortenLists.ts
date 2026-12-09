import { isPlainObject } from '@reduxjs/toolkit';

import { formatInteger } from './format';

/**
 * A copy of `value`, at any depth, for reading only: lists longer than `maxLength` are cut, and end
 * with a note of how many items were left out.
 */
export const shortenLists = (value: unknown, maxLength: number): unknown => {
  if (Array.isArray(value)) {
    const items: unknown[] = value
      .slice(0, maxLength)
      .map((item: unknown) => shortenLists(item, maxLength));
    const hiddenCount = value.length - items.length;

    return hiddenCount > 0 ? [...items, `… ${formatInteger(hiddenCount)} more`] : items;
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, shortenLists(child, maxLength)]),
    );
  }

  return value;
};
