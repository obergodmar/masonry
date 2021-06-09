import { MutableRefObject } from 'react';

export interface ISize {
  height: number;
  width: number;
}

export interface ISizes {
  [key: string]: ISize;
}

export interface IPosition {
  left: number;
  top: number;
}

export interface IPositions {
  [key: string]: IPosition;
}

export type DimensionType = string[];

export type Dimensions = DimensionType[];

export interface IItem {
  [key: string]: any;
  id: string;
}

export interface IPopOutedItem extends IItem {
  position: IPosition;
  size: ISize;
  windowRef: MutableRefObject<Window | null>;
}

export interface IPopOutContext {
  isPopOut: boolean;
  onPopOut: (id: string) => () => void;
}
