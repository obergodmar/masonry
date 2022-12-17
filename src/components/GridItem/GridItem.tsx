import React, {
  memo,
  PropsWithChildren,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import './GridItem.css'
import cx from 'classnames'
import { equals, omit } from 'ramda'

import { MasonryLib } from '../../types'
import { applyDragEvents, removeDragEvents } from '../../utils'

type Props = PropsWithChildren<{
  baseWidth: number
  dataIndex: number
  left: number
  top: number
  updatePosition?: (newPosition: number) => void
  updateSizes: (size?: MasonryLib.Size) => void
  draggable: boolean
  animations: boolean
  initialAnimations: boolean
}>

export const GridItem = memo(
  ({
    baseWidth,
    children,
    dataIndex,
    left,
    top,
    updatePosition: updatePositionUnoptimized,
    updateSizes: updateSizesUnoptimized,
    draggable,
    animations,
    initialAnimations,
  }: Props) => {
    const [calculated, setCalculated] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const drag = useRef<HTMLDivElement>(null)

    // Shouldn't update
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const updateSizes = useMemo(() => updateSizesUnoptimized, [])
    // Shouldn't update
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const updatePosition = useMemo(() => updatePositionUnoptimized, [])

    useEffect(() => {
      if (!ref.current) {
        return undefined
      }

      const resizeObserver = new ResizeObserver(() => {
        if (!ref.current) {
          return
        }

        const { height: newHeight } = ref.current.getBoundingClientRect()

        updateSizes({ height: newHeight, width: baseWidth })
      })

      resizeObserver.observe(ref.current, { box: 'border-box' })

      if (!drag.current) {
        return undefined
      }

      return () => {
        updateSizes()

        resizeObserver.disconnect()
      }
    }, [baseWidth, updateSizes])

    useEffect(() => {
      const interval = setInterval(() => {
        if (!drag.current || !ref.current) {
          return
        }

        if (!draggable) {
          removeDragEvents({ draggableElement: drag.current })
        } else if (updatePosition) {
          applyDragEvents({
            draggableElement: drag.current,
            sourceElement: ref.current,
            updatePosition,
            dataIndex,
          })
        }

        clearInterval(interval)
      })

      return () => {
        clearInterval(interval)
      }
    }, [draggable, updatePosition, dataIndex])

    useEffect(() => {
      const timer = setTimeout(() => {
        setCalculated(true)
      }, 100)

      return () => {
        setCalculated(false)

        if (timer) {
          clearTimeout(timer)
        }
      }
    }, [])

    const childrenWithRef = useMemo(
      () =>
        React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            // @ts-expect-error
            return React.cloneElement(child, { ref: drag })
          }
          return child
        }),
      [children],
    )

    return (
      <div
        className={cx('ItemOuter ItemOuterDroppable', {
          ItemOuter__withAnimations: animations && calculated,
          ItemOuter__withInitialAnimations: initialAnimations && !calculated,
          ItemOuter__withoutInitialAnimations:
            !initialAnimations && !calculated,
        })}
        ref={ref}
        style={{
          width: baseWidth,
          maxWidth: baseWidth,
          minWidth: baseWidth,
          transform: `translate(${left}px, ${top}px`,
        }}
        data-index={dataIndex}
      >
        <div className="ItemInner">{childrenWithRef}</div>
      </div>
    )
  },
  (prevProps, nextProps) => {
    const prevPropsWithoutCallback = omit(
      ['updatePosition', 'updateSizes'],
      prevProps,
    )

    const nextPropsWithoutCallback = omit(
      ['updatePosition', 'updateSizes'],
      nextProps,
    )

    return equals(prevPropsWithoutCallback, nextPropsWithoutCallback)
  },
)

GridItem.displayName = 'GridItem'
