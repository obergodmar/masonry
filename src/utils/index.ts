export function removeProperty<T>(propName: keyof T) {
  return function(value: T) {
    const valueCopy = { ...value };
    delete valueCopy[propName];

    return valueCopy;
  };
}
