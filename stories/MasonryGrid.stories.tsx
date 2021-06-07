import React, { useState } from 'react';
import { Meta, Story } from '@storybook/react';
import { MasonryGrid, IMasonryGridProps, useMasonry } from '../src';
import { v4 } from 'uuid';

const meta: Meta = {
  title: 'MasonryGrid Full Width',
  component: MasonryGrid,
  argTypes: {
    children: {
      control: {
        type: 'text',
      },
    },
  },
  parameters: {
    controls: { expanded: true },
  },
};

export default meta;

const width = 250;

const generateItems = (itemsCount: number) =>
  Array.from(Array(itemsCount).keys()).map(item => ({
    element: (
      <div
        style={{
          width,
          height: `${Math.floor(width + Math.random() * 100)}px`,
          backgroundColor: `#${Math.floor(Math.random() * 16777215).toString(
            16
          )}`,
        }}
      >
        {Math.floor(Math.random() * 10 + 1)}
      </div>
    ),
    id: v4(),
  }));

const initialSizes = {};
const initialPositions = {};

const Template: Story<IMasonryGridProps> = () => {
  const { masonryRef, sizes, positions, updateSizes } = useMasonry({
    baseWidth: width,
    initialSizes,
    initialPositions,
  });

  console.log(sizes, positions);

  const [items, setItems] = useState(generateItems(3));

  const deleteItem = (id: string) => () =>
    setItems(values => values.filter(item => item.id !== id));

  const addItem = () => setItems(values => [...values, ...generateItems(1)]);
  return (
    <div style={{ maxWidth: '75%' }}>
      <button onClick={addItem}>Add item</button>
      <MasonryGrid
        ref={masonryRef}
        items={items}
        sizes={sizes}
        positions={positions}
        updateSizes={updateSizes}
        onDelete={deleteItem}
      />
    </div>
  );
};

export const Default = Template.bind({});

Default.args = {};
