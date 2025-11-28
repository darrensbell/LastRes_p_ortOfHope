import React, { useState, useEffect, useRef, useMemo } from 'react';

interface UseVirtualOptions {
  itemsCount: number;
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

export const useVirtual = ({ 
  itemsCount, 
  itemHeight, 
  containerHeight, 
  overscan = 3 
}: UseVirtualOptions) => {
  const [scrollTop, setScrollTop] = useState(0);

  const totalHeight = itemsCount * itemHeight;

  // Calculate visible range
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    itemsCount,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );

  const visibleItems = useMemo(() => {
    const items = [];
    for (let i = startIndex; i < endIndex; i++) {
      items.push({
        index: i,
        offsetTop: i * itemHeight
      });
    }
    return items;
  }, [startIndex, endIndex, itemHeight]);

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  return {
    totalHeight,
    visibleItems,
    onScroll
  };
};