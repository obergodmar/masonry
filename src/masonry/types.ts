import { MouseEventHandler, PropsWithChildren, ReactElement } from 'react';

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

export type PopOutProviderProps<ItemProps = unknown> = PropsWithChildren<
  Omit<PoppedOutItem<ItemProps>, 'element'>
>;
