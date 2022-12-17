import { Meta, Story } from '@storybook/react'

import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

import './styles.css'
import { nanoid } from 'nanoid'

import { Grid, usePopOut } from '../src'

const meta: Meta = {
  argTypes: {
    baseWidth: {
      control: 'number',
      defaultValue: 250,
      description: 'Base width for each item',
      name: 'baseWidth',
      type: { name: 'number', required: true },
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
    draggable: {
      control: {
        type: 'boolean',
      },
      defaultValue: true,
      description:
        "If true then you can drag items to change their positions, when false it's just a masonry",
      name: 'draggable',
      table: {
        defaultValue: { summary: true },
      },
      type: { name: 'boolean', required: false },
    },
    swap: {
      control: {
        type: 'boolean',
      },
      defaultValue: false,
      description: 'If true then two items will swap their positions',
      name: 'swap',
      table: {
        defaultValue: { summary: true },
      },
      type: { name: 'boolean', required: false },
    },
    animations: {
      control: {
        type: 'boolean',
      },
      defaultValue: false,
      description: 'If true then items will slide with animations',
      name: 'animations',
      table: {
        defaultValue: { summary: true },
      },
      type: { name: 'boolean', required: false },
    },
    initialAnimations: {
      control: {
        type: 'boolean',
      },
      defaultValue: false,
      description:
        'If true then items will slide into masonry when first paint',
      name: 'initialAnimations',
      table: {
        defaultValue: { summary: true },
      },
      type: { name: 'boolean', required: false },
    },
  },
  component: Grid,
  parameters: {
    controls: { expanded: true },
  },
  title: 'MasonryGrid Full Width',
}

export default meta

const ItemsContext = createContext<any>({
  addItem: () => undefined,
  deleteItem: () => undefined,
  items: [],
})

const Item = forwardRef(
  ({ backgroundColor, id, initialHeight }: any, ref: any) => {
    const { deleteItem } = useContext(ItemsContext)
    const { isPopOut, onPopOut } = usePopOut()
    const [isEnlarged, setEnlarged] = useState(false)
    const [height, setHeight] = useState(initialHeight)

    const handleResize = useCallback(() => {
      setHeight((value: number) => {
        return isEnlarged ? value / 2 : value * 2
      })

      setEnlarged((value) => !value)
    }, [isEnlarged])

    return (
      <div
        style={{
          backgroundColor,
          height: `${height}px`,
          transition: '.2s height ease-out',
          width: '100%',
        }}
      >
        <div
          ref={ref}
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
          {!isPopOut && (
            <button className="button--pop-out" onClick={onPopOut(id)}>
              Pop out Item
            </button>
          )}
        </div>
      </div>
    )
  },
)

const generateItems = (itemsCount: number) =>
  Array.from(Array(itemsCount).keys()).map(() => {
    const id = nanoid()
    const color = getRandomColor()
    const height = Math.floor(250 + Math.random() * 100)

    return {
      color,
      element: <Item id={id} backgroundColor={color} initialHeight={height} />,
      height,
      id,
    }
  })

type Item = {
  color: string
  element: JSX.Element
  height: number
  id: string
}

export const Default: Story = ({
  baseWidth,
  gap,
  preservePositions,
  draggable,
  swap,
  animations,
  initialAnimations,
}) => {
  const [items, setItems] = useState<Item[]>([])

  const deleteItem = (id: string) => () =>
    setItems((values) => values.filter((item) => item.id !== id))

  const addItem = () => setItems((values) => [...values, ...generateItems(1)])

  const changeItemPosition =
    (itemId: string) => (newPosition: number | undefined) => {
      setItems((values) => {
        const elementIndex = values.findIndex(({ id }) => id === itemId)
        if (
          elementIndex === -1 ||
          newPosition === undefined ||
          elementIndex === newPosition
        ) {
          return values
        }

        const element = values[elementIndex]
        const elementToSwap = values[newPosition]
        const stateCopy = [...values]

        if (swap && elementToSwap) {
          ;[stateCopy[elementIndex], stateCopy[newPosition]] = [
            stateCopy[newPosition],
            stateCopy[elementIndex],
          ]
        } else {
          stateCopy.splice(elementIndex, 1)

          stateCopy.splice(newPosition, 0, element)
        }

        return stateCopy
      })
    }

  useEffect(() => {
    try {
      const localStorageItems = localStorage.getItem('items')

      if (localStorageItems && localStorageItems.length >= 0) {
        const itemsData: Omit<Item, 'element'>[] = JSON.parse(localStorageItems)

        setItems(
          itemsData.map(({ color, height, id }) => ({
            color,
            element: (
              <Item id={id} backgroundColor={color} initialHeight={height} />
            ),
            height,
            id,
          })),
        )
      }
    } catch (err) {
      console.log(err)
    }
  }, [])

  useEffect(() => {
    try {
      const itemsData = items.map(({ color, height, id }) => ({
        color,
        height,
        id,
      }))

      const localStorageItems = JSON.stringify(itemsData)

      localStorage.setItem('items', localStorageItems)
    } catch (err) {
      console.log(err)
    }
  }, [items])

  return (
    <div style={{ maxWidth: '100%' }}>
      <button onClick={addItem} type="button">
        Add item
      </button>
      <ItemsContext.Provider value={{ addItem, deleteItem, items }}>
        <Grid
          animations={animations}
          initialAnimations={initialAnimations}
          draggable={draggable}
          items={items}
          changeItemPosition={changeItemPosition}
          baseWidth={baseWidth}
          gap={gap}
          preservePositions={preservePositions}
        />
      </ItemsContext.Provider>
    </div>
  )
}

function getRandomColor() {
  const trans = '1'
  let color = 'rgba('
  for (let i = 0; i < 3; i++) {
    color += Math.floor(Math.random() * 255) + ','
  }
  color += trans + ')'
  return color
}
