import React, { memo } from 'react';

import { useMasonry, usePopOut } from '../../hooks';
import { IItem } from '../../types';
import { PopOutContext } from '../../utils';
import { GridItem } from '../GridItem';
import { PopOutItem } from '../PopOutItem';
import { GlobalStyle, GridWrapper } from './Grid.styled';

interface IGridProps {
  baseWidth: number;
  changeItemPosition: (id: string) => (newPosition: number | undefined) => void;
  gap?: number;
  items: IItem[];
  preservePositions?: boolean;
}

export const Grid = memo(
  ({
    baseWidth,
    changeItemPosition,
    gap = 5,
    items,
    preservePositions = false,
  }: IGridProps) => {
    const {
      masonryRef,
      positions,
      sizes,
      updateItemSizes,
      updateSizes,
    } = useMasonry({
      baseWidth,
      gap,
    });

    const { displayedItems, onClosePopOut, onPopOut, popOutItems } = usePopOut({
      changeItemPosition,
      items,
      positions,
      preservePositions,
      sizes,
      updateSizes,
    });

    return (
      <GridWrapper ref={masonryRef}>
        <GlobalStyle />
        {displayedItems.map(({ element, id }) => (
          <PopOutContext.Provider
            key={id}
            value={{ isPopOut: false, onPopOut }}>
            <GridItem
              dataIndex={items.findIndex(({ id: itemId }) => itemId === id)}
              updateSizes={updateItemSizes(id)}
              updatePosition={changeItemPosition(id)}
              left={positions[id]?.left}
              top={positions[id]?.top}
              baseWidth={baseWidth}>
              {element}
            </GridItem>
          </PopOutContext.Provider>
        ))}

        {popOutItems.map(({ element, id, position, size, windowRef }) => (
          <PopOutContext.Provider key={id} value={{ isPopOut: true, onPopOut }}>
            <PopOutItem
              ref={windowRef}
              title={id}
              size={size}
              position={position}
              onClose={onClosePopOut(id)}>
              {element}
            </PopOutItem>
          </PopOutContext.Provider>
        ))}
      </GridWrapper>
    );
  }
);

Grid.displayName = 'MasonryGrid';
