import { Meta, StoryFn } from '@storybook/react';

import './styles.css';

import { Example } from '../example';
import { Grid } from '../masonry';

const meta: Meta = {
  argTypes: {
    PopOutProvider: {
      description:
        'A React component to manage the rendering of items in a new browser window.',
      name: 'PopOutProvider',
      type: { name: 'function', required: true },
    },
    animationDuration: {
      control: {
        min: 0,
        type: 'number',
      },
      description:
        'Controls the duration of grid items animations in milliseconds. Adjusts how long item transitions take when moving or resizing.',
      name: 'animationDuration',
      type: { name: 'number', required: false },
    },
    baseWidth: {
      control: {
        min: 0,
        type: 'number',
      },
      description: 'The initial width assigned to each grid item.',
      name: 'baseWidth',
      type: { name: 'number', required: true },
      value: {
        type: 'number',
      },
    },
    gap: {
      control: {
        min: 0,
        type: 'number',
      },
      description: 'The amount of space between grid items.',
      name: 'gap',
      type: { name: 'number', required: false },
    },
    isDraggable: {
      control: {
        type: 'boolean',
      },
      defaultValue: true,
      description:
        'Allows items to be repositioned via drag-and-drop when true.',
      name: 'isDraggable',
      type: { name: 'boolean', required: false },
    },
    isSwappable: {
      control: {
        type: 'boolean',
      },
      description:
        'If true, dragging an item over another swaps their positions.',
      name: 'isSwappable',
      type: { name: 'boolean', required: false },
    },
    items: {
      control: {
        type: 'object',
      },
      description:
        'An array of items to be displayed in the grid. Each item should conform to the `ExternalItem` type, which includes an `id`, `element`, and an optional `isPoppedOut` flag.',
      name: 'items',
      type: {
        name: 'array',
        required: true,
        value: {
          name: 'object',
          required: false,
          value: {
            element: { name: 'function', required: true },
            id: { name: 'string', required: true },
            isPoppedOut: { name: 'boolean', required: false },
          },
        },
      },
    },
    onChange: {
      description: 'Provides a controlled way to handle updates',
      name: 'onChange',
      type: { name: 'function', required: true },
    },
    shouldPreservePositions: {
      control: {
        type: 'boolean',
      },
      description:
        'If true, pop-out items return to their original positions in the grid. If false, they are added to the end.',
      name: 'shouldPreservePositions',
      type: { name: 'boolean', required: false },
    },
    withAnimations: {
      control: {
        type: 'boolean',
      },
      description: 'If true, items will animate into their new positions.',
      name: 'withAnimations',
      type: { name: 'boolean', required: false },
    },
  },
  component: Grid,
  parameters: {
    controls: { expanded: true },
  },
  title: 'MasonryGrid Full Width',
  args: {
    baseWidth: 250,
    gap: 5,
    shouldPreservePositions: false,
    isDraggable: true,
    isSwappable: false,
    withAnimations: true,
    animationDuration: 150,
  },
};

export default meta;

export const Default: StoryFn = ({
  baseWidth,
  gap,
  shouldPreservePositions,
  isDraggable,
  isSwappable,
  withAnimations,
  animationDuration,
}) => {
  return (
    <Example
      baseWidth={baseWidth}
      gap={gap}
      shouldPreservePositions={shouldPreservePositions}
      isDraggable={isDraggable}
      isSwappable={isSwappable}
      withAnimations={withAnimations}
      animationDuration={animationDuration}
    />
  );
};
