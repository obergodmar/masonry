import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import { differenceWith, equals } from 'ramda'

import { MasonryLib } from '../types'

export function useCreatePopOut(
  items: MasonryLib.MasonryItem[],
  changeItemPosition:
    | ((id: string) => (newPosition: number | undefined) => void)
    | undefined,
  positions: MasonryLib.Positions,
  preservePositions: boolean,
  sizes: MasonryLib.Sizes,
  updateSizes: Dispatch<SetStateAction<MasonryLib.Sizes>>,
) {
  const timerRef = useRef<number | null>(null)
  const [displayedItems, setDisplayedItems] =
    useState<MasonryLib.MasonryItem[]>(items)

  const [popOutItems, setPopOutedItems] = useState<MasonryLib.PopOutedItem[]>(
    [],
  )

  const onPopOut = useCallback(
    (id: string) => () => {
      timerRef.current = window.setTimeout(() => {
        setPopOutedItems((values) => {
          const itemToPopOut = displayedItems.find((item) => item.id === id)
          return itemToPopOut
            ? [
                ...values,
                {
                  ...itemToPopOut,
                  position: positions[id],
                  size: sizes[id],
                  windowRef: {
                    current: null,
                  },
                },
              ]
            : values
        })
      }, 50)

      setDisplayedItems((values) => values.filter((item) => item.id !== id))
    },
    [displayedItems, positions, sizes],
  )

  const onPopOutRef = useRef(onPopOut)

  onPopOutRef.current = onPopOut

  const onClosePopOut = useCallback(
    (id: string) => () => {
      const itemToReturn = popOutItems.find((item) => item.id === id)

      timerRef.current = window.setTimeout(() => {
        setDisplayedItems((values) => {
          if (values.find((item) => item.id === id)) {
            return values
          }
          return itemToReturn ? [...values, { ...itemToReturn }] : values
        })
      }, 50)

      setPopOutedItems((values) => values.filter((item) => item.id !== id))

      if (changeItemPosition) {
        changeItemPosition(id)(preservePositions ? undefined : items.length - 1)
      }
    },
    [changeItemPosition, items.length, popOutItems, preservePositions],
  )

  useEffect(() => {
    const newItems = differenceWith((a, b) => a.id === b.id, items, popOutItems)

    const lostItems = differenceWith(
      (a, b) => a.id === b.id,
      popOutItems,
      items,
    )

    if (lostItems.length > 0) {
      lostItems.forEach(({ id, windowRef }) => {
        onPopOutRef.current(id)()

        windowRef.current?.close()
      })
    }

    setDisplayedItems((prevDisplayedItems) => {
      if (
        (newItems.length === prevDisplayedItems.length || preservePositions) &&
        !equals(newItems, prevDisplayedItems)
      ) {
        updateSizes((values) => {
          const newSizesOrdering: MasonryLib.Sizes = {}

          newItems.forEach(({ id }) => {
            newSizesOrdering[id] = values[id]
          })

          return newSizesOrdering
        })
      }

      return newItems
    })
  }, [items, updateSizes, popOutItems, preservePositions])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  return {
    displayedItems,
    onClosePopOut,
    onPopOut,
    popOutItems,
  }
}
