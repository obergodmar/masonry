import React, { createContext, memo, useContext, useMemo } from 'react'

import './GridWrapper.css'

import { useCreateMasonry } from '../../hooks/useCreateMasonry'
import { useCreatePopOut } from '../../hooks/useCreatePopOut'
import { MasonryLib } from '../../types'
import { GridItem } from '../GridItem/GridItem'
import { PopOutItem } from '../PopOutItem/PopOutItem'

const PopOutContext = createContext<MasonryLib.PopOutContext | undefined>(
  undefined,
)

type Props = {
  baseWidth: number
  gap?: number
  items: MasonryLib.MasonryItem[]
  animations?: boolean
  initialAnimations?: boolean
} & (
  | {
      draggable: true
      changeItemPosition?: (
        id: string,
      ) => (newPosition: number | undefined) => void
      preservePositions?: boolean
    }
  | {
      draggable: false | undefined
      changeItemPosition?: undefined
      preservePositions?: undefined
    }
)

export const Grid = memo(
  ({
    baseWidth,
    changeItemPosition: changeItemPositionUnoptimized,
    gap = 5,
    items,
    preservePositions = false,
    draggable = true,
    animations = true,
    initialAnimations = true,
  }: Props) => {
    // Shouldn't update
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const changeItemPosition = useMemo(() => changeItemPositionUnoptimized, [])

    const {
      masonryRef,
      positions,
      sizes,
      containerHeight,
      updateItemSizes,
      updateSizes: updateSizesUnoptimized,
    } = useCreateMasonry(baseWidth, gap)

    // Shouldn't update
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const updateSizes = useMemo(() => updateSizesUnoptimized, [])

    const { displayedItems, onClosePopOut, onPopOut, popOutItems } =
      useCreatePopOut(
        items,
        changeItemPosition,
        positions,
        preservePositions,
        sizes,
        updateSizes,
      )

    return (
      <div
        className="GridWrapper"
        ref={masonryRef}
        style={{ height: `${containerHeight}px` }}
      >
        {displayedItems.map(({ element, id }) => (
          <PopOutContext.Provider
            key={id}
            value={{ isPopOut: false, onPopOut }}
          >
            <GridItem
              draggable={draggable}
              dataIndex={items.findIndex(({ id: itemId }) => itemId === id)}
              updateSizes={updateItemSizes(id)}
              updatePosition={changeItemPosition?.(id)}
              left={positions[id]?.left}
              top={positions[id]?.top}
              baseWidth={baseWidth}
              animations={animations}
              initialAnimations={initialAnimations}
            >
              {element}
            </GridItem>
          </PopOutContext.Provider>
        ))}

        {popOutItems.map(({ element, id, position, size, windowRef }) => (
          <PopOutContext.Provider key={id} value={{ isPopOut: true, onPopOut }}>
            <PopOutItem
              ref={windowRef}
              title={id}
              size={size}
              position={position}
              onClose={onClosePopOut(id)}
            >
              {element}
            </PopOutItem>
          </PopOutContext.Provider>
        ))}
      </div>
    )
  },
)

Grid.displayName = 'MasonryGrid'

export function usePopOut() {
  const context = useContext(PopOutContext)

  if (!context) {
    throw new Error('PopOutContext is undefined!')
  }

  return context
}
