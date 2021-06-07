import { differenceWith } from 'ramda';
import React, {
  ForwardedRef,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import styled from 'styled-components';

import { GridItem } from '../GridItem';
import { PopOutItem } from '../PopOutItem';

import { GlobalStyle, GridWrapper } from './Grid.styled';
import { IItem, IPopOutedItem, IPositions, ISize, ISizes } from '../../types';

const PopOutButton = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
`;

const DeleteButton = styled.button`
  position: absolute;
  top: 50%;
  left: 50%;

  transform: translate(-50%, -50%);
`;

export interface IGridProps {
  items: IItem[];
  sizes: ISizes;
  positions: IPositions;
  updateSizes: (id: string) => (size: ISize | undefined) => void;
  onDelete: (id: string) => () => void;
}

export const Grid = forwardRef(
  (
    { items, sizes, updateSizes, positions, onDelete }: IGridProps,
    ref: ForwardedRef<HTMLDivElement>
  ) => {
    const [displayedItems, setDisplayedItems] = useState<IItem[]>(items);
    const [popOutedItems, setPopOutedItems] = useState<IPopOutedItem[]>([]);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
      const newItems = differenceWith(
        (a, b) => a.id === b.id,
        items,
        popOutedItems
      );

      setDisplayedItems(newItems);

      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      };
    }, [items, popOutedItems]);

    const popOutItem = useCallback(
      (id: string) => () => {
        timerRef.current = window.setTimeout(() => {
          setPopOutedItems(values => {
            const itemToPopOut = displayedItems.find(item => item.id === id);
            return itemToPopOut
              ? [
                  ...values,
                  {
                    ...itemToPopOut,
                    size: sizes[id],
                    position: positions[id],
                  },
                ]
              : values;
          });
        }, 50);

        setDisplayedItems(values => values.filter(item => item.id !== id));
      },
      [displayedItems]
    );

    const onClosePopOut = useCallback(
      id => () => {
        const itemToReturn = popOutedItems.find(item => item.id === id);

        timerRef.current = window.setTimeout(() => {
          setDisplayedItems(values => {
            if (values.find(item => item.id === id)) {
              return values;
            }
            return itemToReturn
              ? [...values, { id, element: itemToReturn.element }]
              : values;
          });
        }, 50);

        setPopOutedItems(values => values.filter(item => item.id !== id));
      },
      []
    );

    return (
      <GridWrapper ref={ref}>
        <GlobalStyle />
        {displayedItems.map(({ element, id }) => (
          <GridItem
            key={id}
            updateSizes={updateSizes(id)}
            left={positions[id]?.left}
            top={positions[id]?.top}
          >
            {element}
            <PopOutButton onClick={popOutItem(id)}>Pop out Item</PopOutButton>
            <DeleteButton onClick={onDelete(id)}>Delete Item</DeleteButton>
          </GridItem>
        ))}

        {popOutedItems.map(({ id, element, size, position }) => (
          <PopOutItem
            key={id}
            title={id}
            size={size}
            position={position}
            onClose={onClosePopOut(id)}
          >
            {element}
          </PopOutItem>
        ))}
      </GridWrapper>
    );
  }
);

Grid.displayName = 'MasonryGrid';
