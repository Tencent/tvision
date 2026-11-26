import { quicklyFindInArray, simpleFilter } from './commonUtil';

export  function queryNotInData<T extends Object>(
  otherData: Array<T>,
  dataItems: Array<T>,
  equal?: (val1: T, val2: T) => boolean,
): Array<T> {
  const compare  = typeof equal === 'function' ? equal : (v1, v2) => v1 === v2;

  const result = simpleFilter(otherData, (ele) => {
    const hasFind = quicklyFindInArray(dataItems, (item) => {
      if (compare(item, ele)) {
        return true;
      }
    });
    if (!hasFind) {
      return ele;
    }
  });
  return result;
}

export function queryInData<T extends Object>(
  otherData: Array<T>,
  dataItems: Array<T>,
  equal: (val1: T, val2: T) => boolean,
): Array<T> {
  const compare  = typeof equal === 'function' ? equal : (v1, v2) => v1 === v2;

  const result = simpleFilter(otherData, (ele) => {
    const hasFind = quicklyFindInArray(dataItems, (item) => {
      if (compare(item, ele)) {
        return true;
      }
    });
    if (hasFind) {
      return ele;
    }
  });
  return result;
}

export function queryHoverData<T extends Object>(
  newList: Array<T>,
  oldList: Array<T>,
  equal?: (val1: T, val2: T) => boolean,
) {
  const waitHover = [];
  const keep = [];
  const waitLeave = oldList.concat();
  const compare  = typeof equal === 'function' ? equal : (v1, v2) => v1 === v2;
  newList.forEach((element) => {
    let index = -1;
    quicklyFindInArray(waitLeave, (item, ind) => {
      if (compare(element, item)) {
        index = ind;
        return true;
      }
    });
    if (index < 0) {
      waitHover.push(element);
    } else {
      waitLeave.splice(index, 1);
      keep.push(element);
    }
  });
  return {
    waitHover,
    keep,
    waitLeave,
  };
}
