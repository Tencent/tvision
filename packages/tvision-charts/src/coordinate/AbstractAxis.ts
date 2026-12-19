import { drawLine, calculateRect, getPositionFromRect, validateRect, isIntersect } from '../utils/drawUtil';
import { Matrix } from '../utils/matrixUtil';
import {
  accAdd,
  accDiv,
  accMul,
  checkPoint,
  cloneArray,
  CompareOperate,
  convertToNum,
  equal,
  get,
  getByPath,
  getMax,
  getMin,
  isFun,
  isNum,
  isUndefined,
  normalValue,
  putArrayToArrayAndCreate,
  quicklyFindInArray,
  quicklyForEach,
  setByPath,
  simpleFilter,
  simpleIndexOf,
  unionRect,
} from '../utils/commonUtil';
import { AXIS_DRAW_PIXEL_OFFSET, AXIS_TYPE, DEFAULT_FONT } from '../utils/constant';
import { buildFontProperty, FontProperty } from '../utils/FontProperty';
import RotateTextRender from '../render/rotateTextRender';
import Rect from '../interface/Rect';
import { createEmptyPaddings, getMagnitudes } from './AxisUtils';
import Axis from './Axis';
import TableRender from '../render/TableRender';
import { vectorSub } from '../utils/vectorUtil';
import PrimitivePoint, { IndexPoint } from '../interface/PrimitivePoint';
import { floatToString } from '../utils/numberSerie';

/** 轴线在垂直于轴线方向上的实际绘制范围（竖直轴线为 x 方向，水平轴线为 y 方向） */
export interface AxisLineRange {
  min: number;
  max: number;
}

/**
 * 分隔线是否被某根可见轴线完全覆盖。
 * 分隔线与轴线垂直（竖直轴的分隔线是横线，水平轴的分隔线是竖线），
 * 所以比较两者在分隔线法线方向上的绘制范围即可。
 * @param splitLine 分隔线的两个端点
 * @param lineWidth 分隔线宽度
 * @param axisLineRanges 垂直方向上可见轴线的绘制范围
 */
const isSplitLineCovered = function (splitLine: Array<PrimitivePoint>, lineWidth: number, axisLineRanges: AxisLineRange[]) {
  if (!axisLineRanges?.length || !checkPoint(splitLine?.[0]) || !checkPoint(splitLine?.[1])) {
    return false;
  }
  const [start, end] = splitLine;
  // 分隔线是横线时取 y，是竖线时取 x
  const isHorizontalLine = Math.abs(end.x - start.x) >= Math.abs(end.y - start.y);
  const center = (isHorizontalLine ? start.y : start.x) + AXIS_DRAW_PIXEL_OFFSET;
  const halfWidth = lineWidth / 2;
  // 位置由同一原点算出，理论上严格相等，留一点余量容忍浮点误差
  const epsilon = 1e-6;
  return axisLineRanges.some(
    (range) => range.min <= center - halfWidth + epsilon && center + halfWidth <= range.max + epsilon,
  );
};

const findIndex = function (values: Array<any>, num: number) {
  if (values instanceof Array && isNum(num)) {
    let index = values.length;
    for (let i = 0; i < values.length; i++) {
      const obj: any = values[i];
      let value;
      if (isNum(obj)) {
        value = obj;
      } else if (obj && isNum(obj.value)) {
        value = obj.value;
      }
      if (value > num) {
        index = i;
        break;
      }
    }
    return index;
  }
};

const makeSureRange = ({ min, max, userMin, userMax, isScale }): {
  minValue: number;
  maxValue: number;
  usermin: any;
  usermax: any;
} => {
  let usermin = userMin;
  let usermax = userMax;
  let minValue = min;
  let maxValue = max;
  if (usermin > usermax) {
    const temp = usermin;
    usermin = usermax;
    usermax = temp;
  }

  if (equal(usermin, null)) {
    // if (minValue > 0 && maxValue > 0) {
    //   minValue = 0;
    // }
    if (isScale) {
      minValue = getMin(minValue, maxValue);
    } else {
      minValue = getMin(minValue, maxValue, 0);
    }
  } else {
    minValue = getMin(minValue, usermin);
  }
  if (equal(usermax, null)) {
    // if (minValue < 0 && maxValue < 0) {
    //   maxValue = 0;
    // }
    if (isScale) {
      maxValue = getMax(minValue, maxValue);
    } else {
      maxValue = getMax(minValue, maxValue, 0);
    }
  } else {
    maxValue = getMax(maxValue, usermax);
  }
  minValue = getMax(minValue, usermin);
  maxValue = getMin(maxValue, usermax);

  if (minValue > maxValue) {
    const temp = minValue;
    minValue = maxValue;
    maxValue = temp;
  }
  return { minValue, maxValue, usermax, usermin };
};


const checkVal = ({
  lowValue,
  hightValue,
  usermax,
  usermin,
  value,
}) => {
  if ((isNum(usermin) && value < usermin)
  || (isNum(lowValue) && value < lowValue)
  || (isNum(usermax) && value > usermax)
  || (isNum(hightValue) && value > hightValue)) {
    return false;
  }
  return true;
};

const checkRange = (beValidated: number, { maxArray, minArray }) => {
  if (!isNum(beValidated)) {
    return false;
  }
  const maxOk = quicklyFindInArray(maxArray, (v) => {
    if (isNum(v) && beValidated > v) {
      return false;
    }
  });
  const minOk = quicklyFindInArray(minArray, (v) => {
    if (isNum(v) && v > beValidated) {
      return false;
    }
  });
  return (maxOk !== false) && (minOk !== false);
};


function getSymbol(num) {
  return num < 0 ? -1 : 1;
}

function predictionAxisValues({ minSupport, maxSupport, scale, maxArray, minArray, maxCount }) {
  let c = accDiv(accAdd(maxSupport, -minSupport), scale);
  if (isNum(maxCount) && c > maxCount) {
    c = maxCount;
  }
  const valueArray = [];
  for (let i = 0; i < c + 3; i++) {
    const value = accAdd(minSupport, accMul(scale, i));
    if (checkRange(
      value,
      {
        maxArray,
        minArray,
      },
    )) {
      valueArray.push(value);
    }
  }
  return valueArray;
}

function calculateSupportRangeByInterval(
  minValue,
  maxValue,
  interval,
  userMin,
  userMax,
) {
  const span = interval;
  const newMax = isNum(userMax) ? userMax : maxValue;
  const newMin = isNum(userMin) ? userMin : minValue;
  const newRangeForMin = accMul(Math.ceil(Math.abs(newMin) / span), span);
  const newRangeForMax = accMul(Math.ceil(Math.abs(newMax) / span), span);
  const minSymbol = getSymbol(newMin);
  const maxSymbol = getSymbol(newMax);
  return {
    minSupport: minSymbol * newRangeForMin,
    maxSupport: maxSymbol * newRangeForMax,
    scale: span,
  };
}

function calculateSupportRangeByStickCount({
  minValue,
  maxValue,
  count = undefined,
  maxCount,
  userMin,
  userMax,
  minInterval = undefined,
}) {
  let newCount = count || maxCount;
  if (!(newCount >= 1)) {
    newCount = 1;
  }
  let newMax = isNum(userMax) ? userMax : maxValue;
  let newMin = isNum(userMin) ? userMin : minValue;
  const minSymbol = getSymbol(newMin);
  const maxSymbol = getSymbol(newMax);
  if (isUndefined(newMin)) {
    newMin = getMin(0, newMax);
  }
  if (isUndefined(newMax)) {
    newMax = getMax(0, newMin);
  }
  if (isUndefined(newMax) && isUndefined(newMin)) {
    newMax = 1;
    newMin = 0;
  }
  const all = newMax - newMin;
  let span = all / newCount;
  const magnitudes = getMagnitudes(span);
  span = accMul(Math.ceil(span / magnitudes), magnitudes);

  if (span < minInterval) {
    span = minInterval;
  }

  const countForMin = minSymbol * Math.ceil(Math.abs(newMin) / span);
  const countForMax = maxSymbol * Math.ceil(Math.abs(newMax) / span);

  const newRangeForMin = accMul(countForMin, span);
  let newRangeForMax = accMul(countForMax, span);

  const nowCount = countForMax - countForMin;
  const waitCount = count - nowCount;
  if (waitCount > 0) {
    newRangeForMax = accAdd(newRangeForMax, accMul(span, waitCount));
  }
  return {
    minSupport: newRangeForMin,
    maxSupport: newRangeForMax,
    scale: span,
  };
}

// function calculateSupportRange({
//   minValue,
//   maxValue,
//   maxMagnitudes,
//   minMagnitudes,
//   absMaxValue,
//   absMinValue,
//   allTotal,
//   count,
//   initScale,
//   usermax,
// }) {
//   let total = allTotal;
//   let scale = initScale;
//   let minSupport;
//   let maxSupport;
//   if (equal(maxValue, minValue) && equal(maxValue, 0)) {
//   } else if (minValue < 0 && maxValue > 0) {
//     if (maxMagnitudes / minMagnitudes > 10) {
//       // 同时存在正负值
//       total = absMaxValue + maxMagnitudes;
//     } else if (maxMagnitudes / minMagnitudes < 0.1) {
//       total = absMinValue + minMagnitudes;
//     } else {
//       total = absMinValue + absMaxValue;
//     }
//     const value = total / count;
//     const spanMagnitudes = getMagnitudes(value);
//     scale = accMul(Math.ceil(accDiv(value, spanMagnitudes)), spanMagnitudes);
//     maxSupport = accMul(Math.ceil(accDiv(absMaxValue, scale)), scale);
//     minSupport = -accMul(Math.ceil(accDiv(absMinValue, scale)), scale);
//   } else if (minValue >= 0) {
//     // 全是正值
//     // total = usermin > 0 ? absMaxValue - absMinValue : absMaxValue;

//     total = absMaxValue - absMinValue;
//     const value = total / count;
//     const spanMagnitudes = getMagnitudes(value);
//     scale = accMul(Math.ceil(accDiv(value, spanMagnitudes)), spanMagnitudes);
//     maxSupport = accMul(Math.ceil(accDiv(absMaxValue, scale)), scale);
//     minSupport = accMul(Math.floor(accDiv(absMinValue, scale)), scale);
//   } else if (maxValue < 0) {
//     // 全是负值
//     total = usermax < 0 ? absMinValue - absMaxValue : absMinValue;
//     const value = total / count;
//     const spanMagnitudes = getMagnitudes(value);
//     scale = accMul(Math.ceil(accDiv(value, spanMagnitudes)), spanMagnitudes);
//     maxSupport = -accMul(Math.floor(accDiv(absMaxValue, scale)), scale);
//     minSupport = -accMul(Math.ceil(accDiv(absMinValue, scale)), scale);
//   }
//   return {
//     minSupport: minSupport === undefined ? 0 : minSupport,
//     maxSupport: maxSupport === undefined ? 1 : maxSupport,
//     scale,
//   };
// }


const insertIntoValuesAndRendersAndLabels = function (
  valueArray: Array<any>,
  renderArray: Array<RotateTextRender>,
  labelArray: Array<string>,
  num: any,
  formatFun,
  font,
  angle,
) {
  const index: any = findIndex(valueArray, num);
  let values = valueArray;
  let renders = renderArray;
  let labels = labelArray;
  if (index >= 0) {
    const label: any = formatFun(num);
    const textRender: RotateTextRender = new RotateTextRender(label, font);
    textRender.setAngle(angle);
    textRender.calculateSize();
    values = putArrayToArrayAndCreate(valueArray, [{ value: num }], index);
    renders = putArrayToArrayAndCreate(renderArray, [textRender], index);
    labels = putArrayToArrayAndCreate(labelArray, [label], index);
  }
  return { values, renders, labels };
};

export default class AbstractAxis implements Axis {
  /**
   *
   * @param param
   * @returns
   */
  public static buildLabelRenderInfo(param: {
    valueArray: Array<number | { value: number}>;
    usermax: number | undefined;
    usermin: number | undefined;
    lowValue: number;
    hightValue: number;
    formatFun: (...args) => any;
    font: string;
    angle: number;
    minSupport: number;
    maxSupport: number;
    scale: number;
    isHorizontal: boolean;
    axisLength: number;
    ignoreOverflow: boolean;
  }) {
    const {
      valueArray,
      usermax,
      usermin,
      lowValue,
      hightValue,
      formatFun,
      font,
      angle,
      minSupport,
      maxSupport,
      scale,
      isHorizontal,
      axisLength,
      ignoreOverflow = false,
    } = param || {};


    const textRenders: Array<RotateTextRender> = [];
    const tempValues: Array<number> = [];
    const labels: Array<string> = [];
    let tempLength = 0;

    quicklyForEach(valueArray, (value, i) => {
      if (!checkVal({
        lowValue,
        hightValue,
        usermax,
        usermin,
        value,
      })) {
        return;
      }
      const text =  floatToString(formatFun(value, i));
      labels.push(text);
      const textRender: RotateTextRender = new RotateTextRender(text as any, font);
      tempValues.push(value);
      textRender.setAngle(angle);
      textRender.calculateSize();
      textRenders.push(textRender);
      const size = textRender.getSize();
      if (size?.width && size?.height) {
        if (isHorizontal) {
          tempLength += size.width;
        } else {
          tempLength += size.height;
        }
      }
    });

    if (tempLength <= axisLength || ignoreOverflow) {
      return AbstractAxis.adjust({
        textRenders,
        values: tempValues,
        labelArray: labels,
        formatFun,
        font,
        angle,
        usermin,
        usermax,
        lowValue,
        hightValue,
        scale,
        minSupport,
        maxSupport,
      });
    }


    if (tempLength > axisLength && tempValues?.length === 2) {
      // 如果两个label还是重叠，只选择一个展示
      textRenders.shift(); // 移除第一个
      tempValues.shift(); // 移除第一个
      labels.shift(); // 移除第一个
      return AbstractAxis.adjust({
        textRenders,
        values: tempValues,
        labelArray: labels,
        formatFun,
        font,
        angle,
        usermin,
        usermax,
        lowValue,
        hightValue,
        scale,
        minSupport,
        maxSupport,
      });
    }
  }

  /**
   *
   * @param param
   * @returns
   */
  private static adjust(param: {
    textRenders: Array<RotateTextRender>;
    values: Array<number | { value: number}>;
    labelArray: Array<string>;
    formatFun: (...args) => any;
    font: string;
    angle: number;
    usermin: number | undefined;
    usermax: number | undefined;
    lowValue: number;
    hightValue: number;
    scale: number;
    minSupport: number;
    maxSupport: number;
  }) {
    const {
      textRenders,
      values,
      labelArray,
      formatFun,
      font,
      angle,
      usermin,
      usermax,
      lowValue,
      hightValue,
      scale,
      minSupport,
      maxSupport,
    } = param;
    const minValMustRender = getMax(usermin, lowValue);
    const maxValMustRender = getMin(usermax, hightValue);
    let renders = cloneArray(textRenders); // 复制数组
    let tempValues = cloneArray(values); // 复制数组
    let labels = cloneArray(labelArray); // 复制数组
    // 插入minValMustRender
    let res = insertIntoValuesAndRendersAndLabels(
      tempValues,
      renders,
      labels,
      minValMustRender,
      formatFun,
      font,
      angle,
    );
    tempValues = res.values;
    renders = res.renders;
    labels = res.labels;
    // 插入maxValMustRender
    res = insertIntoValuesAndRendersAndLabels(
      tempValues,
      renders,
      labels,
      maxValMustRender,
      formatFun,
      font,
      angle,
    );
    tempValues = res.values;
    renders = res.renders;
    labels = res.labels;
    const valueArray: Array<number> = new Array(tempValues.length);
    const importantIndexs: Array<number> = [];
    quicklyForEach(tempValues, (item, ind: number) => {
      if (isNum(item)) {
        valueArray[ind] = item;
      } else {
        valueArray[ind] = item.value;
        importantIndexs.push(ind);
      }
    });
    let lastMinSupport = minSupport;
    if (isNum(minValMustRender)) {
      // 修改最小值
      lastMinSupport = minValMustRender;
    }
    let lastMaxSupport = maxSupport;
    if (isNum(maxValMustRender)) {
      // 修改最大值
      lastMaxSupport = maxValMustRender;
    }

    return {
      maxSupport: lastMaxSupport,
      minSupport: lastMinSupport,
      textRenders: renders,
      values: tempValues,
      labels,
      scale,
      importantIndexs,
    } as any;
  }

  public static calculateValueAxisData({
    minVal,
    maxVal,
    splitNumber,
    maxCount,
    axisLength,
    isHorizontal,
    formatter,
    font = DEFAULT_FONT,
    angle = 0,
    userMinParam = undefined,
    userMaxParam = undefined,
    highPercent = 1,
    lowPercent = 0,
    isScale = false,
    interval = undefined,
    minInterval = undefined,
  }) {
    let scale = 1;;
    const formatFun = isFun(formatter) ? formatter : v => v;

    let count = 5;
    // eslint-disable-next-line prefer-const
    let { minValue, maxValue, usermax, usermin } = makeSureRange({
      min: minVal,
      max: maxVal,
      userMin: convertToNum(userMinParam),
      userMax: convertToNum(userMaxParam),
      isScale,
    });
    const defaultMinSupport = minValue;
    const defaultMaxSupport = maxValue;
    const defaultResult =  { maxSupport: defaultMaxSupport, minSupport: defaultMinSupport, scale };

    let hightValue;
    let lowValue;
    const offset = maxValue - minValue;
    if (highPercent !== 1 && highPercent > 0) {
      hightValue = minValue + highPercent * offset;
      maxValue = hightValue;
    }

    if (lowPercent >= 0 && lowPercent < highPercent) {
      lowValue = minValue + lowPercent * offset;
      minValue = lowValue;
    }

    if (isNum(interval) && !equal(interval, 0, false)) {
      const supportRange = calculateSupportRangeByInterval(minValue, maxValue, interval, usermin, usermax);
      const valueArray = predictionAxisValues({
        minSupport: supportRange.minSupport,
        maxSupport: supportRange.maxSupport,
        minArray: [lowValue, usermin, supportRange.minSupport],
        maxArray: [hightValue, usermax, supportRange.maxSupport],
        scale: supportRange.scale,
        maxCount: undefined,
      });
      const info = AbstractAxis.buildLabelRenderInfo({
        valueArray,
        usermax,
        usermin,
        lowValue,
        hightValue,
        formatFun,
        font,
        angle,
        minSupport: supportRange.minSupport,
        maxSupport: supportRange.maxSupport,
        scale,
        isHorizontal,
        axisLength,
        ignoreOverflow: true,
      });

      if (info) {
        return info;
      }
      return defaultResult;
    }


    if (splitNumber > 0 || (isNum(minInterval) && !equal(minInterval, 0))) {
      const tempMaxCount = undefined;
      const supportRange = calculateSupportRangeByStickCount({
        minValue,
        maxValue,
        maxCount: tempMaxCount,
        count: splitNumber || count,
        userMin: usermin,
        userMax: usermax,
        minInterval,
      });
      const valueArray = predictionAxisValues({
        minSupport: supportRange.minSupport,
        maxSupport: supportRange.maxSupport,
        minArray: [lowValue, usermin, supportRange.minSupport],
        maxArray: [hightValue, usermax, supportRange.maxSupport],
        scale: supportRange.scale,
        maxCount: tempMaxCount,
      });
      const info = AbstractAxis.buildLabelRenderInfo({
        valueArray,
        usermax,
        usermin,
        lowValue,
        hightValue,
        formatFun,
        font,
        angle,
        minSupport: supportRange.minSupport,
        maxSupport: supportRange.maxSupport,
        scale,
        isHorizontal,
        axisLength,
        ignoreOverflow: true,
      });

      if (info) {
        return info;
      }
    }

    if (equal(minValue, null) && equal(maxValue, null)) {
      return { maxSupport: defaultMaxSupport, minSupport: defaultMinSupport, scale } as any;
    }
    while (count > 0) {
      const supportRange = calculateSupportRangeByStickCount({
        minValue,
        maxValue,
        maxCount: count,
        userMin: usermin,
        userMax: usermax,
        count: undefined,
      });

      const minSupport = supportRange.minSupport;
      const maxSupport = supportRange.maxSupport;
      scale = supportRange.scale;

      const valueArray = predictionAxisValues({
        minSupport,
        maxSupport,
        minArray: [lowValue, usermin, minSupport],
        maxArray: [hightValue, usermax, maxSupport],
        scale,
        maxCount,
      });

      const info = AbstractAxis.buildLabelRenderInfo({
        valueArray,
        usermax,
        usermin,
        lowValue,
        hightValue,
        formatFun,
        font,
        angle,
        minSupport,
        maxSupport,
        scale,
        isHorizontal,
        axisLength,
        ignoreOverflow: false,
      });
      if (info) {
        return info;
      }
      count -= 1;
    }

    return defaultResult;
  }

  public size: number | string;
  public length: number;
  public axisLength: number;
  public start: { y: number; x: number }; // 轴在canvas上的起点
  public end: { y: number; x: number }; // 轴在canvas上的结束点
  public logicOrigin: { x: number; y: number } = { x: 0, y: 0 };
  // span; // 刻度之间的间隔，单位是像素
  public offset = 0;
  public stickLines: Array<number> = []; // 刻度线
  public splitLines: Array<Array<PrimitivePoint>> = []; // 横向网格线
  public verticalSplitLines: number[] = []; // 竖直网格线
  public stickLength = 4; // 刻度线长度
  public stickCount = 0; // 刻度数目，可以认为stickCount的数目和文本render的数目一致
  // 与 stickLines / axisPoints 一一对应的 render（用于 axisTick 跟随 label 可见性，供 showMinLabel/showMaxLabel 等能力使用）
  public tickRenders: Array<any> = [];
  public boundaryGap = false;
  public center: { x: number; y: number };
  public stickLineWidth = 1; // 刻度线宽度
  public axisPoints: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }]; // 刻度线和轴的交点
  public labels: Array<string> = []; // 轴的文本
  public labelRenders: Array<RotateTextRender>; // 文本render
  public tableRenders: Array<TableRender>;
  public descriptions: Array<string> = [''];
  public descriptionRenders: Array<RotateTextRender> = [];
  public axisParam: { data: any; axisLabel: any }; // 轴的配置项，来自option
  public matrix = new Matrix(); // 轴的变换矩阵
  public needCalculateFlag = false;
  public minSpan = 1; // 最小间隔
  public labelFormatter; // 轴文本formatter
  public minValue: number; // 轴表示的最小值，用于轴是value的情况下
  public maxValue: number; // 轴表示的最大值，用于轴是value的情况下
  public type = AXIS_TYPE.CATEGORY; // 默认是类目
  public fontUpdate = true; // 字体是否已修改
  public labelFont: string; // 文本字体
  public interval = 1; // labels的跳跃间隔，单位是个
  public scaleInfo: { valueObjectArray: any; minSupport: number; maxSupport: number };
  public splitLineLength = 0;
  public matrixPaddings = createEmptyPaddings();
  public boundaryGapWidth = 0;
  public getTargetValue: Function;

  public isVerticalAxis: () => boolean;
  public isValueAxis: () => boolean;
  public titleRender = new RotateTextRender();
  public highPercent = 1;
  public lowPercent = 0;
  public canvasRect: Rect;
  public constructor() {
    this.titleRender.setPaddingByArray([0, 0]);
  }
  public setCanvasRect(canvasRect: Rect) {
    this.canvasRect = canvasRect;
  }
  public setBoundaryGapWidth(boundaryWidth) {
    this.boundaryGapWidth = boundaryWidth;
  }
  public getBoundaryGapWidth() {
    return this.boundaryGapWidth;
  }

  public setScaleInfo(scaleInfo) {
    this.scaleInfo = scaleInfo;
  }
  public getScaleInfo() {
    return this.scaleInfo;
  }
  public setHighPercent(percent) {
    this.highPercent = percent;
  }
  public setLowPercent(percent) {
    this.lowPercent = percent;
  }
  public getHighPercent() {
    return this.highPercent;
  }
  public getLowPercent() {
    return this.lowPercent;
  }
  public setSplitLineLength(length) {
    this.splitLineLength = length;
  }
  public getSplitLineLength(): number {
    return this.splitLineLength;
  }
  public setMatrixPaddings(paddings) {
    this.matrixPaddings = paddings;
  }
  public getMatrixPaddings() {
    return this.matrixPaddings;
  }
  public setMinSpan(span) {
    // 刻度间的最小间隔(px)
    this.minSpan = span;
  }
  public setType(axisType) {
    let type = AXIS_TYPE.CATEGORY;
    switch (axisType) {
      case AXIS_TYPE.VALUE:
        type = AXIS_TYPE.VALUE;
        break;
      default:
    }
    this.type = type;
  }
  public getType() {
    return this.type;
  }
  /**
   * 设置泳道图横轴label的formatter
   * @param formatter
   */
  public setLabelFormatter(formatter) {
    this.labelFormatter = formatter;
  }
  /**
   *
   * @param minValue 横轴表示的最小值
   */
  public setMinValue(minValue) {
    this.minValue = minValue;
  }
  /**
   *
   * @param maxValue 横轴表示的最大值
   */
  public setMaxValue(maxValue) {
    this.maxValue = maxValue;
  }
  /**
   * 设置轴的配置项
   * @param axisParam
   */
  public setAxisParam(axisParam) {
    this.axisParam = axisParam;
  }
  /**
   * 获取轴的配置
   */
  public getAxisParam() {
    return this.axisParam;
  }
  /**
   * 从配置项中获取value
   * @param path
   * @param defaultValue
   */
  public getFromAxisParam = (path, defaultValue: any = undefined) => get(this.axisParam, path, defaultValue);
  /**
   * 坐标售的原点
   * @param origin
   */
  public setOrigin(origin) {
    this.logicOrigin = origin;
  }
  public getOrigin() {
    return this.logicOrigin;
  }
  /*    setRealOrigin(realOrigin) {
           this.realOrigin = realOrigin;
       }
       getRealOrigin() {
           return this.realOrigin;
       } */
  public setOffset(offset) {
    this.offset = offset;
  }
  public getOffset() {
    return this.offset;
  }
  public setSize(size) {
    this.size = size;
  }
  public setAxisPoints(points) {
    this.axisPoints = points;
  }
  public getAxisPoints() {
    return this.axisPoints;
  }
  public getSize() {
    return this.size;
  }
  /**
   * 获取坐标轴的实际长度，去掉了文字
   */
  public getAxisLength() {
    return this.axisLength;
  }

  public setAxisLength(axisLength) {
    this.axisLength = axisLength;
  }

  public setLength(length) {
    this.length = length;
  }

  public getLength() {
    return this.length;
  }
  public setStart(start) {
    this.start = start;
  }
  public getStart() {
    return this.start;
  }
  public setEnd(end) {
    this.end = end;
  }
  public getEnd() {
    return this.end;
  }
  public isBoundaryGap() {
    return this.boundaryGap;
  }
  public setBoundaryGap(boundaryGap) {
    if (this.boundaryGap !== boundaryGap) {
      this.boundaryGap = boundaryGap;
      this.needCalculateFlag = true;
    }
  }
  public setCenter(center) {
    this.center = center;
  }
  public getCenter() {
    return this.center;
  }
  /*   setSpan(span) {
          this.span = span;
      }
      getSpan() {
          return this.span;
      } */
  public setStickLength(stickLength) {
    this.stickLength = stickLength;
  }
  public getStickLength() {
    return this.stickLength;
  }
  public setStickCount(stickCount) {
    this.stickCount = stickCount;
  }
  public getStickCount() {
    return this.stickCount;
  }
  public setMatrix(matrix) {
    this.matrix = matrix;
  }
  public setLabelRenders(labelRenders) {
    this.labelRenders = labelRenders;
  }
  public getLabelRenders() {
    return this.labelRenders;
  }
  public setLabels(labels) {
    this.labels = labels;
  }
  public getLabels() {
    return this.labels;
  }

  public setDescriptions(descriptions: Array<string>) {
    this.descriptions = descriptions;
  }

  public getDescriptions(): Array<string> {
    return this.descriptions;
  }

  public setDescriptionRenders(renders: Array<RotateTextRender>) {
    this.descriptionRenders = renders;
  }

  public getDescriptionRenders(): Array<RotateTextRender> {
    return this.descriptionRenders;
  }

  public setInterval(interval) {
    this.interval = interval;
  }

  public getInterval() {
    return this.interval;
  }

  public getTitleRender(): RotateTextRender {
    return this.titleRender;
  }

  public initTitleRender() {
    const titleRender = this.getTitleRender();
    const param = this.getAxisParam();
    const titleObj = getByPath(param, ['title']);
    const titleStyle = getByPath(titleObj, ['textStyle']);
    const text = getByPath(titleObj, ['text']);
    const labelColor = getByPath(param, ['axisLabel', 'color']);
    const color = getByPath(titleStyle, ['color'], labelColor);
    const fontStr = getByPath(titleStyle, ['font'], DEFAULT_FONT);
    const fontProperty = buildFontProperty(fontStr);
    const font = fontProperty.toString();
    titleRender.setText(text);
    titleRender.setFont(font);
    titleRender.setColor(color);
    titleRender.setPaddings(getByPath(titleObj, ['padding']));
  }

  /**
   * 计算刻度线方向值
   * @param center 坐标轴内部的某一点
   * @param pointInAxis 轴上的点
   * @param inside //是否朝内
   */
  public getDirections(center, pointInAxis, inside) {
    let xDirection = 1;
    let yDirection = 1;
    if (checkPoint(center) && checkPoint(pointInAxis)) {
      if (inside) {
        xDirection = center.x - pointInAxis.x;
        yDirection = center.y - pointInAxis.y;
      }
      if (!inside) {
        xDirection = pointInAxis.x - center.x;
        yDirection = pointInAxis.y - center.y;
      }
    }
    xDirection = xDirection || 1;
    yDirection = yDirection || 1;
    xDirection = Math.abs(xDirection) / xDirection;
    yDirection = Math.abs(yDirection) / yDirection;

    return { x: xDirection, y: yDirection };
  }
  public isInside() {
    const inside = get(this.axisParam, 'axisLabel.inside', false);
    return inside;
  }
  /**
   * 轴线是否可见：轴本身展示且 axisLine.show 开启。
   * 轴线绘制与依赖轴线位置的避让计算（柱子避让轴线）统一走这里，避免两处判断口径不一致。
   */
  public isShowAxisLine() {
    const show = get(this.axisParam, 'show', true);
    if (!show) {
      return false;
    }
    return !!get(this.axisParam, 'axisLine.show', true);
  }
  /**
   * 轴线宽度，未配置或配置非法时回退为 1
   */
  public getAxisLineWidth() {
    const width = convertToNum(get(this.axisParam, 'axisLine.lineStyle.width', 1), 1);
    return Number.isFinite(width) ? width : 1;
  }
  /**
   * 轴线在垂直于轴线方向上的实际绘制范围，轴线不可见时返回 null。
   * 轴线绘制在平移了 AXIS_DRAW_PIXEL_OFFSET 的底层画布上，
   * 范围为 [起点 + AXIS_DRAW_PIXEL_OFFSET - width / 2, 起点 + AXIS_DRAW_PIXEL_OFFSET + width / 2]。
   */
  public getAxisLineRange(): AxisLineRange {
    if (!this.isShowAxisLine()) {
      return null;
    }
    const { start, end } = this;
    if (!checkPoint(start) || !checkPoint(end)) {
      return null;
    }
    const isVertical = typeof this.isVerticalAxis === 'function' && this.isVerticalAxis();
    const center = (isVertical ? start.x : start.y) + AXIS_DRAW_PIXEL_OFFSET;
    const width = this.getAxisLineWidth();
    return { min: center - width / 2, max: center + width / 2 };
  }
  public drawLabels(ctx) {
    return ctx;
  }
  /**
   * 绘制分隔线；被垂直方向上可见轴线完全覆盖的分隔线不画，两者都是半透明色，叠加后会明显偏深
   * @param coveredAxisLineRanges 垂直方向上可见轴线的绘制范围
   */
  public drawSplitLines(ctx, coveredAxisLineRanges: AxisLineRange[] = []) {
    let colors = get(this.axisParam, 'splitLine.lineStyle.color', '#c0c0c0');
    if (!(colors instanceof Array)) {
      colors = [colors];
    }
    const lineWidth = get(this.axisParam, 'splitLine.lineStyle.width', 1);
    const dash = get(this.axisParam, 'splitLine.lineStyle.type', 'solid') === 'dash' ? [2] : undefined;
    const colorSize = colors.length || 1;
    for (let i = 0; i < this.splitLines.length; i++) {
      const splitLine = this.splitLines[i];
      if (isSplitLineCovered(splitLine, convertToNum(lineWidth, 1), coveredAxisLineRanges)) {
        continue;
      }
      const color = colors[i % colorSize];
      drawLine(ctx, splitLine[0], splitLine[1], color, lineWidth, dash);
    }
  }

  public getMaxData() {
    return this.getFromAxisParam('maxData');
  }

  /**
   *
   * @param importantIndexes 必须要展示的label的索引
   * @param textRenders 全部的textRender
   */
  protected hideLabelWhileCoverImportant(importantIndexes: Array<number>, textRenders: Array<RotateTextRender>) {
    if (importantIndexes.length > 0) {
      quicklyForEach(textRenders, (labelRender: RotateTextRender) => {
        quicklyFindInArray(importantIndexes, (important) => {
          const mustShowRender = textRenders[important];
          if (mustShowRender === labelRender) {
            // 必须要显示的label，不需要隐藏，不用再判断是否覆盖
            return;
          }
          const mustRect = mustShowRender.getRect();
          const labelRect = labelRender.getRect();
          if (validateRect(mustRect) && validateRect(labelRect)) {
            if (isIntersect(mustRect, labelRect)) {
              // label和important label重叠，需要隐藏label
              labelRender.setVisible(false);
              return true;
            }
          }
        });
      });
    }
  }

  /**
   * 绘制坐标轴
   * @param coveredAxisLineRanges 垂直方向上可见轴线的绘制范围，与它们重合的分隔线不再绘制
   */
  public draw(ctx, coveredAxisLineRanges: AxisLineRange[] = []) {
    const show = get(this.axisParam, 'show', true);
    if (!show) {
      return;
    }
    const showSplitLine = get(this.axisParam, 'splitLine.show', true);
    if (showSplitLine) {
      this.drawSplitLines(ctx, coveredAxisLineRanges);
    }
    const showAxisLine = this.isShowAxisLine();
    const axisLineWidth = this.getAxisLineWidth();
    const showAxisTick = get(this.axisParam, 'axisTick.show', true);
    if (showAxisTick) {
      const axisColor = get(this.axisParam, 'axisTick.lineStyle.color', '#000000');
      const axisWidth = get(this.axisParam, 'axisTick.lineStyle.width', 1);
      // 轴线和刻度线都是半透明绘制，刻度线沿自身方向整体外移半个轴线宽度，
      // 从轴线边缘起画，避免与轴线重叠导致颜色加深。
      // 偏移只在绘制时生效，不计入 getViewRect 的布局：
      // 计入后原点会带 0.5px 小数，破坏轴线依赖的像素对齐；刻度外端因此比布局矩形多出半个线宽，可忽略。
      const tickOffset = showAxisLine ? axisLineWidth / 2 : 0;
      for (let i = 0; i < this.stickLines.length; i++) {
        // tick 跟随对应 label 的可见性（例如 axisLabel.showMinLabel/showMaxLabel 场景）
        if (this.tickRenders?.[i]?.isVisible?.() === false) continue;
        const points = this.stickLines[i];
        let start = points[0];
        let end = points[1];
        if (tickOffset && checkPoint(start) && checkPoint(end)) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          if (length > 0) {
            const offsetX = (dx / length) * tickOffset;
            const offsetY = (dy / length) * tickOffset;
            start = { x: start.x + offsetX, y: start.y + offsetY };
            end = { x: end.x + offsetX, y: end.y + offsetY };
          }
        }
        drawLine(ctx, start, end, axisColor, axisWidth);
      }
    }
    if (showAxisLine) {
      const axisLineColor = get(this.axisParam, 'axisLine.lineStyle.color', '#000000');
      if (this.start && this.end) {
        drawLine(ctx, this.start, this.end, axisLineColor, axisLineWidth);
      }
    }

    const showAxisLabel = get(this.axisParam, 'axisLabel.show', true);
    if (showAxisLabel) {
      this.drawLabels(ctx);
      this.drawDescriptions(ctx);
    }
    this.drawTitleRender(ctx);
  }

  public drawTitleRender(ctx) {
    if (this.titleRender instanceof RotateTextRender) {
      const text = this.titleRender.getText();
      if (text !== '' && !equal(text, null)) {
        this.titleRender.draw(ctx);
      }
    }
  }

  public drawDescriptions(ctx) {
    if (ctx) {
      return;
    }
  }

  public getViewRect(): Rect {
    const array: any = [];
    const show = get(this.axisParam, 'show', true);
    const showAxisTick = get(this.axisParam, 'axisTick.show', true) && show;
    const showAxisLabel = get(this.axisParam, 'axisLabel.show', true) && show;
    array.push(this.start, this.end);
    if (this.stickLines && this.stickLines.length > 0 && showAxisTick) {
      // 计算刻度线所占的矩形，取第一个和最后一个
      array.push(get(this.stickLines[0], '0'), get(this.stickLines[0], '1'));
      array.push(
        get(this.stickLines[this.stickLines.length - 1], '0'),
        get(this.stickLines[this.stickLines.length - 1], '1'),
      );
    }
    let rect = calculateRect(array);
    if (this.labelRenders?.length && showAxisLabel) {
      // 计算文本Render所占的矩形
      for (let i = 0; i < this.labelRenders.length; i++) {
        // inside 为false的时候，x轴第一个label不展示，所以不计算其宽度
        // let inside = get(this.axisParam, 'axisLabel.inside', true);
        // if(!inside && this.labelRenders.length > 1){
        //     if(i == 0){
        //         continue;
        //     }
        // }
        const labelRender = this.labelRenders[i];
        if (labelRender.isVisible() !== true) {
          continue;
        }
        const renderRect = labelRender.getRect();
        rect = unionRect(rect, renderRect);
      }
    }
    if (this.tableRenders && this.tableRenders.length > 0 && showAxisLabel) {
      for (let i = 0; i < this.tableRenders.length; i++) {
        const tableRender = this.tableRenders[i];
        if (tableRender.isVisible() !== true) {
          continue;
        }
        const renderRect = tableRender.getRect();
        rect = unionRect(rect, renderRect);
      }
    }
    return rect as Rect;
  }
  public createFont() {
    if (this.fontUpdate === true || equal(this.labelFont, null)) {
      const fontStyle = this.getFromAxisParam('axisLabel');
      const fontProperty = new FontProperty();
      fontProperty.setMap(fontStyle);
      this.labelFont = fontProperty.toString();
      this.fontUpdate = false;
    }
    return this.labelFont;
  }

  public getProjection(point: { x: number; y: number }): { x: number; y: number } {
    return point;
  }

  public calculateScaleInfoForDefaultData(axisLength, font, angle, isVertical) {
    const defaultData = this.getFromAxisParam('defaultData', []);
    const index2Size = {};
    let length = 0;
    if (defaultData instanceof Array && defaultData.length > 0) {
      let start = 0;
      let end = defaultData.length;
      let middle = Math.ceil((end + start) / 2);
      length = 1;
      while (end > start) {
        let textMax = 0;
        for (let i = 0; i < middle; i++) {
          if (!index2Size[i]) {
            const textRender = new RotateTextRender(defaultData[i], font);
            textRender.setAngle(angle);
            textRender.calculateSize();
            index2Size[i] = textRender;
          }

          const labelRender = index2Size[i];
          const size = labelRender.getSize();
          if (isVertical) {
            textMax = textMax > size.height ? textMax : size.height;
          } else {
            textMax = textMax > size.width ? textMax : size.width;
          }
        }

        if (textMax * middle > axisLength) {
          if (end === middle) {
            break;
          }
          end = middle;
          middle = Math.floor((end + start) / 2);
        } else {
          if (start === middle) {
            break;
          }
          start = middle;
          length = middle;
          middle = Math.ceil((end + start) / 2);
        }
      }
    }

    const textRenders = new Array(length);
    const values = new Array(length);
    const labels = new Array(length);
    const maxSupport = 1;
    const minSupport = 0;
    let scale = 1;
    if (length > 0) {
      scale = (maxSupport - minSupport) / (length - 1 || 1);
      for (let i = 0; i < length; i++) {
        const text = defaultData[i];
        labels[i] = text;
        values[i] = scale * i;
        const textRender = new RotateTextRender(text, font);
        textRender.setAngle(angle);
        textRender.calculateSize();
        textRenders[i] = textRender;
      }
    }

    const scaleInfo = { maxSupport, minSupport, scale, textRenders, values, labels };
    return scaleInfo;
  }

  public computeThresholdArray(
    upperValues: Array<number> = [],
    lowValues: Array<number> = [],
    condition,
    maxSupport,
    minSupport,
  ) {
    const len = getMax(getByPath(upperValues, ['length']), getByPath(lowValues, ['length'])) || 0;
    const upPoints: Array<IndexPoint | null> = [];
    const lowPoints: Array<IndexPoint | null> = [];
    const hasGT = simpleIndexOf(condition, CompareOperate.GT) >= 0;
    const hasLT = simpleIndexOf(condition, CompareOperate.LT) >= 0;
    for (let i = 0; i < len; i++) {
      let uValue = upperValues[i];
      let lValue = lowValues[i];
      let lowPos;
      let upPos;

      if (equal(uValue, null) && !equal(lValue, null)) {
        uValue = maxSupport;
      }
      if (equal(lValue, null) && !equal(uValue, null)) {
        lValue = minSupport;
      }

      if (hasGT && hasLT) {
        if (!equal(uValue, null) && !equal(uValue, null)) {
          upPos = { x: i, y: uValue, index: i };
          lowPos = { x: i, y: lValue, index: i };
        }
      } else if (hasGT) {
        if (!equal(uValue, null)) {
          lowPos = { x: i, y: uValue, index: i };
        }
        upPos = { x: i, y: maxSupport, index: i };
      } else if (hasLT) {
        if (!equal(lowValues, null)) {
          upPos = { x: i, y: lValue, index: i };
        }
        lowPos = { x: i, y: minSupport, index: i };
      }
      upPoints.push(upPos);
      lowPoints.push(lowPos);
    }
    return [upPoints, lowPoints];
  }

  public calculateThresholdArea(startIndex, endIndex) {
    const { scaleInfo } = this;
    const { minSupport } = scaleInfo;
    const { maxSupport } = scaleInfo;
    const upperBoundValue = cloneArray(this.getFromAxisParam('threshold.upperBoundValue'));
    const lowerBoundValue = cloneArray(this.getFromAxisParam('threshold.lowerBoundValue'));
    const lineColor = this.getFromAxisParam('threshold.lineColor');
    const condition = this.getFromAxisParam('threshold.condition', []);
    const backgroundColor = this.getFromAxisParam('threshold.backgroundColor');
    const uValues = upperBoundValue.slice(startIndex, endIndex + 1);
    const lValues = lowerBoundValue.slice(startIndex, endIndex + 1);
    const len = getMax(uValues.length, lValues.length);
    let uTemp: Array<IndexPoint> = [];
    let lTemp: Array<IndexPoint> = [];
    const areaArray: Array<Array<Array<IndexPoint>>> = [];
    // 阈值区域的矩形区域
    const rectArray: Array<Array<Array<IndexPoint>>> = [];
    // 阈值的多边形区域
    const fillAreaArray: Array<Array<Array<IndexPoint>>> = [];

    const storeData = () => {
      const getTopPoints = () => simpleFilter(uTemp, p => ({ x: p.x, y: maxSupport, index: p.index }));
      // return [{ x: uTemp[0].x, y: maxSupport, index: uTemp[0].index },
      // { x: uTemp[uTemp.length - 1].x, y: maxSupport, index: uTemp[uTemp.length - 1].index }];

      const getBottomPoints = () => simpleFilter(lTemp, p => ({ x: p.x, y: minSupport, index: p.index }));
      // return [{ x: lTemp[0].x, y: minSupport, index: lTemp[0].index },
      // { x: lTemp[lTemp.length - 1].x, y: minSupport, index: lTemp[lTemp.length - 1].index }];

      const list = [uTemp, lTemp];
      let normalList: any = [];
      if (simpleIndexOf(condition, CompareOperate.LT) >= 0 && simpleIndexOf(condition, CompareOperate.GT) >= 0) {
        normalList = [uTemp, lTemp];
      } else if (simpleIndexOf(condition, CompareOperate.GT) >= 0) {
        normalList = [getTopPoints(), lTemp];
      } else if (simpleIndexOf(condition, CompareOperate.LT) >= 0) {
        normalList = [uTemp, getBottomPoints()];
      } else {
        normalList = [uTemp, lTemp];
      }

      const rectPoint = [getTopPoints(), getBottomPoints()];

      fillAreaArray.push(list);
      areaArray.push(normalList);
      rectArray.push(rectPoint);
      uTemp = [];
      lTemp = [];
    };

    for (let i = 0; i < len; i++) {
      let uValue = uValues[i];
      let lValue = lValues[i];
      if (equal(uValue, null) && !equal(lValue, null)) {
        uValue = maxSupport;
      } else if (!equal(uValue, null) && equal(lValue, null)) {
        lValue = minSupport;
      } else if (equal(uValue, null) && equal(lValue, null)) {
        if (uTemp.length > 0 && lTemp.length > 0) {
          storeData();
        }
        continue;
      }
      uTemp.push({ x: i, y: uValue, index: i });
      lTemp.push({ x: i, y: lValue, index: i });
    }
    if (uTemp.length > 0 && lTemp.length > 0) {
      storeData();
    }

    return { fillAreaArray, areaArray, rectArray, lineColor, backgroundColor };
  }
  public getTargetValueFromCategoryAxis(targetValue) {
    const data = this.getFromAxisParam('data');
    const result = quicklyFindInArray(data, (value, index) => {
      if (value === targetValue) {
        return { index, value: targetValue };
      }
    });
    return result;
  }
  public getTargetValueFromValueAxis(targetValue) {
    const scaleInfo = this.getScaleInfo();
    const minSupport = getByPath(scaleInfo, ['minSupport']);
    const maxSupport = getByPath(scaleInfo, ['maxSupport']);
    if (isNum(minSupport) && isNum(maxSupport)) {
      return { value: targetValue };
    }
  }

  public calculateTitleRender() {
    const param = this.getAxisParam();
    let position = getByPath(param, ['title', 'position']);
    const align = getByPath(param, ['title', 'textStyle', 'align'], 'middle'); // 居中只支持middle，不支持center
    let gap = getByPath(param, ['title', 'gap'], 0);
    if (!isNum(gap)) gap = 0;
    let xGap = 0; // x方向的间距
    let yGap = 0; // y方向的间距
    // keep backward compatibility
    if (position === 'bottom') {
      position = this.isVerticalAxis() ? 'start' : 'middle';
    }
    // keep backward compatibility
    if (!position) {
      const key = this.isVerticalAxis() ? 'height' : 'width';
      const posKey = this.isVerticalAxis() ? 'y' : 'x';
      const titleRender = this.getTitleRender();
      const size = titleRender.getSize();
      const endPoint = this.getEnd();
      const startPoint = this.getStart();
      const v = vectorSub(endPoint, startPoint);
      const len = getByPath(size, [key], 0);
      const p: PrimitivePoint = { ...endPoint };
      p[posKey] = endPoint[posKey] + normalValue(v[posKey]) * 0.5 * len;
      titleRender.setPosition(p.x, p.y, 'middle', 'middle');
      return;
    }
    const axisRect = this.getViewRect();
    const titleRender = this.getTitleRender();
    let rectHorizontalAlign;
    let rectVerticalAlign;
    let textHorizontalAlign;
    let textVerticalAlign;
    if (position === 'start') {
      if (this.isVerticalAxis()) {
        rectHorizontalAlign = align;
        rectVerticalAlign = 'bottom';
        textHorizontalAlign = align;
        textVerticalAlign = 'top';
        yGap = gap;
      } else {
        rectHorizontalAlign = 'left';
        rectVerticalAlign = 'middle';
        textHorizontalAlign = 'right';
        textVerticalAlign = 'middle';
        xGap = -1 * gap;
      }
    } else if (position === 'middle' || position === 'center') {
      if (this.isVerticalAxis()) {
        // 文字需要旋转
        titleRender.setAngle((-90 * Math.PI) / 180);
        // 固定在axis区域的左侧
        rectHorizontalAlign = 'left';
        rectVerticalAlign = 'middle';
        textHorizontalAlign = 'right';
        textVerticalAlign = align;
        // 由于在axis区域左侧，这里用titleRender的右侧作为定位点，纵向由align控制
        if (textVerticalAlign === 'left') textVerticalAlign = 'bottom';
        if (textVerticalAlign === 'right') textVerticalAlign = 'top';
        xGap = -1 * gap;
      } else {
        rectHorizontalAlign = 'middle';
        rectVerticalAlign = 'bottom';
        textHorizontalAlign = align;
        textVerticalAlign = 'top';
        yGap = gap;
      }
    } else {
      if (this.isVerticalAxis()) {
        rectHorizontalAlign = align;
        rectVerticalAlign = 'top';
        textHorizontalAlign = align;
        textVerticalAlign = 'bottom';
        yGap = - 1 * gap;
      } else {
        rectHorizontalAlign = 'right';
        rectVerticalAlign = 'middle';
        textHorizontalAlign = 'left';
        textVerticalAlign = 'middle';
        xGap = gap;
      }
    }
    const pos = getPositionFromRect(axisRect, rectHorizontalAlign, rectVerticalAlign);
    titleRender.setPosition(pos.x + xGap, pos.y + yGap, textHorizontalAlign, textVerticalAlign);
  }
  private getMod = (num: number, value: number) => {
    const a = value - num;
    if (a > 0) {
      const startIndex = num % a;
      return { startIndex, mod: a };
    }
  };
  protected buildIntervalInfo(indexArray: Array<number>) {
    const defaultResult = { 0: { 0: 1 } };
    let result: {
      [key: string]: {
        [key: string]: number;
      }
    } = defaultResult;
    const newIndexArray = indexArray;
    if (newIndexArray.length === 2) {
      const targetIndex = newIndexArray[1] - newIndexArray[0];
      result = {
        0: {
          [targetIndex]: 1,
        },
      };
    }
    if (newIndexArray.length > 2) {
      result = {};
      for (let i = 1; i < newIndexArray.length - 1; i++) {
        for (let j = i + 1; j < newIndexArray.length; j++) {
          const index1 = newIndexArray[i];
          const index2 = newIndexArray[j];
          const modInfo = this.getMod(index1, index2);
          if (modInfo) {
            const pathArray = [modInfo.startIndex, modInfo.mod];
            let count = getByPath(result, pathArray, 0);
            count = count + 1;
            setByPath(result, pathArray, count);
          }
        }
      }
    }
    const target = { startIndex: '0', mod: '0', count: 1 };
    Object.keys(result).forEach((startIndex) => {
      const item = result[startIndex];
      Object.keys(item).forEach((mod) => {
        const count = item[mod];
        if (count >= target.count && convertToNum(mod, 0) >= 1) {
          target.count = count;
          target.startIndex = startIndex;
          target.mod = mod;
        }
      });
    });
    return target;
  }
}
