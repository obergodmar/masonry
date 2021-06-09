import { Meta, Story } from '@storybook/react';

import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import styled from 'styled-components';
import { v4 } from 'uuid';

import { MasonryGrid } from '../src';
import { PopOutContext } from '../src/utils';

const meta: Meta = {
  argTypes: {
    baseWidth: {
      control: {
        type: 'number',
      },
      defaultValue: 250,
      description: 'Base width for each item',
      name: 'baseWidth',
      type: { name: 'number', require: true },
    },
    gap: {
      control: {
        type: 'number',
      },
      defaultValue: 5,
      description: 'Gap between items',
      name: 'gap',
      table: {
        defaultValue: { summary: 5 },
      },
      type: { name: 'number', required: false },
    },
    preservePositions: {
      control: {
        type: 'boolean',
      },
      defaultValue: false,
      description:
        'Preserve pop out items positions when they return to grid. If false pop out items place at the end of the grid',
      name: 'preservePositions',
      table: {
        defaultValue: { summary: false },
      },
      type: { name: 'boolean', required: false },
    },
  },
  component: MasonryGrid,
  parameters: {
    controls: { expanded: true },
  },
  title: 'MasonryGrid Full Width',
};

export default meta;

const ButtonsContainer = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
`;

const DeleteButton = styled.button`
  position: absolute;
  top: 10px;
  left: 10px;
`;

const PopOutButton = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
`;

const ItemsContext = createContext<any>({
  addItem: () => undefined,
  deleteItem: () => undefined,
  items: [],
});

const Item = forwardRef(
  ({ backgroundColor, id, initialHeight }: any, ref: any) => {
    const { deleteItem } = useContext(ItemsContext);
    const { isPopOut, onPopOut } = useContext(PopOutContext);
    const [isEnlarged, setEnlarged] = useState(false);
    const [height, setHeight] = useState(initialHeight);

    const handleResize = useCallback(() => {
      setHeight((value) => {
        return isEnlarged ? value / 2 : value * 2;
      });

      setEnlarged((value) => !value);
    }, [isEnlarged]);

    return (
      <div
        style={{
          backgroundColor,
          height: `${height}px`,
          transition: '.2s height ease-out',
          width: '100%',
        }}>
        <div
          ref={ref}
          style={{
            backgroundColor: 'red',
            height: '20px',
            width: '100%',
          }}>
          Drag me
        </div>
        <ButtonsContainer>
          <button onClick={handleResize} type="button">
            {isEnlarged ? 'Shrink Item' : 'Enlarge Item'}
          </button>
          <DeleteButton onClick={deleteItem(id)}>Delete Item</DeleteButton>
          {!isPopOut && (
            <PopOutButton onClick={onPopOut(id)}>Pop out Item</PopOutButton>
          )}
        </ButtonsContainer>
      </div>
    );
  }
);

const generateItems = (itemsCount: number) =>
  Array.from(Array(itemsCount).keys()).map(() => {
    const id = v4();
    const color = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
    const height = Math.floor(250 + Math.random() * 100);

    return {
      color,
      element: <Item id={id} backgroundColor={color} initialHeight={height} />,
      height,
      id,
    };
  });

interface IItem {
  color: string;
  element: JSX.Element;
  height: number;
  id: string;
}

const Template: Story = ({ baseWidth, gap, preservePositions }) => {
  const [items, setItems] = useState<IItem[]>([]);

  const deleteItem = (id: string) => () =>
    setItems((values) => values.filter((item) => item.id !== id));

  const addItem = () => setItems((values) => [...values, ...generateItems(1)]);

  const changeItemPosition = (itemId: string) => (
    newPosition: number | undefined
  ) => {
    setItems((values) => {
      const elementIndex = values.findIndex(({ id }) => id === itemId);
      if (
        elementIndex === -1 ||
        newPosition === undefined ||
        elementIndex === newPosition
      ) {
        return values;
      }

      const element = values[elementIndex];
      const stateCopy = [...values];

      stateCopy.splice(elementIndex, 1);

      stateCopy.splice(newPosition, 0, element);

      return stateCopy;
    });
  };

  useEffect(() => {
    try {
      const localStorageItems = localStorage.getItem('items');

      if (localStorageItems && localStorageItems.length >= 0) {
        const itemsData = JSON.parse(localStorageItems);

        setItems(
          itemsData.map(({ color, height, id }) => ({
            color,
            element: (
              <Item id={id} backgroundColor={color} initialHeight={height} />
            ),
            height,
            id,
          }))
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
    <div style={{ maxWidth: '100%' }}>
      <button onClick={addItem} type="button">
        Add item
      </button>
      <ItemsContext.Provider value={{ addItem, deleteItem, items }}>
        <MasonryGrid
          items={items}
          changeItemPosition={changeItemPosition}
          baseWidth={baseWidth}
          gap={gap}
          preservePositions={preservePositions}
        />
      </ItemsContext.Provider>
    </div>
  );
};

export const Default = Template.bind({});

Default.args = {};
