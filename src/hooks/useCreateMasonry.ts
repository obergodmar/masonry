import { useCallback, useEffect, useRef, useState } from 'react'

import { MasonryLib } from '../types'
import { removeProperty } from '../utils'

export function useCreateMasonry(baseWidth: number, gap: number) {
  const masonryRef = useRef<HTMLDivElement>(null)
  const [sizes, setSizes] = useState<MasonryLib.Sizes>({})
  const [positions, setPositions] = useState<MasonryLib.Positions>({})

  const [dimensions, setDimensions] = useState<MasonryLib.Dimensions>([[]])

  const [containerHeight, setContainerHeight] = useState(0)

  const updateItemSizes = useCallback(
    (itemId: string) => (sizes: MasonryLib.Size | undefined) => {
      if (!sizes) {
        setSizes(removeProperty(itemId))

        setPositions(removeProperty(itemId))

        return
      }

      setSizes((values) => ({
        ...values,
        [itemId]: { ...sizes },
      }))
    },
    [],
  )

  useEffect(() => {
    if (!masonryRef.current) {
      return undefined
    }

    let raf: number | null = null

    const updateDimensions = () => {
      raf = window.requestAnimationFrame(() => {
        if (!masonryRef.current) {
          return
        }

        const { width } = masonryRef.current.getBoundingClientRect()
        setDimensions(createDimensions(sizes, width, baseWidth, gap))
      })
    }

    const resizeObserver = new ResizeObserver(updateDimensions)

    resizeObserver.observe(masonryRef.current, { box: 'border-box' })

    return () => {
      resizeObserver.disconnect()

      if (raf) {
        window.cancelAnimationFrame(raf)
      }
    }
  }, [baseWidth, sizes, gap])

  useEffect(() => {
    let raf = window.requestAnimationFrame(() => {
      setPositions(calculatePositions(dimensions, sizes, gap))
    })

    return () => {
      if (raf) {
        window.cancelAnimationFrame(raf)
      }
    }
  }, [dimensions, sizes, gap])

  useEffect(() => {
    let raf = window.requestAnimationFrame(() => {
      setContainerHeight(getContainerHeight(dimensions, sizes, gap))
    })

    return () => {
      if (raf) {
        window.cancelAnimationFrame(raf)
      }
    }
  }, [dimensions, sizes, gap])

  return {
    masonryRef,
    positions,
    sizes,
    updateItemSizes,
    updateSizes: setSizes,
    containerHeight,
  }
}

function createDimensions(
  sizes: MasonryLib.Sizes,
  width: number,
  baseWidth: number,
  gap: number,
) {
  const items = Object.keys(sizes)
  const itemsCount = items.length

  const itemWidth = baseWidth + gap * 1.5

  const columnsCount = Math.max(Math.floor(width / itemWidth), 1)
  const rowsCount = Math.ceil(itemsCount / columnsCount)

  let itemsPerRow = itemsCount
  let count = 0

  return [...Array.from(Array(rowsCount).keys())].map(() => {
    const columns = itemsPerRow - columnsCount > 0 ? columnsCount : itemsPerRow

    const newRow = [...Array.from(Array(columns).keys())].map(() => {
      const id = items[count]

      count += 1

      return id
    })

    itemsPerRow -= columnsCount

    return newRow
  })
}

function calculatePositions(
  dimensions: MasonryLib.Dimensions,
  sizes: MasonryLib.Sizes,
  gap: number,
) {
  return (positions: MasonryLib.Positions) => {
    return dimensions.reduce((acc, row, rowIdx, rowsArray) => {
      const isFirstRow = rowIdx === 0

      row.forEach((itemId, columnIdx) => {
        const isFirstItem = columnIdx === 0

        const previousItem = rowsArray[rowIdx][columnIdx - 1]
        const previousRow = rowsArray[rowIdx - 1]
        const previousRowItem = previousRow ? previousRow[columnIdx] : ''

        const calculatedPositions = {
          left: isFirstItem ? gap : sizes[previousItem]?.width + gap,
          top: isFirstRow ? gap : sizes[previousRowItem]?.height + gap,
        }

        const previousLeftPosition = acc[previousItem]?.left
        const previousTopPosition = acc[previousRowItem]?.top

        const updatedPositions = {
          left: previousLeftPosition
            ? previousLeftPosition + calculatedPositions.left
            : calculatedPositions.left,
          top: previousTopPosition
            ? previousTopPosition + calculatedPositions.top
            : calculatedPositions.top,
        }

        acc = {
          ...acc,
          [itemId]: updatedPositions,
        }
      })

      return acc
    }, positions)
  }
}

function getContainerHeight(
  dimensions: MasonryLib.Dimensions,
  sizes: MasonryLib.Sizes,
  gap: number,
) {
  const columns = dimensions.reduce((cols: number[], row) => {
    row.forEach((rowItem, idx) => {
      const height = sizes[rowItem]?.height

      if (!height) {
        return
      }

      if (cols[idx]) {
        cols[idx] += height
      } else {
        cols[idx] = height
      }
    })

    return cols
  }, [])

  const maxHeight = columns.reduce(
    (maxHeight, col) => Math.max(maxHeight, col),
    0,
  )

  const gapHeight = dimensions.length * gap

  return maxHeight + gapHeight
}
