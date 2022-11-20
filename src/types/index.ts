import React, { MutableRefObject } from 'react'

export namespace MasonryLib {
  export type Size = {
    height: number
    width: number
  }

  export type Sizes = {
    [key: string]: Size
  }

  export type Position = {
    left: number
    top: number
  }

  export type Positions = {
    [key: string]: Position
  }

  export type Dimension = string[]

  export type Dimensions = Dimension[]

  export type MasonryItem = {
    [key: string]: any
    id: string
  }

  export type PopOutedItem = MasonryItem & {
    position: Position
    size: Size
    windowRef: MutableRefObject<Window | null>
  }

  export type PopOutContext = {
    isPopOut: boolean
    onPopOut: (id: string) => () => void
  }
}

type Props = {
  baseWidth: number
  gap?: number
  items: MasonryLib.MasonryItem[]
  preservePositions?: boolean
} & (
  | {
      draggable: true
      changeItemPosition: (
        id: string,
      ) => (newPosition: number | undefined) => void
    }
  | {
      draggable: false | undefined
      changeItemPosition: undefined
    }
)

export declare const Grid: React.MemoExoticComponent<
  ({
    baseWidth,
    changeItemPosition,
    gap,
    items,
    preservePositions,
    draggable,
  }: Props) => JSX.Element
>

export declare function usePopOut(): MasonryLib.PopOutContext
