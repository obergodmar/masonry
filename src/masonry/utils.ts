import * as Masonry from 'types';

export function cx(
  ...classes: Array<
    string | undefined | null | boolean | Record<string, boolean>
  >
): string {
  const result: string[] = [];

  classes.forEach((item) => {
    if (typeof item === 'string' && item) {
      // Add string class names directly
      result.push(item);
    } else if (typeof item === 'object' && item !== null) {
      // Handle objects where keys are class names and values are booleans
      Object.keys(item).forEach((key) => {
        if (item[key]) {
          result.push(key);
        }
      });
    }
  });

  return result.join(' ');
}

export function createDimensions(
  options: Masonry.Options[],
  masonryWidth: number,
  baseWidth: number,
  gap: number,
): Masonry.Dimensions {
  const itemWidth = baseWidth + gap;
  const columnsCount = Math.max(
    Math.floor((masonryWidth - gap) / itemWidth),
    1,
  );
  const rowsCount = Math.ceil(options.length / columnsCount);

  let itemsCountPerRow = options.length;
  let currentRowIndex = 0;

  return [...Array.from(Array(rowsCount).keys())].map(() => {
    const columns =
      itemsCountPerRow - columnsCount > 0 ? columnsCount : itemsCountPerRow;

    const newRow = [...Array.from(Array(columns).keys())].map(() => {
      const option = options[currentRowIndex];
      currentRowIndex += 1;

      return option;
    });

    itemsCountPerRow -= columnsCount;
    return newRow;
  });
}

export function calculateItemsPositions(
  itemsDimensions: Masonry.Dimensions,
  gap: number,
): Masonry.Options[] {
  return [...itemsDimensions].reduce(
    (acc: Masonry.Options[], row, rowIdx, rowsArray) => {
      row.forEach((options, columnIdx) => {
        const previousHorizontalItem = row[columnIdx - 1];
        const previousVerticalItem = rowsArray[rowIdx - 1]?.[columnIdx];

        const calculatedPosition = {
          left: !previousHorizontalItem
            ? gap
            : previousHorizontalItem.size.width +
              previousHorizontalItem.position.left +
              gap,
          top: !previousVerticalItem
            ? gap
            : previousVerticalItem.size.height +
              previousVerticalItem.position.top +
              gap,
        };

        options.position = calculatedPosition;

        acc = [...acc, { ...options, position: calculatedPosition }];
      });

      return acc;
    },
    [],
  );
}

export function getContainerHeight(
  itemsDimensions: Masonry.Dimensions,
  gap: number,
): number {
  const columns = itemsDimensions.reduce((cols: number[], row) => {
    row.forEach((rowItem, idx) => {
      const height = rowItem.size.height;
      if (!height) {
        return;
      }

      if (cols[idx]) {
        cols[idx] += height;
      } else {
        cols[idx] = height;
      }
    });

    return cols;
  }, []);

  const maxHeight = columns.reduce(
    (maxHeight, col) => Math.max(maxHeight, col),
    0,
  );

  const gapHeight = itemsDimensions.length * gap;

  return maxHeight + gapHeight + gap;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function deepEqual(value1: any, value2: any): boolean {
  if (value1 === value2) {
    return true;
  }

  if (
    typeof value1 !== 'object' ||
    typeof value2 !== 'object' ||
    value1 === null ||
    value2 === null
  ) {
    return false;
  }

  const keys1 = Object.keys(value1);
  const keys2 = Object.keys(value2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (const key of keys1) {
    if (!keys2.includes(key) || !deepEqual(value1[key], value2[key])) {
      return false;
    }
  }

  return true;
}

export function checkEqualityBy<T>(
  props: Array<keyof T>,
  array1: T[],
  array2: T[],
): boolean {
  if (array1.length !== array2.length) {
    return false;
  }

  for (let i = 0; i < array1.length; i++) {
    const obj1 = array1[i];
    const obj2 = array2[i];

    for (const prop of props) {
      if (!deepEqual(obj1[prop], obj2[prop])) {
        return false;
      }
    }
  }
  return true;
}
