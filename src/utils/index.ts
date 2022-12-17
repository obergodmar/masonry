export function removeProperty<T>(propName: keyof T) {
  return (value: T) => {
    const valueCopy = { ...value }

    delete valueCopy[propName]

    return valueCopy
  }
}

type Args = {
  draggableElement: HTMLElement
  sourceElement: HTMLElement
  updatePosition: (newPosition: number) => void
  dataIndex: number
}

export function applyDragEvents({
  draggableElement,
  sourceElement,
  updatePosition,
  dataIndex,
}: Args) {
  draggableElement.onmousedown = dragMouseDown
  let newPosition = -1

  let currentX = 0
  let currentY = 0

  let startX = 0
  let startY = 0

  let currentDroppable: null | HTMLElement = null

  let sourceTransform = ''

  function dragMouseDown(e: MouseEvent) {
    e.preventDefault()

    sourceTransform = sourceElement.style.transform

    if (!sourceTransform) {
      return
    }

    startX = e.clientX

    startY = e.clientY

    document.onmouseup = closeDragElement

    document.onmousemove = elementDrag
  }

  function elementDrag(e: MouseEvent) {
    e.preventDefault()

    const [x, y] = getTranslate(sourceElement)

    currentX = startX - e.clientX

    currentY = startY - e.clientY

    startX = e.clientX

    startY = e.clientY

    sourceElement.style.transform = `translate(${x - currentX}px, ${
      y - currentY
    }px)`

    sourceElement.style.zIndex = '9999'

    draggableElement.style.cursor = 'grab'

    sourceElement.hidden = true
    const elemBelow = document.elementFromPoint(e.clientX, e.clientY)

    sourceElement.hidden = false

    if (!elemBelow) {
      return
    }

    const droppableBelow = elemBelow.closest(
      '.ItemOuterDroppable',
    ) as HTMLElement

    if (!droppableBelow) {
      newPosition = +(sourceElement?.dataset?.index || -1)
    }

    if (currentDroppable !== droppableBelow) {
      if (currentDroppable) {
        currentDroppable.classList.remove('ItemOuterDroppableCurrent')
      }

      currentDroppable = droppableBelow

      if (currentDroppable) {
        newPosition = +(currentDroppable?.dataset?.index || -1)

        currentDroppable.classList.add('ItemOuterDroppableCurrent')
      }
    }
  }

  function closeDragElement() {
    document.onmouseup = null

    document.onmousemove = null

    draggableElement.style.removeProperty('cursor')

    currentDroppable?.classList?.remove('ItemOuterDroppableCurrent')

    if (newPosition !== -1 && newPosition !== dataIndex) {
      updatePosition(newPosition)

      newPosition = -1
    } else {
      sourceElement.style.transform = sourceTransform
    }

    currentDroppable = null

    setTimeout(() => {
      sourceElement.style.removeProperty('z-index')
    }, 200)
  }
}

export function removeDragEvents({
  draggableElement,
}: Pick<Args, 'draggableElement'>) {
  draggableElement.onmousedown = null
}

function getTranslate(element: HTMLElement) {
  return element.style.transform
    .replace(/translate\((-?\d+)px,\s?(-?\d+)px\)/, '$1, $2')
    .replace(/translate\((-?\d+.\d+)px,\s?(-?\d+\d+)px\)/, '$1, $2')
    .split(',')
    .map((i) => parseFloat(i))
}
