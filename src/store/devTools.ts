import createEnhancer from 'redux-devtools-expo-dev-plugin';

import { shortenLists } from '@/utils/shortenLists';

import { DEV_TOOLS_MAX_LIST_LENGTH, DEV_TOOLS_STORE_NAME } from './devTools.constants';

import type { StoreEnhancer } from '@reduxjs/toolkit';

/** Only for what DevTools shows; the store keeps the full lists. */
const shortenForDisplay = <Value>(value: Value): Value =>
  shortenLists(value, DEV_TOOLS_MAX_LIST_LENGTH) as Value;

/**
 * Connects a store to Redux DevTools, which Shift+M in the Metro terminal opens. While it is open,
 * every action sends the whole state to the browser, so long lists are cut. Release builds get an
 * enhancer that does nothing.
 */
export const createDevToolsEnhancer = (): StoreEnhancer => {
  return createEnhancer({
    name: DEV_TOOLS_STORE_NAME,
    stateSanitizer: shortenForDisplay,
    actionSanitizer: shortenForDisplay,
  });
};
