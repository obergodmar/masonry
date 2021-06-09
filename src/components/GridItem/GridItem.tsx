import React, {
  memo,
  PropsWithChildren,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import { ISize } from '../../types';
import { applyDragEvents } from '../../utils';
import { ItemInner, ItemOuter } from './GridItem.styled';

interface IGridItemProps {
  baseWidth: number;
  dataIndex: number;
  left: number;
  top: number;
  updatePosition: (newPosition: number) => void;
  updateSizes: (size?: ISize) => void;
}

export const GridItem = memo(
  ({
    baseWidth,
    children,
    dataIndex,
    left,
    top,
    updatePosition,
    updateSizes,
  }: PropsWithChildren<IGridItemProps>) => {
    const ref = useRef<HTMLDivElement>(null);
    const drag = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (!ref.current) {
        return undefined;
      }

      // @ts-ignore
      const resizeObserver = new ResizeObserver(() => {
        if (!ref.current) {
          return;
        }

        const { height: newHeight } = ref.current.getBoundingClientRect();

        updateSizes({ height: newHeight, width: baseWidth });
      });

      resizeObserver.observe(ref.current, { box: 'border-box' });

      if (!drag.current) {
        return undefined;
      }

      return () => {
        updateSizes();

        resizeObserver.disconnect();
      };
    }, [baseWidth]);

    useEffect(() => {
      const interval = setInterval(() => {
        if (!drag.current || !ref.current) {
          return;
        }

        applyDragEvents({
          draggableElement: drag.current,
          sourceElement: ref.current,
          updatePosition,
        });

        clearInterval(interval);
      });

      return () => {
        clearInterval(interval);
      };
    }, []);

    const childrenWithRef = useMemo(
      () =>
        React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child, { ref: drag });
          }
          return child;
        }),
      [children]
    );

    return (
      <ItemOuter
        ref={ref}
        left={left}
        top={top}
        width={baseWidth}
        dataIndex={dataIndex}
        className="droppable">
        <ItemInner>{childrenWithRef}</ItemInner>
      </ItemOuter>
    );
  }
);

GridItem.displayName = 'GridItem';
