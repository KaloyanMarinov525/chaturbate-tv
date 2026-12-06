import { createSelector } from '@reduxjs/toolkit';

import { selectCurrentIndex, selectQueueLength } from './playbackSessionSlice';

/** Where the open room sits in the queue (e.g. 3 of 7,215), or null without a queue. */
export const selectQueuePosition = createSelector(
  [selectCurrentIndex, selectQueueLength],
  (currentIndex, total) => (currentIndex >= 0 && total > 0 ? { index: currentIndex, total } : null),
);
