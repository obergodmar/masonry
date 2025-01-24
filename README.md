# Masonry

The Masonry Grid React library provides a dynamic grid layout similar to a masonry wall, allowing tiles to be manipulated and positioned correctly. This library supports features like drag-and-drop, swapping, animations, and handling items in new browser windows.

<!-- toc -->

- [Props](#props)
  * [items](#items)
  * [onChange](#onchange)
  * [PopOutProvider](#popoutprovider)
  * [baseWidth](#basewidth)
  * [gap](#gap)
  * [shouldPreservePositions](#shouldpreservepositions)
  * [isDraggable](#isdraggable)
  * [isSwappable](#isswappable)
  * [withAnimations](#withanimations)
  * [animationDuration](#animationduration)
- [Types](#types)
  * [GridProps](#gridprops)
  * [Id](#id)
  * [Size](#size)
  * [Position](#position)
  * [ExternalItem](#externalitem)
  * [Options](#options)
  * [InternalItem](#internalitem)
  * [PoppedOutItem](#poppedoutitem)
  * [Dimensions](#dimensions)
  * [MasonryItemProps](#masonryitemprops)
  * [PopOutProviderProps](#popoutproviderprops)
- [Context](#context)
  * [PopOutValueContext](#popoutvaluecontext)
  * [PopOutTriggerContext](#popouttriggercontext)
- [Component Architecture and Performance](#component-architecture-and-performance)
  * [State Management](#state-management)
  * [Resizing](#resizing)
  * [Performance Optimization](#performance-optimization)
  * [Animations](#animations)
  * [Dragging Behavior](#dragging-behavior)
  * [Pop-Out Functionality](#pop-out-functionality)
- [Usage](#usage)

<!-- tocstop -->

## Props

### items

An array of items to be displayed in the grid. Each item should conform to the `ExternalItem` type, which includes an `id`, `element`, and an optional `isPoppedOut` flag.

> • **Type**: ExternalItem<ItemProps>[]\
> • **Required**: Yes\
> • **Description**: An array of external items.

### onChange

Enables dynamic updating of grid items by providing a callback function. The onChange function accepts a callback that receives the current array of ExternalItems and returns a new array to update the grid.

```ts
onChange: (
  callback: (currentValues: ExternalItem[]) => ExternalItem[],
) => void;
```

Usage Example:

```ts
onChange={(updateItems) => {
  updateItems((currentValues) => {
    // Modify currentValues as needed
    return newValues;
  });
}}
```

> • **Type**: function\
> • **Required**: Yes\
> • **Description**: Provides a controlled way to handle updates.\

### PopOutProvider

A React component that handles rendering items in a new browser window. Use this prop if you need certain grid items to “pop out” and be displayed separately from the main grid.

> • **Type**: function\
> • **Required**: Yes\
> • **Description**: A component to manage the rendering of items in a new browser window.

### baseWidth

Sets the base width for each item in the grid. This determines how wide each tile will be before any responsive adjustments.

> • **Type**: number\
> • **Required**: Yes\
> • **Description**: The initial width assigned to each grid item.\
> • **Minimum**: 0

### gap

Specifies the gap between items in the grid, allowing you to control the spacing around each tile.

> • **Type**: number\
> • **Required**: No\
> • **Default value**: 5\
> • **Description**: The amount of space between grid items.\
> • **Minimum**: 0

### shouldPreservePositions

Determines whether to preserve the positions of pop-out items when they return to the grid. If set to false, pop-out items will be placed at the end of the grid upon returning.

> • **Type**: boolean\
> • **Required**: No\
> • **Default value**: false\
> • **Description**: If true, pop-out items return to their original positions in the grid. If false, they are added to the end.

### isDraggable

Enables dragging of grid items to change their positions. When set to false, the grid behaves like a standard masonry layout without drag-and-drop capabilities.

> • **Type**: boolean\
> • **Required**: No\
> • **Default value**: true\
> • **Description**: Allows items to be repositioned via drag-and-drop when true.

### isSwappable

Enables swapping positions between two items when one is dragged over the other.

> • **Type**: boolean\
> • **Required**: No\
> • **Default value**: false\
> • **Description**: If true, dragging an item over another swaps their positions.

### withAnimations

Adds animations to the grid items when they change positions, providing a smoother visual transition.

> • **Type**: boolean\
> • **Default value**: true\
> • **Description**: If true, items will animate into their new positions.

###  animationDuration

Controls the duration of the animations for grid items, specified in milliseconds.

> • **Type**: number\
> • **Default value**: 150\
> • **Description**: Adjusts how long item transitions take when moving or resizing within the grid.

## Types

### GridProps

```ts
export type GridProps<ItemProps, ExternalItem = Masonry.ExternalItem<ItemProps>> = {
  baseWidth: number;
  gap?: number;
  items: ExternalItem[];
  onChange: (callback: (currentValues: ExternalItem[]) => ExternalItem[]) => void;
  withAnimations?: boolean;
  animationDuration?: number
  shouldPreservePositions?: boolean;
  PopOutProvider?: (props: Masonry.PopOutProviderProps<ItemProps>) => JSX.Element;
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
```

Type: An object with the following properties:

```ts
baseWidth: number
items: ExternalItem[]
onChange: (callback: (currentValues: ExternalItem[]) => ExternalItem[]) => void (required)
PopOutProvider: (props: PopOutProviderProps<ItemProps>) => JSX.Element
gap?: number
withAnimations?: boolean
animationDuration?: number
shouldPreservePositions?: boolean
```

Either:

```ts
isDraggable?: boolean
isSwappable?: boolean
```

Or:

```ts
isDraggable?: undefined
isSwappable?: undefined
```

### Id

A unique identifier for each grid item.

Type: string

### Size

Represents the size dimensions of a grid item.

Type: `{ height: number; width: number }`

### Position

Represents the position of a grid item within the grid.

Type: `{ left: number; top: number }`

### ExternalItem

The external representation of a grid item, including custom properties (ItemProps), a unique id, the React element to render, and an optional `isPoppedOut` flag.

Type: `ItemProps & { id: Id; element: ReactElement; isPoppedOut?: boolean }`

### Options

Contains size and position information for a grid item.

Type: `{ size: Size; position: Position }`

### InternalItem

The internal representation of a grid item used within the component, including additional options and the item’s index in the grid.

Type: `ExternalItem<ItemProps> & Options & { index: number }`

### PoppedOutItem

Represents a grid item that has been popped out, including an `onClose` handler to manage when the item is closed or returned to the grid.

Type: `InternalItem<ItemProps> & { onClose: (id: Id) => void }`

### Dimensions

An array of arrays containing `Options`, representing the layout dimensions of grid items.

Type: `Options[][]`

### MasonryItemProps

The props for an individual masonry item's children with `onMouseDown` event handlerfor dragging functionality.

Type: `P & { onMouseDown?: MouseEventHandler }`

Usage:

```ts
const SomeComponent = ({ ...props, onMouseDown }: Masonry.MasonryItemProps<ItemType>) => {
  return (
    <div>
      <div onMouseDown={onMouseDown}>Drag me</div>
    </div>
  );
};
```

### PopOutProviderProps

The props for the PopOutProvider component, excluding the element property, and including any child components.

Type: `PropsWithChildren<Omit<PoppedOutItem<ItemProps>, 'element'>>`

```ts
export type Id = string;

export type Size = {
  height: number;
  width: number;
};

export type Position = {
  left: number;
  top: number;
};

export type ExternalItem<ItemProps = unknown> = ItemProps & {
  id: Id;
  element: ReactElement;
  isPoppedOut?: boolean;
};

export type Options = {
  size: Size;
  position: Position;
};

export type InternalItem<ItemProps = unknown> = ExternalItem<ItemProps> &
  Options & {
    index: number;
  };

export type PoppedOutItem<ItemProps = unknown> = InternalItem<ItemProps> & {
  onClose: (id: Id) => void;
};

export type Dimensions = Options[][];

export type PopOutValueContext = boolean;
export type PopOutTriggerContext = (id: Id) => void;

export type MasonryItemProps<P = unknown> = P & {
  onMouseDown?: MouseEventHandler;
};

export type PopOutProviderProps<ItemProps = unknown> = PropsWithChildren<Omit<PoppedOutItem<ItemProps>, 'element'>>;
```

## Context

Both context are used with a hook `usePopOut` which provides these values:

```ts
{
  isPoppedOut: boolean,
  onPopOut: (id: Id) => void,
}
```

### PopOutValueContext

A context value indicating whether the current context is for popped-out items.

Type: `boolean`

### PopOutTriggerContext

A context function to trigger the popping out of an item by its id.

Type: `(id: Id) => void`

## Component Architecture and Performance

### State Management

The masonry grid’s state is controlled solely by the `items` array provided to it. The grid itself can modify this array using the `onChange` callback function. Any action—such as reordering items, popping out items, or closing popped-out items—results in modifications to the `items` array. All state management and updates should be controlled from outside the masonry component, ensuring that the parent component maintains full control over the grid’s content.

### Resizing

Resizing of the masonry grid and its items is handled using the `Resize Observer API`. Each tile (grid item) listens for changes to its own `height`, allowing it to adjust when its content size changes. The masonry grid container listens for changes to its `width`. By reacting to these size changes, the grid can recalculate layouts to maintain the masonry effect even when items or the grid itself are resized.

### Performance Optimization

All recalculations of the grid layout are batched and applied once every `50` milliseconds. This means that any rapid succession of size or position changes will be grouped together, preventing excessive computations and re-renders. This batching approach significantly improves performance by reducing the overhead of frequent updates, ensuring smooth user interactions even with a large number of items.

### Animations

Animations within the grid are applied only to the grid elements using `react-spring`, a spring-physics-based animation library. Animations are achieved by modifying the `transform` CSS property, which is highly performant because it leverages the GPU for rendering and doesn’t cause reflows or repaints. This results in smooth transitions when items change position or size within the grid.

### Dragging Behavior

When an item is being dragged, it is styled with `position: fixed`, and its `left` and `top` properties are updated to follow the cursor. This approach allows the dragged item to move smoothly over other elements without affecting the layout of the grid. The `transform` property remains unmodified during dragging to avoid conflicts with ongoing animations and to ensure that the item’s position is accurately controlled.

### Pop-Out Functionality

The pop-out functionality is only enabled when the `PopOutProvider` prop is passed to the `MasonryGrid` component. The actual implementation of the pop-out behavior is entirely up to you. You need to create your own PopOutProvider component that defines how popped-out items are displayed and managed. This could involve rendering items in a modal, a new browser window, or any custom container.

## Usage

```ts
type ItemType = {
  customProp: unknown;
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

const MasonryItem = ({ customProp, id, onMouseDown }: Masonry.MasonryItemProps<ItemType>) => {
  const { deleteItem } = useItems();
  const { isPoppedOut, onPopOut } = usePopOut();

  return (
    <div>
      <div onMouseDown={onMouseDown}>Drag me</div>
      <div>{customProp}</div>
    </div>
  );
};

const MasonryExternalItem = memo(MasonryItem);
MasonryItem.displayName = 'MasonryExternalItem';

export const Example: FC = () => {
  const [items, setItems] = useState<Masonry.ExternalItem<ItemType>[]>([]);

  return (
    <ItemsContext.Provider value={{ addItem, deleteItem, items }}>
      <Grid items={items} gap={10} withAnimations animationDuration={300} isDraggable isSwappable={false} onChange={setItems} baseWidth={300} shouldPreservePositions={true} />
    </ItemsContext.Provider>
  );
};
```
