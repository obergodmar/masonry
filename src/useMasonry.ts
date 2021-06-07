import { useEffect, useState, useRef, useCallback } from 'react';
import { removeProperty } from './utils';
import { ISizes, IPositions, Dimensions, ISize } from './types';

interface IUseMasonryArgs {
  baseWidth: number;
  initialSizes: ISizes | {};
  initialPositions: IPositions | {};
}

export function useMasonry({
  baseWidth,
  initialSizes,
  initialPositions,
}: IUseMasonryArgs) {
  const masonryRef = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState<ISizes>(initialSizes);
  const [positions, setPositions] = useState<IPositions>(initialPositions);

  const [dimensions, setDimensions] = useState<Dimensions>([[]]);

  const updateSizes = useCallback(
    (itemId: string) => (sizes: ISize) => {
      if (!sizes) {
        setSizes(removeProperty(itemId));
        setPositions(removeProperty(itemId));

        return;
      }

      setSizes(values => ({
        ...values,
        [itemId]: { ...sizes },
      }));
    },
    []
  );

  useEffect(() => {
    const updateDimensions = () => {
      if (!masonryRef.current) {
        return;
      }

      const items = Object.keys(sizes);
      const itemsCount = items.length;

      const { width } = masonryRef.current.getBoundingClientRect();
      const columnsCount = Math.max(Math.floor(width / baseWidth), 1);
      const rowsCount = Math.ceil(itemsCount / columnsCount);

      let itemsPerRow = itemsCount;
      let count = 0;
      setDimensions(
        [...Array(rowsCount).keys()].map(() => {
          const columns =
            itemsPerRow - columnsCount > 0 ? columnsCount : itemsPerRow;
          const newRow = [...Array(columns).keys()].map(() => {
            const id = items[count];
            count += 1;

            return id;
          });
          itemsPerRow -= columnsCount;

          return newRow;
        })
      );
    };

    updateDimensions();

    window.addEventListener('resize', updateDimensions);

    return () => window.removeEventListener('resize', updateDimensions);
  }, [baseWidth, sizes]);

  useEffect(() => {
    dimensions.forEach((row, rowIdx, rowsArray) => {
      const isFirstRow = rowIdx === 0;

      row.forEach((itemId, columnIdx) => {
        const isFirstItem = columnIdx === 0;

        const previousItem = rowsArray[rowIdx][columnIdx - 1];
        const previousRow = rowsArray[rowIdx - 1];
        const previousRowItem = previousRow ? previousRow[columnIdx] : '';

        const calculatedPositions = {
          top: isFirstRow ? 0 : sizes[previousRowItem]?.height,
          left: isFirstItem ? 0 : sizes[previousItem]?.width,
        };

        setPositions(values => {
          const previousLeftPosition = values[previousItem]?.left;
          const previousTopPosition = values[previousRowItem]?.top;

          const updatedPositions = {
            top: previousTopPosition
              ? previousTopPosition + calculatedPositions.top
              : calculatedPositions.top,
            left: previousLeftPosition
              ? previousLeftPosition + calculatedPositions.left
              : calculatedPositions.left,
          };
          return {
            ...values,
            [itemId]: updatedPositions,
          };
        });
      });
    });
  }, [dimensions, sizes]);

  return {
    masonryRef,
    sizes,
    updateSizes,
    positions,
  };
}
