import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { differenceWith, equals } from 'ramda';

import { IItem, IPopOutedItem, IPositions, ISizes } from '../types';

interface IUsePopOutArgs {
  changeItemPosition: (id: string) => (newPosition: number | undefined) => void;
  items: IItem[];
  positions: IPositions;
  preservePositions: boolean;
  sizes: ISizes;
  updateSizes: Dispatch<SetStateAction<ISizes>>;
}

export function usePopOut({
  changeItemPosition,
  items,
  positions,
  preservePositions,
  sizes,
  updateSizes,
}: IUsePopOutArgs) {
  const timerRef = useRef<number | null>(null);
  const [displayedItems, setDisplayedItems] = useState<IItem[]>(items);
  const [popOutItems, setPopOutedItems] = useState<IPopOutedItem[]>([]);

  useEffect(() => {
    const newItems = differenceWith(
      (a, b) => a.id === b.id,
      items,
      popOutItems
    );

    const lostItems = differenceWith(
      (a, b) => a.id === b.id,
      popOutItems,
      items
    );

    if (lostItems.length > 0) {
      lostItems.forEach(({ id, windowRef }) => {
        onPopOut(id)();

        windowRef.current?.close();
      });
    }

    if (
      (newItems.length === displayedItems.length || preservePositions) &&
      !equals(newItems, displayedItems)
    ) {
      updateSizes((values) => {
        const newSizesOrdering: ISizes = {};

        newItems.forEach(({ id }) => {
          newSizesOrdering[id] = values[id];
        });

        return newSizesOrdering;
      });
    }

    setDisplayedItems(newItems);
  }, [items, popOutItems]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const onPopOut = useCallback(
    (id: string) => () => {
      timerRef.current = window.setTimeout(() => {
        setPopOutedItems((values) => {
          const itemToPopOut = displayedItems.find((item) => item.id === id);
          return itemToPopOut
            ? [
                ...values,
                {
                  ...itemToPopOut,
                  position: positions[id],
                  size: sizes[id],
                  windowRef: {
                    current: null,
                  },
                },
              ]
            : values;
        });
      }, 50);

      setDisplayedItems((values) => values.filter((item) => item.id !== id));
    },
    [displayedItems, sizes]
  );

  const onClosePopOut = useCallback(
    (id) => () => {
      const itemToReturn = popOutItems.find((item) => item.id === id);

      timerRef.current = window.setTimeout(() => {
        setDisplayedItems((values) => {
          if (values.find((item) => item.id === id)) {
            return values;
          }
          return itemToReturn ? [...values, { ...itemToReturn }] : values;
        });
      }, 50);

      setPopOutedItems((values) => values.filter((item) => item.id !== id));

      changeItemPosition(id)(preservePositions ? undefined : items.length - 1);
    },
    [items, preservePositions]
  );

  return {
    displayedItems,
    onClosePopOut,
    onPopOut,
    popOutItems,
  };
}
