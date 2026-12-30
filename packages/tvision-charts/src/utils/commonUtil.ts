/* eslint-disable eqeqeq */
import PrimitivePoint from '../interface/PrimitivePoint';
import Rect, { RectSize } from '../interface/Rect';
import { ValueRange } from '../interface/ValueRange';
import { ComparedResult } from './constant';
import { isInRect, mergeRect, validateRect } from './drawUtil';
import { getSmallNumberAndPow, numberSerieAdd, numberSerieCompareABS, numberSerieMinus, numberSerieToNum, splitFloatNumber } from './numberSerie';
import { transColor } from './styleUtil';
import { distance, vector, vectorDot, vectorSub } from './vectorUtil';

/**
 * 生成唯一的uuid
 */
export function uuid() {
  const s: any = [];
  const hexDigits = '0123456789abcdef';
  for (let i = 0; i < 36; i++) {
    s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1);
  }
  s[14] = '4'; // bits 12-15 of the time_hi_and_version field to 0010
  s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1); // bits 6-7 of the clock_seq_hi_and_reserved to 01
  const joinStr = '-';
  s[8] = joinStr;
  s[13] = joinStr;
  s[18] = joinStr;
  s[23] = joinStr;

  const uuid = s.join('');
  return uuid;
}

// 说明：javascript的加法结果会有误差，在两个浮点数相加的时候会比较明显。这个函数返回较为精确的加法结果。
// 调用：accAdd(arg1,arg2)
// 返回值：arg1加上arg2的精确结果
export function accAddOld(arg1, arg2) {
  let r1;
  let r2;
  try {
    r1 = arg1.toString().split('.')[1].length;
  } catch (e) {
    r1 = 0;
  }
  try {
    r2 = arg2.toString().split('.')[1].length;
  } catch (e) {
    r2 = 0;
  }
  const m = 10 ** Math.max(r1, r2);
  return (accMul(arg1, m) + accMul(arg2, m)) / m;
}

/**
 * 修改rgba的透明度
 * @param color 颜色
 * @param opacity 新的透明度
 * @returns 修改后的颜色
 */
export function modifyColorAlpha(color, opacity = 1) {
  if (color.startsWith('rgb') || color.startsWith('rgba')) {
    let numbers = color.match(/(\d(\.\d+)?)+/g);
    numbers = numbers.slice(0, 3).concat(opacity);
    return `rgba(${numbers.join(',')})`;
  }
  return color;
}

// 说明：javascript的加法结果会有误差，在两个浮点数相加的时候会比较明显。这个函数返回较为精确的加法结果。
// 调用：accAdd(arg1,arg2)
// 返回值：arg1加上arg2的精确结果
export function accAdd(arg1: number, arg2: number) {
  const r1 = getSmallNumberAndPow(arg1.toString());
  const r2 = getSmallNumberAndPow(arg2.toString());
  const s1 = splitFloatNumber(r1);
  const s2 = splitFloatNumber(r2);

  const resultForABS = numberSerieCompareABS(s1, s2);
  let greater = s1;
  let lettle = s2;
  let flag = 1;
  let needMinus = false;
  let needExchange = false;
  if (s1.isNegative  && s2.isNegative) {
    flag = -1;
  } else if (!s1.isNegative && s2.isNegative) {
    needMinus = true;
    if (resultForABS === ComparedResult.LT) {
      needExchange = true;
      flag = -1;
    }
  } else if (s1.isNegative && !s2.isNegative) {
    needMinus = true;
    if (resultForABS === ComparedResult.GT) {
      flag = -1;
    } else {
      needExchange = true;
    }
  }

  if (needExchange) {
    const temp = greater;
    greater = lettle;
    lettle = temp;
  }

  let value;
  if (needMinus) {
    value = numberSerieToNum(numberSerieMinus(greater, lettle));
  } else {
    value = numberSerieToNum(numberSerieAdd(greater, lettle));
  }
  if (value !== 0) {
    value = value * flag;
  }
  return value;
}


// 乘法函数，用来得到精确的乘法结果
// 说明：javascript的乘法结果会有误差，在两个浮点数相乘的时候会比较明显。这个函数返回较为精确的乘法结果。
// 调用：accMul(arg1,arg2)
// 返回值：arg1乘以arg2的精确结果
export function accMul(arg1, arg2) {
  let m = 0;
  let s1 = arg1.toString();
  let s2 = arg2.toString();
  const r1 = getSmallNumberAndPow(s1);
  if (r1) {
    m -= Number(r1.pow);
    s1 = r1.number;
  }
  const r2 = getSmallNumberAndPow(s2);
  if (r2) {
    m -= Number(r2.pow);
    s2 = r2.number;
  }

  try {
    m += s1.split('.')[1].length;
  } catch (e) {}
  try {
    m += s2.split('.')[1].length;
  } catch (e) {}
  return (Number(s1.replace('.', '')) * Number(s2.replace('.', ''))) / 10 ** m;
}

// 说明：javascript的除法结果会有误差，在两个浮点数相除的时候会比较明显。这个函数返回较为 精确的除法结果。
// 调用：accDiv(arg1,arg2)
// 返回值：arg1除以arg2的精确结果
export function accDiv(arg1, arg2) {
  let t1 = 0;
  let t2 = 0;
  try {
    t1 = arg1.toString().split('.')[1].length;
  } catch (e) {}
  try {
    t2 = arg2.toString().split('.')[1].length;
  } catch (e) {}
  const r1 = Number(arg1.toString().replace('.', ''));
  const r2 = Number(arg2.toString().replace('.', ''));
  // 不能直接乘的原因 0.1 X 0.1 = 0.010000000000000002
  return accMul(r1 / r2, 10 ** (t2 - t1));
}

/**
 *
 *
 * @description 检查 value 是否是 null 或者 undefined (同lodash)
 * @date 2023-02-21
 * @param {*} value
 * @return {*}  {boolean}
 */
export function isNil(value): boolean {
  return value == null;
}


export function equal(value1, value2, strict = false): boolean {
  let result;
  if (strict) {
    result = value1 === value2;
  } else {
    // @ts-ignore
    result = value1 == value2;
  }
  if (result) {
    return result;
  }
  return typeof value1 === 'number' && typeof value2 === 'number' && isNaN(value1) && isNaN(value2);
}

const { hasOwnProperty } = {};

/**
 * 依据配置项属性获取对应值
 *
 * @export
 * @param {*} obj 配置对象
 * @param {*} path 属性值路径
 * @param {*} [defaultValue=undefined] 默认值
 * @returns
 */
export function get(obj, path, defaultValue: any = undefined) {
  if (obj == null) {
    return defaultValue;
  }
  if (path == null) {
    return;
  }
  let array;
  if (typeof path === 'string') {
    array = path.split('.');
  } else {
    array = path;
  }
  let hasGet = true;
  let iterator = obj;
  for (let i = 0; i < array.length; i++) {
    const key = array[i];
    if (!iterator || !hasOwnProperty.call(iterator, key)) {
      hasGet = false;
      break;
    }
    iterator = iterator[key];
  }
  if (hasGet && iterator != null) {
    return iterator;
  }
  return defaultValue;
}

export function getByPath(obj, path, defaultValue: any = undefined) {
  return get(obj, path, defaultValue);
}

export function getByPathFromObjectArray(objArray: Array<any>, path, defaultValue: any = undefined) {
  let result = defaultValue;
  if (path instanceof Array) {
    const newPath = path.concat();
    const lastKey = newPath.pop();
    const parentPath = newPath;
    if (objArray instanceof Array && path.length === 0) {
      return objArray[0];
    }
    quicklyFindInArray(objArray, (obj: any) => {
      const parentObj = getByPath(obj, parentPath);
      if (!equal(null, parentObj) && hasOwnProperty.call(parentObj, lastKey)) {
        result = parentObj[lastKey];
        return true;
      }
    });
  }
  return result;
}

export function del(obj, path) {
  if (obj == null) {
    return obj;
  }
  if (path == null) {
    return;
  }
  let array;
  if (typeof path === 'string') {
    array = path.split('.');
  } else {
    array = path;
  }
  let iterator = obj;
  for (let i = 0; i < array.length; i++) {
    const key = array[i];
    if (!iterator || !hasOwnProperty.call(iterator, key)) {
      break;
    }

    if (i == array.length - 1) {
      delete iterator[key];
    }
    iterator = iterator[key];
  }
}

export function set(obj, path, value) {
  if (obj == null) {
    return obj;
  }
  if (path == null) {
    return;
  }
  let array;
  if (typeof path === 'string') {
    array = path.split('.');
  } else {
    array = path;
  }
  let iterator = obj;
  let i = 0;
  const last = array.length - 1;
  for (i = 0; i < last; i++) {
    const key = array[i];
    if (!iterator) {
      return;
    }
    if (!hasOwnProperty.call(iterator, key)) {
      iterator[key] = {};
    }
    iterator = iterator[key];
  }
  iterator[array[last]] = value;
}

export function setByPath(obj, path, value) {
  return set(obj, path, value);
}

export function sort(array, fun) {
  if (!(array instanceof Array) || typeof fun !== 'function') {
    return array;
  }
  for (let i = 0; i < array.length; i++) {
    let ii = i;
    for (let j = i + 1; j < array.length; j++) {
      const r = fun(array[ii], array[j]);
      if (r < 0) {
        ii = j;
      }
    }
    const temp = array[i];
    // eslint-disable-next-line no-param-reassign
    array[i] = array[ii];
    // eslint-disable-next-line no-param-reassign
    array[ii] = temp;
  }
  return array;
}

export function insertSort(array, fun) {
  if (!(array instanceof Array) || typeof fun !== 'function') {
    return array;
  }
  const result: any = [];
  if (array.length > 0) {
    result.push(array[0]);
  }
  for (let i = 1; i < array.length; i++) {
    const source = array[i];
    let start = 0;
    let old;
    let end = result.length - 1;
    if (fun(source, result[0]) < 0) {
      result.splice(0, 0, source);
    } else if (fun(source, result[result.length - 1]) > 0) {
      result.splice(result.length, 0, source);
    } else {
      let center = Math.ceil((start + end) / 2);
      while (old != center) {
        old = center;
        center = Math.ceil((start + end) / 2);
        const r = fun(source, result[center]);
        if (r >= 0) {
          start = center;
        } else {
          end = center;
        }
      }
      result.splice(start + 1, 0, source);
    }
  }
  return result;
}

/**
 *从0开始，在二维数组中找最大值和最小值。
 * @param {*} arrays
 */
export function getValueRange(arrays) {
  let minValue = 0;
  let maxValue = 0;
  let tempMin = 0;
  let tempMax = 0;
  let validate = false;
  for (let i = 0; i < arrays.length; i++) {
    if (arrays[i] instanceof Array) for (let j = 0; j < arrays[i].length; j++) {
      const v = arrays[i][j];
      if (!validate && !isNaN(v) && v != null) {
        validate = true;
      }
      tempMin = Math.min(minValue, v);
      if (!isNaN(tempMin)) {
        minValue = tempMin;
      }
      tempMax = Math.max(maxValue, v);
      if (!isNaN(tempMax)) {
        maxValue = tempMax;
      }
    }
  }
  return { min: minValue, max: maxValue, validate };
}

export function getValueRangeFromArray(values: Array<number>): ValueRange {
  const result: any = { validate: false };
  let i = 0;
  let value;
  if (values instanceof Array) {
    for (; i < values.length; i++) {
      value = convertToNum(values[i]);
      if (isNum(value)) {
        result.min = value;
        result.max = value;
        result.validate = true;
        i += 1;
        break;
      }
    }
  }
  if (result.validate) {
    for (; i < values.length; i++) {
      value = convertToNum(values[i]);
      if (value > result.max) {
        result.max = value;
      } else if (value < result.min) {
        result.min = value;
      }
    }
  }
  return result;
}

export function getRangeFromRangArray(array: Array<ValueRange>): ValueRange {
  let result: any = { validate: false };
  let i = 0;
  for (; i < array.length; i++) {
    const range = array[i];
    if (isNum(range?.max) && isNum(range?.min)) {
      result = { ...range, validate: true };
      break;
    }
  }
  for (; i < array.length; i++) {
    const range: any = array[i];
    if (range) {
      result.max = getMax(result.max, range.min, range.max);
      result.min = getMin(result.min, range.min, range.max);
    }
  }
  return result;
}

const TRIM =  ''.trim
  || function () {
    return this.replace(/^\s\s*/, '').replace(/\s\s*$/, '');
  };

export function trim(str): string | undefined {
  if (isString(str)) {
    return TRIM.call(str);
  }
}

const EMPTY_REG = /\s/;
export function isNum(something) {
  const type = typeof something;
  if (type === 'number' && !isNaN(something) && something !== Infinity) {
    return true;
  }
  if (type === 'string') {
    const value = trim(something);
    if (value.length > 0 && !isNaN(something) && !EMPTY_REG.test(something)) {
      return true;
    }
  }
  return false;
}

const PERCENT_REG = /^-?(\d)+(.)?\d*%$/;
export function isPercent(something) {
  if (typeof something === 'string') {
    return PERCENT_REG.test(something);
  }
  return false;
}

function isBasicType(type) {
  return type === 'undefined' || type === 'number' || type === 'function' || type === 'string' || type === 'boolean';
}

export function isString(obj: any) {
  return typeof obj === 'string';
}

export function clone(obj, deep = true) {
  if (!obj) {
    return obj;
  }
  const type = typeof obj;
  if (obj instanceof Array) {
    const array: any = [];
    if (!deep) {
      return obj.concat();
    }
    for (let i = 0; i < obj.length; i++) {
      const item = clone(obj[i], deep);
      array.push(item);
    }

    return array;
  }
  if (isBasicType(type)) {
    return obj;
  }
  const result = {};
  for (const id of Object.keys(obj)) {
    if (hasOwnProperty.call(obj, id)) {
      if (deep) {
        result[id] = clone(obj[id], deep);
      } else {
        result[id] = obj[id];
      }
    }
  }
  return result;
}

/**
 * 深拷贝，用于生成配置快照。与 clone 的区别：
 * - 支持循环引用；同一引用只拷贝一次，保持引用同一性
 * - Date / RegExp / Map / Set / TypedArray 按类型复制，其余对象保留原型
 * - 函数与基础类型按原值返回
 * @param obj 待拷贝对象
 * @param seen 已访问对象的映射，外部调用无需传入
 */
export function cloneDeep(obj: any, seen?: Map<any, any>): any {
  if (!obj || isBasicType(typeof obj)) {
    return obj;
  }
  const visited = seen || new Map<any, any>();
  if (visited.has(obj)) {
    return visited.get(obj);
  }
  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }
  if (obj instanceof RegExp) {
    return new RegExp(obj.source, obj.flags);
  }
  if (typeof Map !== 'undefined' && obj instanceof Map) {
    const map = new Map();
    visited.set(obj, map);
    obj.forEach((value, key) => {
      map.set(cloneDeep(key, visited), cloneDeep(value, visited));
    });
    return map;
  }
  if (typeof Set !== 'undefined' && obj instanceof Set) {
    const set = new Set();
    visited.set(obj, set);
    obj.forEach((value) => {
      set.add(cloneDeep(value, visited));
    });
    return set;
  }
  if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView(obj)) {
    // DataView 没有 slice，按原引用返回
    const view: any = obj;
    return typeof view.slice === 'function' ? view.slice() : obj;
  }
  const result: any = obj instanceof Array ? [] : Object.create(Object.getPrototypeOf(obj));
  visited.set(obj, result);
  Object.keys(obj).forEach((id) => {
    if (hasOwnProperty.call(obj, id)) {
      result[id] = cloneDeep(obj[id], visited);
    }
  });
  return result;
}

export function assign(...args) {
  let source;
  let target;
  const [arg0, arg1] = args;
  if (args.length == 1) {
    target = null;
    source = arg0;
  } else if (args.length == 2) {
    target = arg0;
    source = arg1;
  } else if (args.length > 2) {
    target = arg0;
    for (let i = 1; i < args.length - 1; i++) {
      target = assign(target, args[i]);
    }
    source = args[args.length - 1];
  }
  if (target == null && source != null) {
    target = source; // clone(source);
  } else if (target != null && source != null) {
    const type = typeof source;
    if (isBasicType(type)) {
      target = source;
    } else if (source instanceof Array) {
      const temp: any = [];
      for (let i = 0; i < source.length; i++) {
        const item = source[i];
        temp.push(assign(item));
      }
      return temp;
    } else {
      for (const key of Object.keys(source)) {
        if (hasOwnProperty.call(source, key) || source.key) {
          target[key] = assign(target[key], source[key]);
        }
      }
    }
  }
  return target;
}

/**
 * 新的assign
 * 在旧函数的基础上，调整以下：
 * - 合并目标为空时，不会直接将源对象直接赋值过去，从而避免污染除目标对象外的源对象
 */
export function assignEx(...args) {
  let source;
  let target;
  const [arg0, arg1] = args;
  if (args.length == 1) {
    target = null;
    source = arg0;
  } else if (args.length == 2) {
    target = arg0;
    source = arg1;
  } else if (args.length > 2) {
    target = arg0;
    for (let i = 1; i < args.length - 1; i++) {
      target = assignEx(target, args[i]);
    }
    source = args[args.length - 1];
  }
  if (target == null && source != null) {
    target = clone(source, true);
  } else if (target != null && source != null) {
    const type = typeof source;
    if (isBasicType(type)) {
      target = source;
    } else if (source instanceof Array) {
      const temp: any = [];
      for (let i = 0; i < source.length; i++) {
        const item = source[i];
        temp.push(assignEx(item));
      }
      return temp;
    } else {
      for (const key of Object.keys(source)) {
        if (hasOwnProperty.call(source, key) || source.key) {
          target[key] = assignEx(target[key], source[key]);
        }
      }
    }
  }
  return target;
}

/**
 * 宽/高的百分比转数值，便于计算 width、top、left等
 * @param {*} all 基础值
 * @param {*} percent 百分比
 * @param {*} defaultValue 默认值
 */
export function convertPercent(all, percent, defaultValue: any = undefined) {
  if (isNum(percent)) {
    if (isString(percent)) {
      return convertToNum(percent);
    }
    return percent;
  }
  if (isPercent(percent)) {
    const result =  (all * parseFloat(percent)) / 100;
    if (isNum(result)) {
      return result;
    }
  }
  return defaultValue;
}

/**
 * 百分比转数浮点数
 * @param {*} percent 百分比
 */
export function percentToFloat(percent) {
  if (typeof percent === 'number') {
    return percent;
  }
  if (isPercent(percent)) {
    return parseFloat(percent) / 100;
  }
}

/**
 * 如果是数字的字符串，则转成浮点数，如果是数字则直接返回，其他返回undefined
 * @param str
 */
export function convertToNum(textStr, defaultValue: any = undefined) {
  const type = typeof textStr;
  let str = textStr;
  if (type == 'string') {
    str = trim(str);
    if (str.length > 0) {
      return parseFloat(str);
    }
  } else if (type == 'number' && !isNaN(str)) {
    return str;
  }
  return defaultValue;
}

/**
 * 合并矩形
 * @param rect1
 * @param rect2
 */
export function unionRect(rect1, rect2) {
  return mergeRect(rect1, rect2);
}

/**
 * 合并矩形
 * @param rect1
 * @param rect2
 */
export function equalRect(rect1, rect2) {
  if (equal(rect1, rect2)) {
    return true;
  }
  if (validateRect(rect1) && validateRect(rect2)) {
    return rect1.x === rect2.x && rect1.y === rect2.y && rect1.width === rect2.width && rect1.height === rect2.height;
  }
  return false;
}

export function getMin(...args) {
  if (args.length > 0) {
    let minValue;
    args.forEach((element) => {
      const value = parseFloat(element);
      minValue = !isNaN(value) && (value < minValue || minValue == null) ? value : minValue;
    });
    return minValue;
  }
}

export function getMax(...args) {
  if (args.length > 0) {
    let maxValue;
    args.forEach((element) => {
      const value = parseFloat(element);
      maxValue = !isNaN(value) && (value > maxValue || maxValue == null) ? value : maxValue;
    });
    return maxValue;
  }
}

/**
 * 按照array对象元素的某一个属性key进行排序
 */
export function compare(key, sortType = 'ascend') {
  return function (obj1, obj2) {
    if (sortType === 'ascend') {
      return obj1[key] - obj2[key]; // 升序
    }
    if (sortType === 'descend') {
      return obj2[key] - obj1[key]; // 降序
    }
  };
}
export function quicklyForEach(obj, fun) {
  if (obj && typeof fun === 'function') {
    for (let i = 0; i < obj.length; i++) {
      const item = obj[i];
      fun(item, i, obj);
    }
  }
}


export function simpleFilter(
  obj,
  fun: (item: any, index: number) => any,
) {
  const result: Array<any> = [];
  quicklyForEach(obj, (item, index) => {
    const ele = fun(item, index);
    if (ele != null) {
      result.push(ele);
    }
  });
  return result;
}

export function checkPoint(point: PrimitivePoint) {
  return point?.x != null && point?.y != null && !isNaN(point.x) && !isNaN(point.y);
}

export function comparePoint(p1: PrimitivePoint, p2: PrimitivePoint) {
  if (checkPoint(p1) && checkPoint(p2)) {
    if (equal(p1.x, p2.x) && equal(p1.y, p2.y)) {
      return true;
    }
  }
  return false;
}

export function getPointsFromRect(rect) {
  const result: any = [];
  if (rect) {
    const lt = { x: rect.x, y: rect.y };
    const rt = { x: rect.x + rect.width, y: rect.y };
    const lb = { x: rect.x, y: rect.y + rect.height };
    const rb = { x: rect.x + rect.width, y: rect.y + rect.height };
    checkPoint(lt) && result.push(lt);
    checkPoint(rt) && result.push(rt);
    checkPoint(lb) && result.push(lb);
    checkPoint(rb) && result.push(rb);
  }
  return result;
}

/**
 * 十六进制color值转化为RGBA
 */
export function hex2Rgba(color, alpha = 0.1) {
  const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
  // 调用方（visualMap 分色 / 渐变兜底）可能传入 undefined
  // 原实现会直接执行 color.toLowerCase() 抛 TypeError
  if (color === null || color === undefined || color === '') {
    return color;
  }
  let sColor = String(color).toLowerCase();
  if (sColor && reg.test(sColor)) {
    if (sColor.length === 4) {
      let sColorNew = '#';
      for (let i = 1; i < 4; i += 1) {
        sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1));
      }
      sColor = sColorNew;
    }
    const sColorChange: any = [];
    for (let i = 1; i < 7; i += 2) {
      sColorChange.push(parseInt(`0x${sColor.slice(i, i + 2)}`, 16));
    }
    return `rgba(${sColorChange.join(',')}, ${alpha})`;
  }
  return sColor;
}

/**
 * RGBA转化为十六进制color
 */
export function rgba2Hex(rgba) {
  const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
  if (/^(rgba|RGBA)/.test(rgba)) {
    const aColor = rgba.replace(/(?:\(|\)|rgba|RGBA)*/g, '').split(',');
    let strHex = '#';
    for (let i = 0; i < aColor.length - 1; i++) {
      let hex = Number(aColor[i]).toString(16);
      if (hex === '0') {
        hex += hex;
      }
      strHex += hex;
    }
    if (strHex.length !== 7) {
      strHex = rgba;
    }
    return strHex;
  }
  if (reg.test(rgba)) {
    const aNum = rgba.replace(/#/, '').split('');
    if (aNum.length === 6) {
      return rgba;
    }
    if (aNum.length === 3) {
      let numHex = '#';
      for (let i = 0; i < aNum.length; i += 1) {
        numHex += aNum[i] + aNum[i];
      }
      return numHex;
    }
  } else {
    return rgba;
  }
}

export function throttle(func, wait, mustRun) {
  let timeout;
  let startTime = new Date().getTime();

  return function cb(...args) {
    const context = this;
    const curTime = new Date().getTime();

    clearTimeout(timeout);
    // 如果达到了规定的触发时间间隔，触发 handler
    if (curTime - startTime >= mustRun) {
      func.apply(context, args);
      startTime = curTime;
      // 没达到触发间隔，重新设定定时器
    } else {
      timeout = setTimeout(func, wait);
    }
  };
}

export function cloneArray<T = any>(obj: Array<T>): Array<T> {
  if (obj instanceof Array) {
    return obj.concat();
  }
  return [];
}

export function dataURLToBlob(dataUrl) {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length - 1;
  const u8arr = new Uint8Array(n);
  while (n) {
    u8arr[n] = bstr.charCodeAt(n);
    n = n - 1;
  }
  return new Blob([u8arr], {
    type: mime,
  });
}

export function getBrowserInfo() {
  const { userAgent } = navigator; // 取得浏览器的userAgent字符串
  const isOpera = userAgent.indexOf('Opera') > -1; // 判断是否Opera浏览器
  const isIE = userAgent.indexOf('compatible') > -1 && userAgent.indexOf('MSIE') > -1 && !isOpera; // 判断是否IE浏览器
  const isEdge = userAgent.indexOf('Edge') > -1; // 判断是否IE的Edge浏览器
  const isFF = userAgent.indexOf('Firefox') > -1; // 判断是否Firefox浏览器
  const isSafari = userAgent.indexOf('Safari') > -1 && userAgent.indexOf('Chrome') == -1; // 判断是否Safari浏览器
  const isChrome = userAgent.indexOf('Chrome') > -1 && userAgent.indexOf('Safari') > -1; // 判断Chrome浏览器
  if (isIE) {
    const reIE = new RegExp('MSIE (\\d+\\.\\d+);');
    reIE.test(userAgent);
    const fIEVersion = parseFloat(RegExp.$1);
    if (fIEVersion == 7) {
      return 'IE7';
    }
    if (fIEVersion == 8) {
      return 'IE8';
    }
    if (fIEVersion == 9) {
      return 'IE9';
    }
    if (fIEVersion == 10) {
      return 'IE10';
    }
    if (fIEVersion == 11) {
      return 'IE11';
    }
    // IE版本过低
    return 'IE';
  }
  if (isOpera) {
    return 'Opera';
  }
  if (isEdge) {
    return 'Edge';
  }
  if (isFF) {
    return 'FF';
  }
  if (isSafari) {
    return 'Safari';
  }
  if (isChrome) {
    return 'Chrome';
  }
}

// IE浏览器图片保存本地
export function openImagInIE(imgURL) {
  const oPop = window.open();
  if (oPop) {
    oPop.document.write(`<img src="${imgURL}" />`);
  }
}

export function deleteMapProperty(map) {
  if (map && typeof map === 'object') {
    for (const key of Object.keys(map)) {
      if (hasOwnProperty.call(map, key)) {
        // eslint-disable-next-line no-param-reassign
        delete map[key];
      }
    }
  }
}
/**
 * var zipped = _.zip(['fred', 'barney'], [30, 40], [true, false]);
 * => [['fred', 30, true], ['barney', 40, false]]
 * @param target
 * @param arrs
 */
export function zip(target, ...arrs) {
  return target.map((item, index) => [...arrs.map(arr => arr?.[index] || item)]);
}

export function unzip(arrs) {
  return arrs.reduce((acc, arr) => {
    arr.forEach((item, index) => {
      acc[index] = acc[index] || [];
      acc[index].push(item);
    });
    return acc;
  }, []);
}
/**
 * _.zipWith([1, 2], [10, 20], [100, 200], function(a, b, c) {
 *  return a + b + c;
 *  });
 *  => [111, 222]
 * @param target
 * @param arrs
 */
export function zipWith(target, ...arrs) {
  const iteratee = arrs.pop();
  return target.map((item, index) => [item, ...arrs.map(arr => arr[index])]).map(group => iteratee(...group));
}

export function unzipWith(arrs, iteratee) {
  // 使用唯一标记，避免`!result`的假值误判
  const FIRST_FLAG = Symbol();
  return arrs
    .reduce((acc, arr) => {
      arr.forEach((item, index) => {
        acc[index] = acc[index] || [];
        acc[index].push(item);
      });
      return acc;
    }, [])
    .map(
      group => group.reduce((
        result,
        cur, index, all,
      ) => (result === FIRST_FLAG ? cur : iteratee(result, cur, index, all))),
      FIRST_FLAG,
    );
}

export function sumArray(arrs, needAcc = true) {
  let sum = 0;
  if (needAcc) {
    arrs.forEach((val) => {
      sum = accAdd(val || 0, sum);
    });
  } else {
    arrs.forEach((val) => {
      sum += val || 0;
    });
  }
  return sum;
}

export function isFun(obj) {
  return typeof obj === 'function';
}

export function quicklyFindInArray(array, fun) {
  if (isFun(fun) && array instanceof Array) {
    for (let i = 0; i < array.length; i++) {
      const result = fun(array[i], i);
      if (typeof result !== 'undefined') {
        return result;
      }
    }
  }
}

export function quicklyFindReverseInArray(array, fun) {
  if (isFun(fun) && array instanceof Array) {
    for (let i = array.length - 1; i >= 0; i--) {
      const result = fun(array[i], i);
      if (typeof result !== 'undefined') {
        return result;
      }
    }
  }
}

export function classify<T>(arr: T[], fun: (ele: T, index: number) => boolean): {
  selected: T[];
  unSelected: T[];
} {
  const selected: T[] = [];
  const unSelected: T[] = [];
  quicklyForEach(arr, (ele, index) => {
    const r = fun(ele, index);
    if (r) {
      selected.push(ele);
    } else {
      unSelected.push(ele);
    }
  });
  return { selected, unSelected };
}


export function simpleIndexOf(array, obj) {
  const result = quicklyFindInArray(array, (item, i) => {
    if (item == obj) {
      return i;
    }
  });
  return result >= 0 ? result : -1;
}

// 缺少则添加
export function addIfAbsent(array, obj) {
  if (array instanceof Array && simpleIndexOf(array, obj) < 0) {
    array.push(obj);
    return true;
  }
  return false;
}

// 将from数组插到to数组的index之前
export function putArrayToArrayAndCreate(to: Array<any>, from: Array<any>, index) {
  if (to instanceof Array && from instanceof Array) {
    if (!isNum(index) || index < 0) {
      return from.concat(to);
    }
    if (index >= to.length) {
      return to.concat(from);
    }
    const head = to.slice(0, index);
    const tail = to.slice(index, to.length);
    return head.concat(from).concat(tail);
  }
  return to.concat();
}

export function getIndexRangeFromPercent(size: number, startPercent: number, endPercent: number) {
  const startIndex = Math.round((size - 1) * startPercent);
  const endIndex = Math.round((size - 1) * endPercent);
  return { startIndex, endIndex };
}

export function getRectCenter(rect: any): { x: number; y: number } | null {
  if (validateRect(rect)) {
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }
  return null;
}

export function createRectFromCenter(center: PrimitivePoint, size: RectSize) {
  if (checkPoint(center) && checkSize(size)) {
    return {
      x: center.x - size.width / 2,
      y: center.y - size.height / 2,
      width: size.width,
      height: size.height,
    };
  }
}

export function getPointProjectionInLine(
  point: PrimitivePoint,
  p1: PrimitivePoint,
  p2: PrimitivePoint,
): PrimitivePoint {
  // y = kx + a;
  // y = -x/k + b
  // result = {x: (b- a)*k*k/(k+1), y: (b- a)*k*k*k/(k+1) + a  }
  if (p1.x == p2.x) {
    if (p1.y == p2.y) {
      return { ...p2 };
    }
    return { x: p1.x, y: point.y };
  }
  if (p1.y == p2.y) {
    return { x: point.x, y: p1.y };
  }
  // 分母
  const denominator = p2.x - p1.x;
  // 分子
  const numerator = p2.y - p1.y;

  const k = numerator / denominator;
  const a = (p2.x * p1.y - p1.x * p2.y) / denominator;
  const b = point.y + point.x / k;
  const x = (b - a) / (k + 1 / k);
  const y = x * k + a;
  const result = { x, y };
  return result;
}

export function getMarkLineFromRect(
  rect: Rect,
  point: PrimitivePoint,
  flag: 'horizontal' | 'vertical' = 'horizontal',
): [PrimitivePoint, PrimitivePoint] | undefined {
  if (checkPoint(point) && validateRect(rect)) {
    let start;
    let end;
    if (flag === 'vertical') {
      start = {
        x: point.x,
        y: rect.y,
      };
      end =  {
        x: point.x,
        y: rect.y + rect.height,
      };
    } else {
      start = {
        x: rect.x,
        y: point.y,
      };
      end = {
        x: rect.x + rect.width,
        y: point.y,
      };
    }
    const center = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    if (isInRect(rect, center.x, center.y)) {
      return [start, end];
    }
  }
}


/**
 * 求一元二次方程的根
 * @param a 二次项系数
 * @param b 一次项系数
 * @param c 常数项
 */
export function quadraticEquation(a: number, b: number, c: number) {
  const bSquare = b * b;
  const det = bSquare - 4 * a * c;
  if (det < 0) {
    // 无实数解
    return [];
  }
  if (det == 0) {
    // 有一个实根
    return [(-a * b) / 2];
  }
  // 有两个实根
  const detSqrt = Math.sqrt(det);
  return [(-b - detSqrt) / (2 * a), (-b + detSqrt) / (2 * a)];
}

/**
 * // 求直线和圆的交点
 * @param line
 * @param circle
 */
export function lineIntersectCircle(
  line: [{ x: number; y: number }, { x: number; y: number }],
  circle: { radius: number; x: number; y: number },
) {
  const p1 = line[0];
  const p2 = line[1];

  // 分母
  const denominator = p2.x - p1.x;
  // 分子
  const numerator = p2.y - p1.y;
  if (denominator != 0) {
    // 直线方程 y = kx+d
    // 联立圆方程 (k^2+1)x^2+2*(km-x0)x+m^2-r^2
    const k = numerator / denominator;
    const d = (p1.x * p2.y - p2.x * p1.y) / (p1.x - p2.x);
    const m = d - circle.y;
    const a = k ** 2 + 1;
    const b = 2 * (k * m - circle.x);
    const c = m ** 2 - circle.radius ** 2;
    const res = quadraticEquation(a, b, c);
    return res.map(value => ({ x: value, y: k * value + d }));
  }
  // 直线方程 x= d;
  // 联立圆方程 y^2 - 2*y*y0+ y0^2 + (d-x0)^2-r^2
  const d = p2.x;
  const a = 1;
  const b = -2 * circle.y;
  const c = circle.y ** 2 + (d - circle.x) ** 2 - circle.radius ** 2;
  const res = quadraticEquation(a, b, c);
  return res.map(y => ({ x: d, y }));
}

export function getNumberFromOneHex(str) {
  switch (str) {
    case 'f':
      return 15;
    case 'e':
      return 14;
    case 'd':
      return 13;
    case 'c':
      return 12;
    case 'b':
      return 11;
    case 'a':
      return 10;
    case 'F':
      return 15;
    case 'E':
      return 14;
    case 'D':
      return 13;
    case 'C':
      return 12;
    case 'B':
      return 11;
    case 'A':
      return 10;

    case '0':
      return 0;
    case '1':
      return 1;
    case '2':
      return 2;
    case '3':
      return 3;
    case '4':
      return 4;
    case '5':
      return 5;
    case '6':
      return 6;
    case '7':
      return 7;
    case '8':
      return 8;
    case '9':
      return 9;
  }
}

const reg = /^#([0-9a-fA-f]{6})$/;
const rgb = /^rgba?\s*\(\s*\d+(,\s*\d+){2}(,\d+\.\d+)?\s*\)$/i;
export function getHexColor(textStr: string) {
  let newColor: string;
  let str = textStr;
  if (typeof str === 'string') {
    str = trim(str);
    if (!reg.test(str)) {
      newColor = transColor(str);
      if (!newColor) {
        if (rgb.test(str)) {
          // eslint-disable-next-line prefer-destructuring
          str = str.split('(')[1].split(')')[0];
          const array = str.split(',');
          const values: Array<number> = array.splice(0, 3).map((num) => {
            let value: number = convertToNum(trim(num));
            if (value > 255) {
              value = 255;
            } else if (value < 0) {
              value = 0;
            }
            return value;
          });
          newColor = `#${values
            .map((value: number) => {
              let text = value.toString(16);
              if (text.length === 1) {
                text = `0${text}`;
              }
              return text;
            })
            .join('')}`;
        }
      }
    } else {
      newColor = str;
    }
    if (newColor) {
      return newColor;
    }
  }
}

export function getUseableColor(colorArray: string[]): string[] {
  const result = [];
  colorArray?.forEach?.((color: string) => {
    const newColor = getHexColor(color);
    if (newColor) {
      result.push(newColor);
    }
  });
  return result;
}

export function getColorFromArray(colorArray: string[], percent: number, defaultColor = null) {
  let resultColor = defaultColor;
  const newArray = getUseableColor(colorArray);
  let percentValue = percent;
  if (percentValue < 0) {
    percentValue = 0;
  } else if (percentValue > 1) {
    percentValue = 1;
  }

  if (newArray.length > 1 && isNum(percent)) {
    const indexSize = newArray.length - 1;
    let startIndex = Math.floor(indexSize * percent);
    if (startIndex === indexSize) {
      startIndex = startIndex - 1;
    }
    const endIndex = startIndex + 1;
    const startColor = newArray[startIndex];
    const endColor = newArray[endIndex];
    const startPercent = startIndex / indexSize;
    const endPercent = endIndex / indexSize;
    const indexPercent = getPercentFromRange({ min: startPercent, max: endPercent }, percent);
    resultColor = getGradientsColor(startColor, endColor, indexPercent);
  } else if (newArray.length === 1) {
    return newArray[0];
  }
  return resultColor;
}

export function compareObjByKeys(source, target, keys: Array<string>) {
  if (!keys || keys.length < 1) {
    return true;
  }
  let sameNum = 0;
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const path = [key];
    if (getByPath(source, path) == getByPath(target, path)) {
      sameNum += 1;
    }
  }
  if (sameNum == keys.length) {
    return true;
  }
  return false;
}

export enum CompareOperate {
  'LT' = 'lt',
  'LTE' = 'lte',
  'GT' = 'gt',
  'GTE' = 'gte',
  'EQ' = 'eq',
  'NE' = 'ne',
  'NEQ' = 'neq',
}

export function operateCompare(num1, operate: CompareOperate, number2) {
  switch (operate) {
    case CompareOperate.LT:
      return num1 < number2;
    case CompareOperate.LTE:
      return num1 <= number2;
    case CompareOperate.GT:
      return num1 > number2;
    case CompareOperate.GTE:
      return num1 >= number2;
    case CompareOperate.EQ:
      return num1 == number2;
    case CompareOperate.NE:
      return num1 != number2;
    case CompareOperate.NEQ:
      return num1 != number2;
  }
}

export function getPointProjectFromRect(
  point: PrimitivePoint,
  rect: Rect,
): { top: PrimitivePoint; right: PrimitivePoint; bottom: PrimitivePoint; left: PrimitivePoint } | undefined {
  if (validateRect(rect)) {
    return {
      top: { x: point.x, y: rect.y },
      right: { x: rect.x + rect.width, y: point.y },
      bottom: { x: point.x, y: rect.y + rect.height },
      left: { x: rect.x, y: point.y },
    };
  }
  return;
}

/**
 * 将点现在矩形内
 * @param rect
 * @param point
 * @returns
 */
export function limitPointInRect(rect: Rect, point: PrimitivePoint) {
  if (validateRect(rect) && checkPoint(point)) {
    let x = point.x;
    let y = point.y;
    if (point.x < rect.x) {
      // 在矩形左边
      x = rect.x;
    } else if (point.x > rect.x + rect.width) {
      // 在矩形右边
      x = rect.x + rect.width;
    }

    if (point.y < rect.y) {
      // 在矩形上边
      y = rect.y;
    } else if (point.y > rect.y + rect.height) {
      // 在矩形下边
      y = rect.y + rect.height;
    }
    return { x, y };
  }
  return point;
}


export function normalValue(value) {
  if (isNum(value)) {
    if (value > 0) return 1;
    if (value < 0) return -1;
    return value;
  }
}

export function getXYFromMouseEvent(event) {
  const x = event.offsetX || event.layerX;
  const y = event.offsetY || event.layerY;
  return { x, y };
}

const removeFunName1 = 'remove';
const removeFunName2 = 'removeNode';
export function removeDom(dom: HTMLElement, parentNode?: HTMLElement) {
  // ie 没有remove方法，有removeNode方法
  let funName;
  if (dom instanceof HTMLElement) {
    if (isFun(dom[removeFunName1])) {
      funName = removeFunName1;
    } else if (isFun(dom[removeFunName2])) {
      funName = removeFunName2;
    }
    if (funName) {
      dom[funName]();
    } else {
      const parent = parentNode || dom.parentNode;
      if (parent instanceof HTMLElement) {
        if (isFun(parent.removeChild)) {
          parent.removeChild(dom);
        }
      }
    }
  }
}

export function validateValue(min: number | null, max: number | null, value: number): number | null {
  if (min <= value) {
    if (equal(max, null)) {
      return value;
    }
    if (max >= value) {
      return value;
    }
    if (max < value) {
      return max;
    }
  } else if (max >= value) {
    if (equal(min, null)) {
      return value;
    }
    if (min <= value) {
      return value;
    }
    if (min > value) {
      return min;
    }
  }
  return null;
}

export function getNumbersFromColor(str: string) {
  if (/^#[0-9a-zA-Z]{6}/.test(str)) {
    const array = [str.substr(1, 2), str.substr(3, 2), str.substr(5, 2)];
    const values = array.map(f => (getNumberFromOneHex(f[0]) as number) * 16 + (getNumberFromOneHex(f[1]) as number));
    return values;
  }
}

export function getGradientsColor(start, end, percent) {
  let finalPercent = percent;
  if (!isNum(finalPercent)) {
    finalPercent = 1;
  }
  finalPercent = convertToNum(finalPercent);
  if (finalPercent > 1) {
    finalPercent = 1;
  } else if (finalPercent < 0) {
    finalPercent = 0;
  }
  const startHexColor = getHexColor(start);
  const endHexColor = getHexColor(end);
  if (startHexColor && endHexColor) {
    const startValues = getNumbersFromColor(startHexColor);
    const endValues = getNumbersFromColor(endHexColor);
    if (startValues && endValues) {
      const result = new Array(3);
      for (let i = 0; i < 3; i++) {
        result[i] = Math.ceil(startValues[i] + (endValues[i] - startValues[i]) * finalPercent);
      }
      const gradientsColor = `#${result
        .map((value) => {
          let text = value.toString(16);
          if (text.length === 1) {
            text = `0${text}`;
          }
          return text;
        })
        .join('')}`;
      return gradientsColor;
    }
  }
}

export function getPercentFromRange(range: ValueRange, value: number): number {
  if (range) {
    const percent = (value - range.min) / (range.max - range.min);
    if (isNum(percent)) {
      return percent;
    }
  }
}

export function getValueFromRange(range: ValueRange, percent: number): number {
  if (range && isNum(range.min) && isNum(range.max)) {
    const v = (range.max - range.min) * percent + range.min;
    if (isNum(v)) {
      return v;
    }
  }
}

export function getPow(val: number) {
  let value = Math.abs(val);
  let pow = 0;
  if (value > 10) {
    while (value > 10) {
      pow += 1;
      value = value / 10;
    }
  } else if (value <= 1 && value !== 0) {
    while (value <= 1 && value !== 0) {
      value = value * 10;
      pow -= 1;
    }
  }
  return pow;
}

export function isInPolygon(points, curPoint) {
  let oddNodes = false;
  points.forEach((pointInfoList) => {
    let i = 0;
    let j = pointInfoList.length - 1;
    const len = pointInfoList.length;
    for (; i < len; i++) {
      if (
        (pointInfoList[i].y < curPoint.y && pointInfoList[j].y >= curPoint.y)
        || (pointInfoList[j].y < curPoint.y && pointInfoList[i].y >= curPoint.y)
      ) {
        if (
          pointInfoList[i].x
            + ((curPoint.y - pointInfoList[i].y) / (pointInfoList[j].y - pointInfoList[i].y))
              * (pointInfoList[j].x - pointInfoList[i].x)
          < curPoint.x
        ) oddNodes = !oddNodes;
      }
      j = i;
    }
  });
  return oddNodes;
}

type LabelColor = { label?: string; color?: string };
export function getLabelAndColor(obj: string | number | LabelColor): LabelColor {
  const t = typeof obj;
  let result = {} as LabelColor;
  if (t === 'string') {
    result.label = obj as string;
  } else if (t == 'number') {
    result.label = `${obj}`;
  } else if (obj) {
    result = obj as any;
  }
  return result;
}

interface IFormatterParam {
  // Param name list for mapping `a`, `b`, `c`, `d`
  $vars: string[];
  [key: string]: any;
}

export function formatLabel(templateLiterals: string, paramsList: IFormatterParam): string {
  const TPL_VAR_ALIAS = ['a', 'b', 'c', 'd'];
  const $vars = paramsList.$vars || [];
  // 只匹配原模板，避免把数据中的占位符或 $& 等内容再次解析。
  return templateLiterals.replace(/\{([a-d])\}/g, (token, alias: string) => {
    const key = $vars[TPL_VAR_ALIAS.indexOf(alias)];
    return key === undefined || paramsList[key] === undefined ? token : String(paramsList[key]);
  });
}

export function getPointFromRect(rect: Rect): Array<PrimitivePoint> {
  let points = [];
  if (validateRect(rect)) {
    const leftTop = { x: rect.x, y: rect.y };
    const rightTop = { x: rect.x + rect.width, y: rect.y };
    const rightBottom = { x: rect.x + rect.width, y: rect.y + rect.height };
    const leftBottom = { x: rect.x, y: rect.y + rect.height };
    points = [leftTop, rightTop, rightBottom, leftBottom];
  }
  return points;
}

export function getPointMapFromRect(rect: Rect): {
  leftTop: PrimitivePoint;
  rightTop: PrimitivePoint;
  rightBottom: PrimitivePoint;
  leftBottom: PrimitivePoint
} | undefined {
  if (validateRect(rect)) {
    const leftTop = { x: rect.x, y: rect.y };
    const rightTop = { x: rect.x + rect.width, y: rect.y };
    const rightBottom = { x: rect.x + rect.width, y: rect.y + rect.height };
    const leftBottom = { x: rect.x, y: rect.y + rect.height };
    return { leftTop, rightTop, rightBottom, leftBottom };
  }
}
/**
 * 根据输入色生成基于纯白或纯黑的渐变色
 * 由于只有一个基准颜色，且未接入T7，故用纯黑或纯白来制造颜色区间
 * 颜色取色区间在[0.x, 1] 取，避免取到太浅太深的颜色
 * @param color 输入色
 * @param percent 百分比，0~1
 * @param isDark 是否深色模式
 * @returns
 */
export function getColorGradation(color: string, percent: number, isDark = false) {
  const start = isDark ? '#000000' : '#ffffff';
  const range = isDark ? [0.3, 1] : [0.2, 1];
  const scale = percent * (range[1] - range[0]) + range[0];
  return getColorFromArray([start, color], scale);
}

export function moveRectCenter(theRect: Rect, newCenter: PrimitivePoint): boolean {
  const rect = theRect;
  if (validateRect(rect) && checkPoint(newCenter)) {
    rect.x = newCenter.x - (rect.width / 2);
    rect.y = newCenter.y - (rect.height / 2);
    return true;
  }
  return false;
};

/**
 * 分解因数
 * @param num
 */
export function getNumFactor(num) {
  const result = [];
  for (let i = 1; i <= num; i++) {   // 检查余数是否为0   // 若余数为0,将当前i压入factors中
    if (num % i === 0) {
      result.push(i);
    }
  }
  return result;
}

export function checkSize(size: RectSize) {
  if (size) {
    return isNum(size.width) && isNum(size.height);
  }
  return false;
}

export function getKeepScale(beKeep: RectSize, outerSize: RectSize, keepMax = false): RectSize {
  if (checkSize(beKeep) && checkSize(outerSize)) {
    if (beKeep.width != 0 && beKeep.height != 0 && outerSize.width != 0 && outerSize.height != 0) {
      const sizeKeepHeight = { height: outerSize.height, width: outerSize.height * beKeep.width / beKeep.height };
      if (sizeKeepHeight.width <= outerSize.width && !keepMax) {
        return sizeKeepHeight;
      }
      const sizeKeepWidth =  { height: outerSize.width * beKeep.height / beKeep.width, width: outerSize.width };
      return sizeKeepWidth;
    }
  }
}

export function hasProperty(obj, key) {
  if (obj) {
    return hasOwnProperty.call(obj, key);
  }
  return false;
}

export function isUndefined(obj: any) {
  return typeof obj === 'undefined';
}

export function isNoneValue(obj: any) {
  return typeof obj === 'undefined' || obj === null;
}

export function isConstructor(fn: any): fn is new (...args: any[]) => any {
  return typeof fn === 'function' && !!fn.prototype;
}

/**
 * r1 = {x: -563, y: 0, width: 1200, height: 800};
 * r2 = {x: 1504, y: 236, width: 144, height: 144}
 * @param rect1
 * @param rect2
 * @returns
 */
export function getCommonRect(rect1: Rect, rect2: Rect): Rect | undefined {
  if (rect1 && isNum(rect1.x) && isNum(rect1.y) && rect1.width > 0 && rect1.height > 0
  && rect2 && isNum(rect2.x) && isNum(rect2.y) &&  rect2.width > 0 && rect2.height) {
    const x = getMax(rect1.x, rect2.x);
    const y = getMax(rect1.y, rect2.y);
    const rect1RightBottom = { x: rect1.x + rect1.width, y: rect1.y + rect1.height };
    const rect2RightBottom = { x: rect2.x + rect2.width, y: rect2.y + rect2.height };
    const rightBottom = {
      x: getMin(rect1RightBottom.x, rect2RightBottom.x),
      y: getMin(rect1RightBottom.y, rect2RightBottom.y),
    };

    const v = vectorSub(rightBottom, { x, y });
    if (v.x > 0 && v.y > 0) {
      return {
        x,
        y,
        width: v.x,
        height: v.y,
      };
    }
  }
}

/**
 * 判断某点是否在给定直线上
 */
export function checkIfPointInLine(x, y, linePoints): number {
  let start;
  let end;
  for (let i = 0; i <= linePoints.length; i++) {
    const point = linePoints[i % linePoints.length];
    if (checkPoint(point)) {
      if (!start) {
        start = point;
      } else if (!end) {
        end = point;
      }
    }
    const insectDistance = 4;
    let thePoint;
    if (start && end) {
      // 点在直线上投影，{x, y} 和p构成线段的垂线
      const p = getPointProjectionInLine({ x, y }, start, end);
      if (checkPoint(p)) {
        // 点到直线距离
        const dist = distance(p, { x, y });
        if (dist < insectDistance) {
          const vector1 = vector(p, start);
          const vector2 = vector(p, end);
          const direction = vectorDot(vector1, vector2);
          if (direction > 0) {
            // 垂足在线段外
            if (distance(p, start) < insectDistance || distance(p, end) < insectDistance) {
              // x,y靠近线段的两端点
              thePoint = point;
            }
          } else {
            thePoint = point;
          }
        }
      }
    }

    if (!thePoint) {
      if (end) {
        // 处理下一条线段
        start = end;
        end = null;
      }
    } else {
      // 返回点(x, y)所在线段的index索引
      return i;
    }
  }
  // 点(x, y)不在给定直线上
  return -1;
}

/**
 * 给定maxValue和段数，生成坐标轴段数组
 * input: maxValue = 100, segments = 6
 * output: [0, 20, 40, 60, 80, 100]
 * @param maxValue
 * @param segments
 * @returns
 */
export function calculateAxisLine(maxValue, segments) {
  const segmentValue = maxValue / segments;
  const axisArray = [];

  for (let i = 0; i <= segments; i++) {
    axisArray.push(segmentValue * i);
  }

  return axisArray;
}

/**
 * 从一个对象里获取部分属性，创建一个新的对象呢
 * @param obj
 * @param keys
 * @param ignoreNoProperty
 * @returns
 */
export function extractObjByKeys(obj: any, keys: string[], ignoreNoProperty?: boolean) {
  const result = {};
  if (!isNoneValue(obj)) {
    if (ignoreNoProperty) {
      quicklyForEach(keys, (key) => {
        result[key] = obj[key];
      });
    } else {
      quicklyForEach(keys, (key) => {
        if (hasProperty(obj, key)) {
          result[key] = obj[key];
        }
      });
    }
  }

  return result;
}

export function getPxReg() {
  return /^[0-9]*\.?([0-9]+px)$/i;
}

export function getNumberFromPixel(text, defaultValue?: number) {
  if (isPX(text)) {
    const str = text.replace(/(\s)(px)/i, '');
    return convertToNum(str, defaultValue);
  }
  return defaultValue;
}

export function isPX(str) {
  if (isString(str)) {
    if (getPxReg().test(str)) {
      return true;
    }
  }
}
