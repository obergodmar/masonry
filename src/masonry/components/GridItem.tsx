import { animated, useSpring } from '@react-spring/web';

import React, {
  ForwardedRef,
  forwardRef,
  memo,
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import './GridItem.css';
import {
  ResizeTargetCallback,
  useResizeObserver,
} from 'hooks/useResizeObserver';
import * as Masonry from 'types';
import { cx } from 'utils';

type Props = {
  id: Masonry.Id;
  left: number;
  top: number;
  baseWidth: number;
  height: number;
  index: number;
  swapItemIndex: number;
  setSwapItemIndex: (newSwapItemIndex: number) => void;
  changeItemPosition: (id: Masonry.Id, newPosition: number) => void;
  updateItemSize: (id: Masonry.Id, size: Masonry.Size) => void;
  isDraggable: boolean;
  withAnimations: boolean;
  animationDuration: number;

  children: ReactElement;
};

export const GridItem = memo(
  forwardRef(
    (
      {
        id,
        left,
        top,
        height,
        baseWidth,
        index,
        swapItemIndex,
        setSwapItemIndex,
        changeItemPosition,
        updateItemSize,
        withAnimations,
        animationDuration,

        children,
      }: Props,
      masonryRef: ForwardedRef<HTMLDivElement>,
    ) => {
      const ref = useRef<HTMLDivElement>(null);

      const heightRef = useRef(height);
      heightRef.current = height;

      const swapItemRef = useRef<HTMLDivElement | null>(null);

      const swapItemIndexRef = useRef(swapItemIndex);
      swapItemIndexRef.current = swapItemIndex;

      const isDraggedOver = index === swapItemIndex;
      const isFirstRender = height === 0;

      const [state, setState] = useState<'static' | 'dragging' | 'returning'>(
        'static',
      );
      const draggingState = useRef({
        offsetPosition: { left: 0, top: 0 },
        scrollPosition: { left: 0, top: 0 },
        startPosition: { x: 0, y: 0 },
      });
      const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
      const [{ swapLeft, swapTop }, setSwapPosition] = useState<{
        swapLeft: number | undefined;
        swapTop: number | undefined;
      }>({
        swapLeft: undefined,
        swapTop: undefined,
      });

      const { observe } = useResizeObserver();
      useEffect(() => {
        const element = ref.current;
        if (!element) {
          return;
        }

        const { height: newHeight } = element.getBoundingClientRect();
        if (heightRef.current !== newHeight && newHeight !== 0) {
          updateItemSize(id, { height: newHeight, width: baseWidth });
        }

        const handleObserverResize: ResizeTargetCallback = (entry) => {
          if (!entry) {
            return;
          }

          const { height: newHeight } = entry.contentRect;
          if (heightRef.current !== newHeight && newHeight !== 0) {
            updateItemSize(id, { height: newHeight, width: baseWidth });
          }
        };

        observe(element, handleObserverResize);
      }, [baseWidth, id, observe, updateItemSize]);

      const handleFindNextItem = useCallback(
        (clientX: number, clientY: number) => {
          const threshold = 10;

          const itemBelow = document.elementFromPoint(
            clientX,
            clientY + threshold,
          );
          if (!itemBelow) {
            swapItemRef.current = null;
            setSwapItemIndex(-1);
            return;
          }

          const gridItemBelow = itemBelow.closest(
            `[data-masonry-grid-item]`,
          ) as HTMLDivElement | null;
          if (!gridItemBelow) {
            swapItemRef.current = null;
            setSwapItemIndex(-1);
            return;
          }

          const newSwapItemIndex = +(
            gridItemBelow.dataset?.masonryGridIndex || -1
          );

          if (newSwapItemIndex !== index) {
            swapItemRef.current = gridItemBelow;
            setSwapItemIndex(newSwapItemIndex);
          }
        },
        [index, setSwapItemIndex],
      );

      const onDragMove = useCallback(
        (event: MouseEvent) => {
          const { clientX, clientY } = event;
          const { startPosition, offsetPosition, scrollPosition } =
            draggingState.current;

          const diffX = clientX - startPosition.x;
          const diffY = clientY - startPosition.y;
          const threshold = 5;

          if (Math.abs(diffX) + Math.abs(diffY) < threshold) {
            return;
          }

          const x = diffX + offsetPosition.left - scrollPosition.left;
          const y = diffY + offsetPosition.top - scrollPosition.top;

          setDragPosition({
            x,
            y,
          });
          setState('dragging');

          handleFindNextItem(clientX, clientY);
        },
        [handleFindNextItem],
      );

      const onDragStop = useCallback(() => {
        document.removeEventListener('mousemove', onDragMove);
        document.removeEventListener('mouseup', onDragStop);

        const {
          offsetPosition: { left: offsetLeft, top: offsetTop },
        } = draggingState.current;

        const newPosition = swapItemIndexRef.current;
        if (newPosition !== -1 && swapItemRef.current) {
          changeItemPosition(id, newPosition);

          const swapLeft = +parseFloat(
            swapItemRef.current.dataset.masonryGridLeft || '0',
          );
          const swapTop = +parseFloat(
            swapItemRef.current.dataset.masonryGridTop || '0',
          );

          setSwapPosition({
            swapLeft,
            swapTop,
          });
        }

        setState((prevState) =>
          prevState === 'dragging' ? 'returning' : prevState,
        );
        const { left: scrollLeft, top: scrollTop } =
          getScrollOffset(masonryRef);
        setDragPosition({
          x: -scrollLeft + offsetLeft,
          y: -scrollTop + offsetTop,
        });

        swapItemRef.current = null;
        setSwapItemIndex(-1);
      }, [changeItemPosition, id, masonryRef, onDragMove, setSwapItemIndex]);

      const onMouseDown = useCallback(
        (event: React.MouseEvent<HTMLElement>) => {
          const element = ref.current;
          if (
            !element ||
            !event.currentTarget.contains(event.target as HTMLElement)
          ) {
            return;
          }

          // Prevent selection
          event.preventDefault();

          const { clientX, clientY } = event;
          // In order to get correct offsets
          element.style.position = 'fixed';
          const { offsetLeft, offsetTop } = element;
          element.style.position = 'absolute';

          const { left: scrollLeft, top: scrollTop } =
            getScrollOffset(masonryRef);

          draggingState.current = {
            offsetPosition: {
              left: offsetLeft,
              top: offsetTop,
            },
            scrollPosition: {
              left: scrollLeft,
              top: scrollTop,
            },
            startPosition: { x: clientX, y: clientY },
          };

          document.addEventListener('mousemove', onDragMove);
          document.addEventListener('mouseup', onDragStop);
        },
        [masonryRef, onDragMove, onDragStop],
      );

      useEffect(() => {
        let timeout: number;
        if (state === 'returning') {
          timeout = window.setTimeout(() => {
            setState('static');
            setSwapPosition({ swapLeft: undefined, swapTop: undefined });
          }, animationDuration);
        }

        return () => {
          if (timeout) {
            window.clearTimeout(timeout);
          }
        };
      }, [animationDuration, state]);

      const childrenWithNewProps: ReactElement[] = useMemo(
        () =>
          React.Children.map(children, (child) =>
            React.cloneElement(child, { onMouseDown }),
          ),
        [children, onMouseDown],
      );

      const [styles] = useSpring(
        () => ({
          config: {
            duration: state === 'dragging' ? 0 : animationDuration,
          },
          immediate: !withAnimations,
          to: {
            left: dragPosition.x,
            top: dragPosition.y,
            transform: `translate(${swapLeft ?? left}px, ${swapTop ?? top}px)`,
          },
        }),
        [
          swapLeft,
          swapTop,
          left,
          top,
          state,
          dragPosition.x,
          dragPosition.y,
          withAnimations,
          animationDuration,
        ],
      );

      return (
        <animated.div
          ref={ref}
          className={cx('ItemOuter', {
            ItemOuter__firstRender: isFirstRender,
            ItemOuter__withAnimations: withAnimations,
            ItemOuter__draggedOver: isDraggedOver,
          })}
          style={{
            ...styles,
            maxWidth: baseWidth,
            minWidth: baseWidth,
            width: baseWidth,
            ...(state !== 'static'
              ? {
                  pointerEvents: 'none',
                  position: 'fixed',
                  zIndex: 10,
                }
              : {
                  left: undefined,
                  position: 'absolute',
                  top: undefined,
                }),
          }}
          data-masonry-grid-index={index}
          data-masonry-grid-item
          data-masonry-grid-left={left}
          data-masonry-grid-top={top}
        >
          {childrenWithNewProps}
        </animated.div>
      );
    },
  ),
);

GridItem.displayName = 'GridInternalItem';

function getScrollOffset(masonryRef: ForwardedRef<HTMLDivElement>): {
  left: number;
  top: number;
} {
  const masonry = typeof masonryRef === 'function' ? null : masonryRef?.current;
  if (!masonry) {
    return { left: 0, top: 0 };
  }

  const scrollParent = getScrollParent(masonry);
  if (!scrollParent) {
    return { left: 0, top: 0 };
  }

  const left = scrollParent.scrollLeft;
  const top = scrollParent.scrollTop;

  return { left, top };
}

function getScrollParent(element: HTMLElement | null) {
  if (!element) {
    return null;
  }

  let parent = element.parentElement;
  while (parent) {
    const { overflow } = window.getComputedStyle(parent);
    if (overflow.includes('auto')) {
      return parent;
    }
    parent = parent.parentElement;
  }

  return document.documentElement;
}
