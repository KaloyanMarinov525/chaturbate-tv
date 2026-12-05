import { tvSafeArea } from '../../../theme/theme';

export const ROW_TOP_MARGIN_WHEN_SCROLLING = 24;

export const SCROLL_SAMPLE_INTERVAL_MS = 100;

/** Sections this close to the top scroll all the way up, so the screen header is not half cut. */
export const SNAP_TO_TOP_DISTANCE = 180;

/** Cell offsets are measured from the content container's origin, which includes its padding. */
export const CONTENT_PADDING_TOP = tvSafeArea.vertical;
