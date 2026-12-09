import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { getRoomCardHeight, roomCardLayout, tvSafeArea } from '@/theme/theme';

import type { CardGridLayout } from './useCardGridLayout.types';

export const computeCardGridLayout = (windowWidth: number): CardGridLayout => {
  const gap = roomCardLayout.gap;
  const contentWidth = windowWidth - tvSafeArea.horizontal * 2;
  const columnCount = Math.max(
    2,
    Math.floor((contentWidth + gap) / (roomCardLayout.minimumWidth + gap)),
  );
  const cardWidth = Math.floor((contentWidth - gap * (columnCount - 1)) / columnCount);
  const cardHeight = getRoomCardHeight(cardWidth);

  return { columnCount, cardWidth, cardHeight, gap, rowHeight: cardHeight + gap, contentWidth };
};

export const useCardGridLayout = (): CardGridLayout => {
  const { width } = useWindowDimensions();

  return useMemo(() => computeCardGridLayout(width), [width]);
};
