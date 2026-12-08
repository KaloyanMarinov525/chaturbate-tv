import { IS_TVOS } from '@/theme/platform.constants';
import { scaleSize, tvSafeArea } from '@/theme/theme';

/** ScreenScroll has no items of its own: its sections are the list's footer. */
export const NO_ITEMS: readonly never[] = [];

/** Space kept above a position that is scrolled to. */
export const TOP_MARGIN_WHEN_SCROLLING = scaleSize(24);

/**
 * Space (dp) kept between a focused card or chip and the top/bottom edge when D-pad focus
 * scrolls the screen. Android scrolls a newly focused view only until its box touches the edge,
 * plus the list's fading-edge length, and the box ignores the focus zoom: without this the zoomed
 * card is cut off. `start: 0` draws no fade at the top; the bottom edge gets a soft fade.
 */
export const FOCUS_EDGE_SPACE = { start: 0, end: scaleSize(32) };

/**
 * Keeps focus on a card while Up or Down is held. By default Android scrolls on even when the next
 * row is not rendered yet, and takes focus away from the card once it is off screen: the remote then
 * has nothing selected. With 'item' it only scrolls to a card that takes focus, so focus waits on
 * the last row until more are rendered. (Nothing snaps: no card sets `scrollSnapAlign`.)
 */
export const SNAP_TO_ALIGNMENT = IS_TVOS ? undefined : 'item';

export const SCROLL_SAMPLE_INTERVAL_MS = 100;

/** Sections this close to the top scroll all the way up, so what is above is not half cut. */
export const SNAP_TO_TOP_DISTANCE = scaleSize(180);

/** Scroll offsets count from the content container's origin, which includes its padding. */
export const CONTENT_PADDING_TOP = tvSafeArea.vertical;
