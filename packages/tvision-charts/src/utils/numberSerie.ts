import { ComparedResult } from './constant';

interface NumberSerie {
  serie: number[],
  floatLength: number;
  isNegative?: boolean;
}

// 1e-20
const SmallNumberReg = /\d+e(-|\+)\d+/;
/**
 *把数字去掉e-或e+
 * @param str
 * @returns
 */
export function getSmallNumberAndPow(str) {
  if (!(typeof str === 'string' && SmallNumberReg.test(str))) {
    return { number: str, pow: 0 };
  }
  let arr = str.split('e-');
  if (arr.length == 2) {
    return { number: arr[0], pow: -Number(arr[1]) };
  }
  arr = str.split('e+');
  if (arr.length == 2) {
    return { number: arr[0], pow: Number(arr[1]) };
  }
  if (arr.length == 1) {
    return { number: arr[0], pow: 1 };
  }
}

export function floatToString(x) {
  let str = x;
  if (typeof x === 'number' && !isNaN(x)) {
    str = `${x}`;
    const ns: NumberSerie = splitFloatNumber(getSmallNumberAndPow(str));
    if (ns.serie.length > ns.floatLength && ns.floatLength > 0) {
      const index = ns.serie.length - ns.floatLength;
      const part1: any[] = ns.serie.slice(0, index);
      const part2 = ns.serie.slice(index, ns.serie.length);
      part1.push('.');
      let result = part1.concat(part2).join('');
      if (ns.isNegative) {
        // 负数
        if (result.indexOf('-') !== 0) {
          result = `-${result}`;
        }
      }
      return result;
    }
  }
  return str;
}

/**
 * 整数字符串传数字数组
 * @param str
 * @returns
 */
function numberStringToNumArray(str: string) {
  const result = new Array(str.length);
  for (let i = 0; i < str.length; i++) {
    result[i] = Number(str[i]);
  }
  return result;
}

/**
 *
 * @param numberSequence
 * @param maxFloatLength 小数点后的数字长度
 * @returns 末尾加0，直到小数点后的数字长度为maxFloatLength位置
 */
function normalizeNumberSequence(numberSequence: NumberSerie, maxFloatLength = 0): NumberSerie {
  const digits = numberSequence.serie.concat();
  let length = numberSequence.floatLength;
  while (length < maxFloatLength) {
    digits.push(0);
    length = length + 1;
  }
  while (digits.length <= length) {
    digits.unshift(0);
  }
  return {
    serie: digits,
    floatLength: length,
    isNegative: numberSequence.isNegative,
  };
}

function isNormalizedNumberSequence(numberSequence: NumberSerie) {
  if (numberSequence.floatLength >= 0 && numberSequence.floatLength < numberSequence.serie.length) {
    return true;
  }
  return false;
}

/**
 * 去掉小数点后形成的数字数组
 * @param arg
 * @returns
 */
export function splitFloatNumber(arg: {number: string; pow: number}): NumberSerie {
  const arr = arg.number.split('.');
  let floatLength = (arr[1]?.length || 0) - arg.pow;
  let newNumberStr = arr.join('');
  if (floatLength < 0) {
    for (let i = 0; i < -floatLength; i++) {
      newNumberStr = `${newNumberStr}0`;
    }
    floatLength = 0;
  }
  let negative = false;

  if (newNumberStr.indexOf('-') === 0) {
    negative = true;
  }
  newNumberStr = newNumberStr.replace('-', '').replace('+', '');
  const numberSerie = numberStringToNumArray(newNumberStr);
  return normalizeNumberSequence({
    serie: numberSerie,
    floatLength,
    isNegative: negative,
  });
}

/**
 *数字数字第nowIndex位置减去num
 * @param numberArr
 * @param nowIndex
 * @param num 取值范围0～9的整数
 * @returns
 */
function numberQueueMinus(numberArr: number[], nowIndex: number, num: number) {
  if (num > 0 && nowIndex >= 0) {
    const arr = numberArr;
    const r = arr[nowIndex] - num;
    if (r < 0) {
      // 往前一位借1
      arr[nowIndex] =  10 + r;
      return numberQueueMinus(arr, nowIndex - 1, 1);
    }
    arr[nowIndex]  = r;
  }
}


/**
 * arg1的绝对值要比arg2大
 * @param arg1
 * @param arg2
 *
 */
export function numberSerieMinus(arg1: NumberSerie, arg2: NumberSerie): NumberSerie {
  const maxFloatLength = Math.max(arg1.floatLength, arg2.floatLength);
  const newArg1 = normalizeNumberSequence(arg1, maxFloatLength);
  const newArg2 = normalizeNumberSequence(arg2, maxFloatLength);
  const result = newArg1.serie.concat();
  const secondDigits = newArg2.serie.concat();
  while (secondDigits.length < result.length) {
    secondDigits.unshift(0);
  }

  for (let i = 0; i < result.length; i++) {
    const num = secondDigits[i];
    numberQueueMinus(result, i, num);
  }
  return {
    serie: result,
    floatLength: maxFloatLength,
  };
}

export function numberSerieAdd(arg1: NumberSerie, arg2: NumberSerie): NumberSerie {
  const maxFloatLength = Math.max(arg1.floatLength, arg2.floatLength);
  const newArg1 = normalizeNumberSequence(arg1, maxFloatLength);
  const newArg2 = normalizeNumberSequence(arg2, maxFloatLength);
  const maxLength = Math.max(newArg1.serie.length, newArg2.serie.length);
  let prev = 0;
  const result = new Array(maxLength);
  result[0] = 0;
  let rCount = 0;
  const firstDigits = newArg1.serie;
  const secondDigits = newArg2.serie;
  for (let i = maxLength - 1; i >= 0; i --) {
    const a1 = firstDigits[firstDigits.length - rCount - 1] || 0;
    const a2 = secondDigits[secondDigits.length - rCount - 1] || 0;
    const sumRes = a1 + a2 + prev;
    let num = sumRes;
    while (num >= 10) {
      num = num - 10;
    }
    result[maxLength - 1 - rCount] = num;
    rCount = rCount + 1;
    let tenNum = sumRes / 10;
    while (num >= 10) {
      tenNum = tenNum / 10;
    }
    prev = Math.floor(tenNum);
  }
  if (prev) {
    result.unshift(prev);
  }
  return {
    serie: result,
    floatLength: maxFloatLength,
  };
}

export function numberSerieToNum(numberSequence: NumberSerie) {
  const arr: any = numberSequence.serie.concat();
  if (numberSequence.floatLength >= arr.length) {
    arr.unshift(0);
  }
  arr.splice(arr.length - numberSequence.floatLength, 0, '.');
  const numStr = arr.join('');
  return parseFloat(numStr);
}

/**
 * 忽略符号比较数值，比较前会将参数规范化
 * @param arg1
 * @param arg2
 * @returns
 */
export function numberSerieCompareABS(argFirst: NumberSerie, argSecond: NumberSerie): ComparedResult {
  const maxFloatLength = Math.max(argFirst.floatLength, argSecond.floatLength);
  let arg1 = argFirst;
  let arg2 = argSecond;
  if (!isNormalizedNumberSequence(argFirst) || maxFloatLength > argFirst.floatLength) {
    arg1 = normalizeNumberSequence(arg1, maxFloatLength);
  }
  if (!isNormalizedNumberSequence(argSecond) || maxFloatLength > argSecond.floatLength) {
    arg2 = normalizeNumberSequence(arg2, maxFloatLength);
  }

  let equalCount = 0;
  const firstDigits = arg1.serie;
  const secondDigits = arg2.serie;
  const numberLen = Math.max(firstDigits.length, secondDigits.length);
  if (maxFloatLength >= 0) {
    for (let i = 0; i < numberLen; i++) {
      const v1 = firstDigits[firstDigits.length - numberLen + i] || 0;
      const v2 = secondDigits[secondDigits.length - numberLen + i] || 0;
      if (v1 == v2) {
        equalCount = equalCount + 1;
      } else if (v1 > v2) {
        return ComparedResult.GT;
      } else {
        return ComparedResult.LT;
      }
    }
  }
  if (equalCount == numberLen) {
    return ComparedResult.EQ;
  }
  return ComparedResult.ERROR;
}
