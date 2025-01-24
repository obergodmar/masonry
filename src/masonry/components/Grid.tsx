import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import './GridWrapper.css';
import { GridItem } from 'components/GridItem';
import { PopOutTriggerProvider, PopOutValueProvider } from 'hooks/usePopOut';
import {
  ResizeTargetCallback,
  useResizeObserver,
} from 'hooks/useResizeObserver';
import * as Masonry from 'types';
import {
  calculateItemsPositions,
  checkEqualityBy,
  createDimensions,
  getContainerHeight,
} from 'utils';

export type GridProps<
  ItemProps,
  ExternalItem = Masonry.ExternalItem<ItemProps>,
> = {
  baseWidth: number;
  gap?: number;
  items: ExternalItem[];
  onChange: (
    callback: (currentValues: ExternalItem[]) => ExternalItem[],
  ) => void;
  withAnimations?: boolean;
  animationDuration?: number;
  shouldPreservePositions?: boolean;
  PopOutProvider?: (
    props: Masonry.PopOutProviderProps<ItemProps>,
  ) => JSX.Element;
} & (
  | {
      isDraggable?: boolean;
      isSwappable?: boolean;
    }
  | {
      isDraggable: undefined;
      isSwappable?: undefined;
    }
);

type MasonryState<ItemProps> = {
  gridItems: Masonry.InternalItem<ItemProps>[];
  poppedOutItems: Masonry.PoppedOutItem<ItemProps>[];
  containerHeight: number;
};

type UpdateItemFn<ItemProps> = (
  masonryState: MasonryState<ItemProps>,
) => MasonryState<ItemProps>;

const GridComponent = <
  ItemProps,
  ExternalItem extends Masonry.ExternalItem<ItemProps>,
>({
  baseWidth,
  gap = 5,
  items,
  onChange,
  isDraggable = true,
  isSwappable = false,
  shouldPreservePositions = false,
  withAnimations = true,
  animationDuration = 150,
  PopOutProvider,
}: GridProps<ItemProps, ExternalItem>) => {
  const masonryRef = useRef<HTMLDivElement>(null);

  const [swapItemIndex, setSwapItemIndex] = useState(-1);
  const [
    { gridItems, poppedOutItems: poppedOutItems, containerHeight },
    setItems,
  ] = useState<MasonryState<ItemProps>>({
    containerHeight: 0,
    gridItems: [],
    poppedOutItems: [],
  });

  const masonryStateRef = useRef({
    containerHeight,
    gridItems,
    poppedOutItems,
  });
  masonryStateRef.current = { containerHeight, gridItems, poppedOutItems };

  const changeItemPosition = useCallback(
    (itemId: Masonry.Id, newPosition: number) => {
      onChange((values) => {
        const elementIndex = values.findIndex(({ id }) => id === itemId);
        if (elementIndex === -1 || elementIndex === newPosition) {
          return values;
        }

        const stateCopy = [...values];
        const element = values[elementIndex];
        const elementToSwap = values[newPosition];

        if (isSwappable && elementToSwap) {
          [stateCopy[elementIndex], stateCopy[newPosition]] = [
            stateCopy[newPosition],
            stateCopy[elementIndex],
          ];
        } else {
          stateCopy.splice(elementIndex, 1);
          stateCopy.splice(newPosition, 0, element);
        }

        return stateCopy;
      });
    },
    [isSwappable, onChange],
  );

  const recalculatePositions = useMemo(() => {
    const triggerRecalculation = (
      updateItemsFn?: UpdateItemFn<ItemProps>,
      force = false,
    ) => {
      const grid = masonryRef.current;
      if (!grid) {
        return;
      }

      const { width: masonryWidth } = grid.getBoundingClientRect();
      const currentState = masonryStateRef.current;
      const newItemsState = updateItemsFn
        ? updateItemsFn(currentState)
        : currentState;

      const itemsOptions: Masonry.Options[] = newItemsState.gridItems.map(
        ({ id, size, position }) => ({
          id,
          position,
          size,
        }),
      );

      const dimensions = createDimensions(
        itemsOptions,
        masonryWidth,
        baseWidth,
        gap,
      );
      const newPositions = calculateItemsPositions(dimensions, gap);
      const newContainerHeight = getContainerHeight(dimensions, gap);
      if (
        !force &&
        checkEqualityBy(
          ['size', 'position'],
          newPositions,
          currentState.gridItems,
        ) &&
        newContainerHeight === masonryStateRef.current.containerHeight
      ) {
        return;
      }

      setItems({
        containerHeight: newContainerHeight,
        gridItems: newPositions.map(({ size, position }, idx) => ({
          ...newItemsState.gridItems[idx],
          position,
          size,
        })),
        poppedOutItems: newItemsState.poppedOutItems,
      });
    };

    return batchUpdatesWithDebounce<ItemProps>(triggerRecalculation, 50);
  }, [baseWidth, gap]);

  const onClosePopOut = useCallback(
    (id: Masonry.Id) => {
      onChange((currentItems) => {
        if (shouldPreservePositions) {
          return currentItems.map((item) => {
            if (item.id === id) {
              return {
                ...item,
                isPoppedOut: false,
              };
            }
            return item;
          });
        }

        const elementIndex = currentItems.findIndex((item) => item.id === id);
        if (elementIndex === -1) {
          return currentItems;
        }

        const stateCopy = [...currentItems];
        const element = currentItems[elementIndex];

        stateCopy.splice(elementIndex, 1);
        return [...stateCopy, { ...element, isPoppedOut: false }];
      });
    },
    [onChange, shouldPreservePositions],
  );

  const onPopOut = useCallback(
    (id: Masonry.Id) => {
      onChange((currentItems) =>
        currentItems.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              isPoppedOut: true,
            };
          }

          return item;
        }),
      );
    },
    [onChange],
  );

  const updateItemSize = useCallback(
    (id: Masonry.Id, size: Masonry.Size) => {
      recalculatePositions((masonryState) => ({
        ...masonryState,
        gridItems: masonryState.gridItems.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              size,
            };
          }

          return item;
        }),

        poppedOutItems: masonryState.poppedOutItems.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              size,
            };
          }

          return item;
        }),
      }));
    },
    [recalculatePositions],
  );

  const prevWidth = useRef(0);
  const { observe } = useResizeObserver();
  useEffect(() => {
    const grid = masonryRef.current;
    if (!grid) {
      return undefined;
    }

    const handleMasonryResize: ResizeTargetCallback = (entry) => {
      if (!entry) {
        return;
      }

      const { width } = entry.contentRect;
      if (prevWidth.current === width) {
        return;
      }
      prevWidth.current = width;
      recalculatePositions();
    };

    observe(grid, handleMasonryResize);
    recalculatePositions();
  }, [observe, recalculatePositions]);

  useEffect(() => {
    recalculatePositions((masonryState) => {
      const newPoppedOutItems: Masonry.PoppedOutItem<ItemProps>[] = items
        .filter(({ isPoppedOut }) => isPoppedOut)
        .map((item, index) => {
          const existingPoppedOutItem = masonryState.poppedOutItems.find(
            ({ id }) => id === item.id,
          );
          const existingGridItem = masonryState.gridItems.find(
            ({ id }) => id === item.id,
          );

          return {
            ...item,
            index,
            isPoppedOut: true,
            onClose: onClosePopOut,
            position: existingGridItem?.position ??
              existingGridItem?.position ?? { left: 0, top: 0 },
            size: existingGridItem?.size ??
              existingPoppedOutItem?.size ?? { height: 0, width: baseWidth },
          };
        });

      const newGridItems = items
        .filter(({ isPoppedOut }) => !isPoppedOut)
        .map((item, index): Masonry.InternalItem<ItemProps> => {
          const existingPoppedOutItem = masonryState.poppedOutItems.find(
            ({ id }) => id === item.id,
          );
          const existingGridItem = masonryState.gridItems.find(
            ({ id }) => id === item.id,
          );

          return {
            ...item,
            index,
            isPoppedOut: false,
            position: { left: 0, top: 0 },
            size: existingGridItem?.size ??
              existingPoppedOutItem?.size ?? { height: 0, width: baseWidth },
          };
        });

      return {
        ...masonryState,
        gridItems: newGridItems,
        poppedOutItems: newPoppedOutItems,
      };
    }, true);
  }, [baseWidth, items, onClosePopOut, recalculatePositions]);

  return (
    <div
      className="GridWrapper"
      ref={masonryRef}
      style={{ height: `${containerHeight}px` }}
    >
      <PopOutTriggerProvider value={onPopOut}>
        <PopOutValueProvider value={false}>
          {gridItems.map(
            ({
              id,
              element,
              index,
              position: { left, top },
              size: { height },
            }) => (
              <GridItem
                key={id}
                ref={masonryRef}
                id={id}
                left={left}
                top={top}
                height={height}
                isDraggable={isDraggable}
                index={index}
                swapItemIndex={swapItemIndex}
                setSwapItemIndex={setSwapItemIndex}
                updateItemSize={updateItemSize}
                changeItemPosition={changeItemPosition}
                baseWidth={baseWidth}
                withAnimations={withAnimations}
                animationDuration={animationDuration}
              >
                {element}
              </GridItem>
            ),
          )}
        </PopOutValueProvider>

        {PopOutProvider && (
          <PopOutValueProvider value={true}>
            {poppedOutItems.map(({ element, ...item }) => (
              <PopOutProvider key={item.id} {...item}>
                {element}
              </PopOutProvider>
            ))}
          </PopOutValueProvider>
        )}
      </PopOutTriggerProvider>
    </div>
  );
};
GridComponent.displayName = 'MasonryGrid';

const genericMemo: <T>(component: T) => T = memo;
export const Grid = genericMemo(GridComponent);

function batchUpdatesWithDebounce<P>(
  fn: (updateItemsFn?: UpdateItemFn<P>, force?: boolean) => void,
  wait: number,
): (updateItemsFn?: UpdateItemFn<P>, force?: boolean) => void {
  let timeout: number | null = null;
  let updatesQueue: UpdateItemFn<P>[] = [];
  let forceValue: boolean;

  const clear = () => {
    if (timeout !== null) {
      window.clearTimeout(timeout);
      timeout = null;
    }
  };

  const result = (updateItemsFn?: UpdateItemFn<P>, force?: boolean) => {
    if (updateItemsFn) {
      updatesQueue.push(updateItemsFn);
    }

    if (force) {
      forceValue = true;
    }

    const later = () => {
      const batchUpdates: UpdateItemFn<P> = (masonryState) => {
        const queue = [...updatesQueue];
        updatesQueue = [];

        return queue.reduce((acc, fn) => {
          return fn(acc);
        }, masonryState);
      };

      timeout = null;
      fn(batchUpdates, forceValue);
      forceValue = false;
    };

    clear();

    timeout = window.setTimeout(later, wait);
  };

  return result;
}
