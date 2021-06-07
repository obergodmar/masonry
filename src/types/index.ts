export interface ISize {
  width: number;
  height: number;
}

export interface ISizes {
  [key: string]: ISize;
}

export interface IPosition {
  top: number;
  left: number;
}

export interface IPositions {
  [key: string]: IPosition;
}

export type DimensionType = string[];
export type Dimensions = DimensionType[];

export interface IItem {
  id: string;
  [key: string]: any;
}

export interface IPopOutedItem extends IItem {
  size: ISize;
  position: IPosition;
}
