import { cloneArray, convertToNum, getMax, getMin, isFun, isNum, quicklyForEach } from '../utils/commonUtil';
import { ValueRange } from '../interface/ValueRange';

interface ValueDataManageItem {
  // 索引范围
  indexRange: ValueRange;
  // value范围
  valueRange?: ValueRange;
}

/**
 * 计算arr从startIndex到endIndex的值范围
 * @param arr
 * @param startIndex
 * @param endIndex
 * @param getValue
 * @returns
 */
function computeRangeForGetValueFun<T>(
  arr,
  startIndex,
  endIndex,
  getValue: (item: T, index: number) => number,
) {
  // 最小值
  let minValue;
  // 最大值
  let maxValue;
  let i = startIndex;
  for (; i <= endIndex; i++) {
    // 先找出一个有效值
    const val = getValue(arr[i], i);
    if (isNum(val)) {
      minValue = val;
      maxValue = val;
      i = i + 1;
      break;
    }
  }
  for (; i <= endIndex; i++) {
    const val = getValue(arr[i], i);
    if (isNum(val)) {
      if (minValue > val) {
        // 更新最小值
        minValue = val;
      } else if (maxValue < val) {
        // 更新最大值
        maxValue = val;
      }
    }
  }
  if (isNum(minValue)) {
    return {
      min: minValue,
      max: maxValue,
    };
  }
}
/**
 *计算arr从startIndex到endIndex的值范围
 * @param arr
 * @param startIndex
 * @param endIndex
 * @param getRange
 * @returns
 */
function computeRangeForGetRangeFun<T>(
  arr,
  startIndex,
  endIndex,
  getRange: (item: T, index: number) => ValueRange,
) {
  let minValue;
  let maxValue;
  let i = startIndex;
  for (; i <= endIndex; i++) {
    // 先找出有效值
    const { min, max } = getRange(arr[i], i) || {};
    if (isNum(min) || isNum(max)) {
      minValue = getMin(min, max);
      maxValue = getMax(min, max);
      i = i + 1;
      break;
    }
  }
  for (; i <= endIndex; i++) {
    const { min, max } = getRange(arr[i], i) || {};
    if (isNum(min) && isNum(max)) {
      if (minValue > min) {
        // 更新最小值
        minValue = min;
      }
      if (maxValue < max) {
        // 更新最大值
        maxValue = max;
      }
    }
  }
  if (isNum(minValue)) {
    return {
      min: minValue,
      max: maxValue,
    };
  }
}
/**
 * 算arr从startIndex到endIndex的值范围
 * @param arr
 * @param startIndex
 * @param endIndex
 * @returns
 */
function computeRangeForValues(
  arr: number[],
  startIndex,
  endIndex,
) {
  let minValue;
  let maxValue;
  let i = startIndex;
  for (; i <= endIndex; i++) {
    // 先找出有效值
    const val = convertToNum(arr[i]);
    if (isNum(val)) {
      minValue = val;
      maxValue = val;
      i = i + 1;
      break;
    }
  }
  for (; i <= endIndex; i++) {
    const val = convertToNum(arr[i]);
    if (isNum(val)) {
      if (minValue > val) {
        // 更新最小值
        minValue = val;
      } else if (maxValue < val) {
        // 更新最大值
        maxValue = val;
      }
    }
  }
  if (isNum(minValue)) {
    return {
      min: minValue,
      max: maxValue,
    };
  }
}

export function getValueRangeNew<T>(
  arr,
  startIndex,
  endIndex,
  getValue: (item: T, index: number) => number,
  getRange: (item: T, index: number) => ValueRange,
) {
  if (isFun(getValue)) {
    const result = computeRangeForGetValueFun(
      arr,
      startIndex,
      endIndex,
      getValue,
    );
    return result;
  } if (isFun(getRange)) {
    const result = computeRangeForGetRangeFun(
      arr,
      startIndex,
      endIndex,
      getRange,
    );
    return result;
  }
  return computeRangeForValues(arr, startIndex, endIndex);
}

/**
 *对数组进行分段。根据已存在的分组，避免每次startIndex和endIndex变化时逐个读取每个value。
 */
export default class ValueDataManage {
  private data: ValueDataManageItem[] = [];
  calculate<T>(
    arr: Array<T>, interval = 10,
    getValue: (item: T, index: number) => number,
    getRange: (item: T, index: number) => ValueRange,
  ): void {
    // 数组分段的粒度
    const newInterval = Math.ceil(interval > 1 ? interval : 10);
    let maxSize = 0;
    if (arr instanceof Array) {
      maxSize = arr.length;
    }
    if (maxSize > 0) {
      // 把数组分成count份
      const count = Math.ceil(maxSize / newInterval);
      this.data = new Array(count);
      for (let i = 0; i < count; i++) {
        const startIndex = i * newInterval;
        const end = (i + 1) * newInterval - 1;
        const endIndex = end >= maxSize ? maxSize - 1 : end;
        // 计算每段的取值的范围
        const item: ValueDataManageItem = {
          indexRange: {
            min: startIndex,
            max: endIndex,
          },
          valueRange: getValueRangeNew(arr, startIndex, endIndex, getValue, getRange),
        };
        this.data[i] = item;
      }
    }
  }
  /**
   * 返回设置startIndex到endIndex内的ValueRange
   * @param startIndex
   * @param endIndex
   * @returns
   */
  getItems(startIndex, endIndex) {
    let i = 0;
    const result: ValueDataManageItem[] = [];
    for (; i < this.data.length; i++) {
      const item = this.data[i];
      if (item.indexRange.min <= startIndex) {
        result.push(item);
        i = i + 1;
        break;
      }
    }
    for (; i < this.data.length; i++) {
      const item = this.data[i];
      if (endIndex >= item.indexRange.min) {
        result.push(item);
      } else {
        i = i + 1;
        break;
      }
    }
    return result;
  }
  /**
   * 返回取值范围
   * @param arr
   * @param startIndex
   * @param endIndex
   * @param getValue
   * @param getRange
   * @returns
   */
  getValueRange<T>(
    arr: T[],
    startIndex,
    endIndex,
    getValue: (item: T, index: number) => number,
    getRange: (item: T, index: number) => ValueRange,
  ) {
    let min;
    let max;
    if (endIndex >= startIndex) {
      const items = cloneArray(this.getItems(startIndex, endIndex));
      let head: ValueDataManageItem;
      let tail: ValueDataManageItem;
      if (items.length > 0) {
        if (items[0]?.indexRange?.min > startIndex) {
          // 找出头部
          head = items[0];
          items.shift();
        }
        const length = items.length;
        if (length > 0 && items[length - 1].indexRange.max > endIndex) {
          // 找出尾部
          tail = items[length - 1];
          items.pop();
        }

        quicklyForEach(items, (item: ValueDataManageItem) => {
          // 找出中间部分的取值范围
          min = getMin(item.valueRange?.min, min);
          max = getMax(item.valueRange?.max, max);
        });
        if (head) {
          const range = getValueRangeNew(
            arr,
            getMax(startIndex, head.indexRange.min),
            getMin(endIndex, head?.indexRange.max),
            getValue,
            getRange,
          );
          // 合并head的取值范围
          min = getMin(range?.min, min);
          max = getMax(range?.max, max);
        }
        if (tail) {
          // 合并tail的取值范围
          const range = getValueRangeNew(
            arr,
            getMax(startIndex, tail?.indexRange.min),
            getMin(endIndex, tail?.indexRange.max),
            getValue,
            getRange,
          );
          min = getMin(range?.min, min);
          max = getMax(range?.max, max);
        }
      }
      if (isNum(min)) {
        // 存在有效值
        return {
          min,
          max,
          validate: true,
        };
      }
    }
  }
}
