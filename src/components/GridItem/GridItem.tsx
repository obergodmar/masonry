import React, { memo, useRef, useEffect, PropsWithChildren } from 'react';
import { ISize } from '../../types';
import { ItemOuter, ItemInner } from './GridItem.styled';

interface IGridItemProps {
  updateSizes: (size?: ISize) => void;
  left: number;
  top: number;
  gap?: number;
}

export const GridItem = memo(
  ({
    children,
    updateSizes,
    left,
    top,
    gap = 5,
  }: PropsWithChildren<IGridItemProps>) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (!ref.current) {
        return;
      }

      const { width, height } = ref.current.getBoundingClientRect();

      updateSizes({ width, height });

      return () => {
        updateSizes();
      };
    }, []);

    return (
      <ItemOuter ref={ref} gap={gap} left={left} top={top}>
        <ItemInner>{children}</ItemInner>
      </ItemOuter>
    );
  }
);

GridItem.displayName = 'GridItem';
