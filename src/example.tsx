import {
  createContext,
  FC,
  memo,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { Grid, GridProps, Masonry, usePopOut } from './masonry';

type ItemType = {
  id: string;
  color: string;
  height: number;
};

type ItemsContextType = {
  addItem: () => void;
  deleteItem: (id: string) => () => void;
  items: ItemType[];
};

const ItemsContext = createContext<ItemsContextType | undefined>(undefined);

const useItems = () => {
  const context = useContext(ItemsContext);
  if (!context) {
    throw new Error('ItemsContext is undefined');
  }

  return context;
};

const MasonryItem = ({
  color,
  id,
  height: initialHeight,
  onMouseDown,
}: Masonry.MasonryItemProps<ItemType>) => {
  const { deleteItem } = useItems();
  const { isPoppedOut, onPopOut } = usePopOut();
  const [isEnlarged, setEnlarged] = useState(false);
  const [height, setHeight] = useState(initialHeight);

  const handleResize = useCallback(() => {
    setHeight((value: number) => {
      return isEnlarged ? value / 2 : value * 2;
    });

    setEnlarged((value) => !value);
  }, [isEnlarged]);
  return (
    <div
      style={{
        backgroundColor: color,
        height: `${height}px`,
        transition: '.2s height ease-out',
        width: '100%',
      }}
    >
      <div
        onMouseDown={onMouseDown}
        style={{
          backgroundColor: 'red',
          height: '20px',
          width: '100%',
        }}
      >
        Drag me
      </div>
      <div className="button__container">
        <button onClick={handleResize} type="button">
          {isEnlarged ? 'Shrink Item' : 'Enlarge Item'}
        </button>
        <button className="button--delete" onClick={deleteItem(id)}>
          Delete Item
        </button>
        {!isPoppedOut && (
          <button className="button--pop-out" onClick={() => onPopOut(id)}>
            Pop out Item
          </button>
        )}
      </div>
    </div>
  );
};

const MasonryExternalItem = memo(MasonryItem);
MasonryItem.displayName = 'MasonryExternalItem';

const generateItems = (itemsCount: number) =>
  Array.from(Array(itemsCount).keys()).map(() => {
    const id = hash();
    const color = getRandomColor();
    const height = Math.floor(250 + Math.random() * 100);

    return {
      color,
      element: <MasonryExternalItem id={id} color={color} height={height} />,
      height,
      id,
    };
  });

export const Example: FC<Omit<GridProps<ItemType>, 'items' | 'onChange'>> = ({
  baseWidth,
  gap,
  shouldPreservePositions,
  isDraggable,
  isSwappable,
  withAnimations,
  animationDuration,
}) => {
  const [items, setItems] = useState<Masonry.ExternalItem<ItemType>[]>([]);

  const deleteItem = (id: string) => () =>
    setItems((values) => values.filter((item) => item.id !== id));

  const addItem = () => setItems((values) => [...values, ...generateItems(1)]);

  useEffect(() => {
    try {
      const localStorageItems = localStorage.getItem('items');

      if (localStorageItems && localStorageItems.length >= 0) {
        const itemsData: Omit<ItemType, 'element'>[] =
          JSON.parse(localStorageItems);

        setItems(
          itemsData.map(({ color, height, id }) => ({
            color,
            element: <MasonryItem id={id} color={color} height={height} />,
            height,
            id,
          })),
        );
      }
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    try {
      const itemsData = items.map(({ color, height, id }) => ({
        color,
        height,
        id,
      }));

      const localStorageItems = JSON.stringify(itemsData);

      localStorage.setItem('items', localStorageItems);
    } catch (err) {
      console.log(err);
    }
  }, [items]);

  return (
    <>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          backgroundColor: 'white',
        }}
      >
        <button onClick={addItem} type="button">
          Add item
        </button>
      </div>
      <div style={{ maxWidth: '100%' }}>
        <ItemsContext.Provider value={{ addItem, deleteItem, items }}>
          <Grid
            items={items}
            gap={gap}
            withAnimations={withAnimations}
            animationDuration={animationDuration}
            isDraggable={isDraggable}
            isSwappable={isSwappable}
            onChange={setItems}
            baseWidth={baseWidth}
            shouldPreservePositions={shouldPreservePositions}
          />
        </ItemsContext.Provider>
      </div>
    </>
  );
};

function getRandomColor() {
  const trans = '1';
  let color = 'rgba(';
  for (let i = 0; i < 3; i++) {
    color += Math.floor(Math.random() * 255) + ',';
  }
  color += trans + ')';
  return color;
}

function hash() {
  return Math.floor(1e8 * Math.random() + 1e8).toString(16);
}
