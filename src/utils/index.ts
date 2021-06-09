import { createContext } from 'react';

import { IPopOutContext } from '../types';

export function removeProperty<T>(propName: keyof T) {
  return (value: T) => {
    const valueCopy = { ...value };

    delete valueCopy[propName];

    return valueCopy;
  };
}

const initialValue: IPopOutContext = {
  isPopOut: false,
  onPopOut: () => () => undefined,
};

export const PopOutContext = createContext<IPopOutContext>(initialValue);

interface IApplyDragEventsArgs {
  draggableElement: HTMLElement;
  sourceElement: HTMLElement;
  updatePosition: (newPosition: number) => void;
}

export function applyDragEvents({
  draggableElement,
  sourceElement,
  updatePosition,
}: IApplyDragEventsArgs) {
  draggableElement.onmousedown = dragMouseDown;
  const originalZIndex = sourceElement.style.zIndex;

  let pos1 = 0;
  let pos2 = 0;
  let pos3 = 0;
  let pos4 = 0;
  let newPosition = -1;

  let currentDroppable: null | HTMLElement = null;

  function dragMouseDown(e: MouseEvent) {
    e = e || window.event;

    e.preventDefault();

    pos3 = e.clientX;

    pos4 = e.clientY;

    document.onmouseup = closeDragElement;

    document.onmousemove = elementDrag;
  }

  function elementDrag(e: MouseEvent) {
    e = e || window.event;

    e.preventDefault();

    pos1 = pos3 - e.clientX;

    pos2 = pos4 - e.clientY;

    pos3 = e.clientX;

    pos4 = e.clientY;

    sourceElement.style.top = `${sourceElement.offsetTop - pos2}px`;

    sourceElement.style.left = `${sourceElement.offsetLeft - pos1}px`;

    sourceElement.style.zIndex = '9999';

    draggableElement.style.cursor = 'grab';

    sourceElement.hidden = true;
    const elemBelow = document.elementFromPoint(e.clientX, e.clientY);

    sourceElement.hidden = false;

    if (!elemBelow) {
      return;
    }

    const droppableBelow = elemBelow.closest('.droppable') as HTMLElement;

    if (!droppableBelow) {
      newPosition = +(sourceElement?.dataset?.index || -1);
    }

    if (currentDroppable !== droppableBelow) {
      if (currentDroppable) {
        currentDroppable.classList.remove('droppable_current');
      }

      currentDroppable = droppableBelow;

      if (currentDroppable) {
        newPosition = +(currentDroppable?.dataset?.index || -1);

        currentDroppable.classList.add('droppable_current');
      }
    }
  }

  function closeDragElement() {
    document.onmouseup = null;

    document.onmousemove = null;

    setTimeout(() => {
      sourceElement.style.zIndex = originalZIndex;
    }, 500);

    sourceElement.style.top = '0';

    sourceElement.style.left = '0';

    draggableElement.style.removeProperty('cursor');

    currentDroppable?.classList?.remove('droppable_current');

    currentDroppable = null;

    if (newPosition !== -1) {
      updatePosition(newPosition);

      newPosition = -1;
    }
  }
}
