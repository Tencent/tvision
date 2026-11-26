import RotateTextRender from '../render/rotateTextRender';
import { FontProperty } from '../utils/FontProperty';
import {
  get,
  accAdd,
  accMul,
  accDiv,
  clone,
  getMax,
  getMin,
  isNum,
  equal,
  getPow,
  convertToNum,
  moveRectCenter,
  getNumFactor,
  cloneArray,
  quicklyForEach,
} from '../utils/commonUtil';
import Rect from '../interface/Rect';
import { Matrix, pointMultiplyMatrix } from '../utils/matrixUtil';
import { isIntersect, isIntersetByDirection, mergeRect, validateRect } from '../utils/drawUtil';
import { AXIS_TYPE } from '../utils/constant';

/**
 * 判断一份轴配置是否为类目轴。
 * 唯一的判定规则，供 Coordinate.isCategoryAxis 与 OptionManager.isCategory 共用，
 * 避免"创建轴实例"与"归类轴"两处结论不一致。
 * @param axis 轴配置（来自 option，或已设置 type 的轴对象）
 */
export function isCategoryAxisConfig(axis): boolean {
  if (!axis) {
    return false;
  }
  const type = get(axis, 'type');
  if (type === AXIS_TYPE.CATEGORY) {
    return true;
  }
  // 显式声明 value 的轴不因携带 data 被判为类目轴。
  // 选项合并后 yAxis 恒带 type: 'value'，且可能同时带 data: []，这里必须让 type 优先。
  if (type === AXIS_TYPE.VALUE) {
    return false;
  }
  return !!get(axis, 'data');
}

const newPointByVeticalOrNo = (index, isVertical) => (isVertical ? { x: 0, y: index } : { x: index, y: 0 });
export const handleRenderPosition = (
  renderObject: { getSize: () => { width: number; height: number } },
  matrix: Matrix,
  index,
  isVertical,
): Rect => {
  const s = renderObject.getSize() || {};
  const r: Rect = { x: 0, y: 0, ...s } as Rect;
  const p = newPointByVeticalOrNo(index, isVertical);
  moveRectCenter(r, pointMultiplyMatrix(p, matrix));
  return r;
};
/**
 *  计算x轴为value时的文本render，文本render的总宽度小于width。labels个数未1时，总宽度允许超过width
 * @param width
 * @param minValue
 * @param maxValue
 * @param minSpan
 * @param labelFormatter
 * @param axisParam
 */
export function calculateValueLabels(width, minValue, maxValue, minSpan, labelFormatter, axisParam) {
  if (!isNum(minValue) || !isNum(maxValue) || maxValue - minValue <= 0) {
    return { labels: [], labelRenders: [] };
  }
  const fontStyle = get(axisParam, 'axisLabel');
  const fontProperty = new FontProperty();
  fontProperty.setMap(fontStyle);
  // 将{fontSize: '10px', fontWeight: 'normal', fontFamily: 'xxx'} 转成 'normal 12px xxxx'
  const font = fontProperty.toString();
  // 横轴分成separatorCount份，labelRender所占用的宽度
  const getSizeObj = function (minValue, maxValue, separatorCount, labelFormatter) {
    // 表示范围
    const range = maxValue - minValue;
    const span = range / separatorCount;
    let maxSize = 0;
    const test: any = [];
    for (let i = 0; i < separatorCount + 1; i++) {
      let label = minValue + i * span;
      test.push(label);
      if (typeof labelFormatter === 'function') {
        // 调用自定义labelFormatter
        label = labelFormatter(label);
      }
      const labelRender = new RotateTextRender();
      labelRender.setPaddings({ paddingLeft: 10, paddingRight: 10, paddingTop: 0, paddingBottom: 0 });
      labelRender.setFont(font);
      labelRender.setText(`${label}`);
      labelRender.calculateSize();
      const size = labelRender.getSize();
      // labelRender的最大宽度
      maxSize = size.width > maxSize ? size.width : maxSize;
    }
    // labelRender最大总宽度
    return maxSize * (separatorCount + 1);
  };

  let offset = 1;
  // 从1开始
  let count = 1;
  let lastCount = 1;
  // span 要大于minSpan才能进入while循环
  let span = 2 * minSpan || 1;
  let totalWidth = 0;
  const labelRenders: any = [];
  const labels: any = [];
  while (width > totalWidth && span > minSpan) {
    span = width / count;
    totalWidth = getSizeObj(minValue, maxValue, count, labelFormatter);
    if (totalWidth <= width) {
      // 合适的分段数在lastCount和count之间
      lastCount = count;
    }
    // 翻倍增加
    offset *= 2;
    count += offset;
  }

  let num = 0;
  let start = lastCount - 1;
  let end = count - 1;
  let center;
  if (totalWidth > width) {
    while (totalWidth > width && num < count && end > start) {
      // 二分查找
      const oldCenter = center;
      center = Math.ceil((start + end) / 2);
      if (oldCenter === center) {
        break;
      }
      const totalWidth = getSizeObj(minValue, maxValue, center, labelFormatter);
      if (totalWidth > width) {
        end = center;
      } else {
        start = center;
      }
      num += 1;
    }
  }
  // value间隔， lastCount <= start < count
  span = (maxValue - minValue) / start;

  for (let i = 0; i < start + 1; i++) {
    let label = minValue + i * span;
    if (typeof labelFormatter === 'function') {
      // 调用自定义labelFormatter
      label = labelFormatter(label);
    }
    label = !equal(label, null) ? `${label}` : label;
    const labelRender = new RotateTextRender();
    labelRender.setPaddings({ paddingLeft: 10, paddingRight: 10, paddingTop: 0, paddingBottom: 0 });
    labelRender.setFont(font);
    labelRender.setText(label);
    labels.push(label);
    labelRender.calculateSize();
    labelRenders.push(labelRender);
  }

  return { labelRenders, labels };
}

const buildIntervalArray = (mod: number, dataLength: number) => {
  let array: number[] = [];
  const newMode = convertToNum(mod, 1);
  const span = newMode < 1 ? 1 : newMode;
  if (dataLength) {
    const count = Math.ceil((dataLength) / span);
    array = new Array(count);
    for (let i = 0; i < count; i ++) {
      array[i] = span * (i + 1);
    }
    if (array.indexOf(1) < 0) {
      // 如果能展示则尽量展示
      array.unshift(1);
    }
  }
  return array;
};

const hasSize = (obj: { width: number, height: number }) => (obj?.width > 0 || obj?.height > 0);
const rectOverOuterRect = (rect: Rect, outerRect: Rect, isVertical) => {
  const testRect = mergeRect(outerRect, rect);
  if (validateRect(outerRect)) {
    if (isVertical) {
      return testRect.height > outerRect.height;
    }
    return testRect.width > outerRect.width;
  }
  return false;
};

// 以中心为起点，然后找中心。看是否能显示的下，折半算法
const innerCalculate = (param: {
  dataArray: Array<any>,
  build: Function,
  matrix: Matrix,
  isVertical?: boolean;
  startIndex?: number;
  intervalArray: number[];
  validateIndexArray: number[];
  canvasRect?: Rect,
  newInterval?: number,
  showEndLabel?: boolean,
}): { indexArray: number[]; renders: any[] } => {
  const { dataArray, matrix, build, canvasRect, newInterval, intervalArray, validateIndexArray = [],
    showEndLabel,
    isVertical = false,
    startIndex = 0,
  } = param;

  if (newInterval >= 0) {
    const renders = [];
    const interval = newInterval + 1;
    const indexArray = [];
    for (let i = 0; i < dataArray.length; i += interval) {
      const render: Render = build(dataArray[i], i);
      renders.push(render);
      indexArray.push(i);
    }
    return { renders, indexArray };
  }

  const FIRST_INDEX = 0;
  const LAST_INDEX = intervalArray.length - 1;
  let start = FIRST_INDEX;
  let end = LAST_INDEX;

  // cursorIndex也可从中间索引开始
  const cursorIndex =  startIndex;
  const firstRender = build(dataArray[cursorIndex], cursorIndex);
  const beginSize = firstRender.getSize();

  const newPointByVerticalOrNo = (index, isVertical) => (isVertical ? { x: 0, y: index } : { x: index, y: 0 });
  const centerRect = { x: 0, y: 0, width: beginSize.width || 0, height: beginSize.height || 0 };
  const startP = pointMultiplyMatrix(newPointByVerticalOrNo(cursorIndex, isVertical), matrix);
  moveRectCenter(
    centerRect,
    startP,
  );
  const outerRect = canvasRect;

  const oldObject = {
    indexArray: [cursorIndex],
    notZeroCount: hasSize(centerRect) ? 1 : 0,
    renders: [firstRender],
  };

  const computeInterval = (array, ind) => array[ind];

  const handleLeftOrRight = ({
    leftIndexStart,
    rightIndexStart,
    indexInterval,
    firstRect,
    firstCount,
    indexArray,
    renderList,
  }) => {
    let leftLabelCover = false;
    let rightLabelCover = false;
    let validateCount = firstCount;
    let testRect = firstRect;
    let toLeftIndex = leftIndexStart;
    let toRightIndex = rightIndexStart;
    const usefulIndexArray = cloneArray(indexArray);
    const renderArray = cloneArray(renderList);
    while (toLeftIndex >= FIRST_INDEX && indexInterval > 0) {
      const renderObj = build(dataArray[toLeftIndex], toLeftIndex);
      const renderObjRect = handleRenderPosition(renderObj, matrix, toLeftIndex, isVertical);
      if (cursorIndex !== toLeftIndex && isIntersect(renderObjRect, testRect)) {
        // 和其他label重叠
        leftLabelCover = true;
        break;
      }
      if (!showEndLabel && rectOverOuterRect(renderObjRect, outerRect, isVertical)) {
        // 超出数轴
        break;
      }
      if (hasSize(renderObjRect)) {
        validateCount = validateCount + 1;
      }
      // 往cursorIndex之前添加对象
      usefulIndexArray.unshift(toLeftIndex);
      renderArray.unshift(renderObj);
      testRect = mergeRect(testRect, renderObjRect);
      toLeftIndex = toLeftIndex - indexInterval;
    }
    while (toRightIndex <= dataArray.length - 1 && indexInterval > 0) {
      if (leftLabelCover) {
        // 另外一部分已经重叠，没必要再循环
        break;
      }
      const renderObj = build(dataArray[toRightIndex], toRightIndex);
      const renderObjRect = handleRenderPosition(renderObj, matrix, toRightIndex, isVertical);
      if (cursorIndex !== toRightIndex && isIntersect(renderObjRect, testRect)) {
        // 和其他label重叠
        rightLabelCover = true;
        break;
      }
      if (!showEndLabel && rectOverOuterRect(renderObjRect, outerRect, isVertical)) {
        // 超出数轴
        break;
      }
      if (hasSize(renderObjRect)) {
        validateCount = validateCount + 1;
      }
      // 往cursorIndex之后添加对象
      usefulIndexArray.push(toRightIndex);
      renderArray.push(renderObj);
      testRect = mergeRect(testRect, renderObjRect);
      toRightIndex = toRightIndex + indexInterval;
    }
    return {
      rightLabelCover,
      leftLabelCover,
      usefulIndexArray,
      renderArray,
      validateCount,
    };
  };


  while (start <= end) {
    const middle = Math.ceil((start + end) / 2);
    const indexInterval = computeInterval(intervalArray, middle);
    const firstRect = { ...centerRect };
    const firstCount = hasSize(centerRect) ? 1 : 0;
    const indexArray = [cursorIndex];
    const renderList = [firstRender];

    const leftIndexStart = cursorIndex - indexInterval;
    const rightIndexStart = cursorIndex + indexInterval;
    const resultForHandle = handleLeftOrRight({
      leftIndexStart,
      rightIndexStart,
      indexInterval,
      renderList,
      indexArray,
      firstRect,
      firstCount,
    });
    const labelCoverOtherLabel = resultForHandle.leftLabelCover || resultForHandle.rightLabelCover;
    if (resultForHandle.validateCount > oldObject.notZeroCount && !labelCoverOtherLabel) {
      if (validateIndexArray.length > 0) {
        if (targetArrayContainAll(resultForHandle.usefulIndexArray, validateIndexArray)) {
          oldObject.notZeroCount = resultForHandle.validateCount;
          oldObject.indexArray = resultForHandle.usefulIndexArray;
          oldObject.renders = resultForHandle.renderArray;
        }
      } else {
        oldObject.notZeroCount = resultForHandle.validateCount;
        oldObject.indexArray = resultForHandle.usefulIndexArray;
        oldObject.renders = resultForHandle.renderArray;
      }
    }
    if (labelCoverOtherLabel) {
      // span间隔再大点
      start = middle + 1;
    } else {
      end = middle - 1;
    }
  }
  return oldObject;
};

function targetArrayContainAll(targetArray, arr) {
  if (targetArray instanceof Array && arr) {
    let count = 0;
    for (let i = 0; i < arr.length; i++) {
      if (targetArray.indexOf(arr[i]) >= 0) {
        count = count + 1;
      }
    }
    return count === arr.length;
  }
  return false;
}

export interface Render {
  setVisible: Function;
  getSize(): { width: number; height: number };
  getRect(): Rect;
  calculate();
}

/**
 * fix me， 目前只有横向的类目轴使用， 纵向的类目轴需要验证
 */
export function calculateRenderForCategoryTest(param: {
  array: Array<any>;
  build: (p: any, index: any) => Render;
  matrix: Matrix;
  isVertical?: boolean;
  priorityInfo: { startIndex: number, interval: number };
  interval?: number;
  canvasRect?: Rect;
  showEndLabel?: boolean;
}) {
  const {
    array, build,  priorityInfo, interval,  canvasRect,  matrix,
    showEndLabel = false, isVertical = false,
  } = param;
  const intervalArray = buildIntervalArray(priorityInfo?.interval, array.length);


  if (!(array?.length > 0)) {
    return {
      indexArray: [],
      renders: [],
    };
  }

  if (interval >= 0) {
    const renders = [];
    const newInterval = interval + 1;
    const indexArray = [];
    for (let i = 0; i < array.length; i += newInterval) {
      const render: Render = build(array[i], i);
      renders.push(render);
      indexArray.push(i);
    }
    return { renders, indexArray };
  }

  const tempResult = innerCalculate({
    dataArray: array,
    build,
    matrix,
    isVertical,
    startIndex: priorityInfo.startIndex,
    intervalArray,
    validateIndexArray: [],
    canvasRect,
    newInterval: interval,
    showEndLabel,
  });
  let lastResult = tempResult;
  if (typeof interval === 'undefined' && priorityInfo.interval > 3 && array.length > 4 && tempResult.indexArray.length < 3) {
    // filter之后label太少，尝试再添加点label
    const factorArr = getNumFactor(priorityInfo.interval);
    if (factorArr.length > 2) {
      // 数组最后一个元素就是priorityInfo.interval,已经计算过，pop不计算。
      factorArr.pop();
      const newResult =  innerCalculate({
        dataArray: array,
        build,
        matrix,
        isVertical,
        startIndex: priorityInfo.startIndex,
        intervalArray: factorArr,
        validateIndexArray: tempResult.indexArray,
        canvasRect,
        newInterval: interval,
        showEndLabel,
      });
      if (newResult.indexArray.length > tempResult.indexArray.length) {
        lastResult = newResult;
      }
    }
  }
  if (showEndLabel) {
    // 保证渲染最后一个label
    const lastIndex = array.length - 1;
    // 创建一个tableRender
    const lastRender = build(array[lastIndex], lastIndex);
    if (lastRender) {
      // 获取rect范围
      const lastRect = handleRenderPosition(lastRender, matrix, lastIndex, isVertical);
      const newIndexArray = [];
      const renderArray = [];
      if (validateRect(lastRect)) {
        quicklyForEach(lastResult?.renders, (item, index) => {
          // 已经需要渲染的index
          const oldIndex = lastResult?.indexArray?.[index];
          // 需要渲染的rect范围
          const rect = handleRenderPosition(item, matrix, oldIndex, isVertical);
          if (index == 0 || (validateRect(rect) && !isIntersetByDirection(lastRect, rect, isVertical))) {
            // 如果label不与最后一个label重叠，或者是第一个label
            newIndexArray.push(oldIndex);
            renderArray.push(item);
          }
        });
      }
      newIndexArray.push(lastIndex);
      renderArray.push(lastRender);
      lastResult = {
        indexArray: newIndexArray,
        renders: renderArray,
      };
    }
  }
  return lastResult;
}

export function createLabelRender(labels, font, angle) {
  const labelRenders: any = [];
  if (labels) {
    labels.forEach((text) => {
      const rotateTextRender = new RotateTextRender(text, font);
      rotateTextRender.setAngle(angle);
      labelRenders.push(rotateTextRender);
    });
  }
  return labelRenders;
}

/**
 * 对齐 ECharts 的 axisLabel.showMinLabel / showMaxLabel。
 * 显式 false 时隐藏首/末端 label 及对应 axisTick；undefined / true 保持不动。
 * 若提供 values，则按相同数值合并隐藏（value 轴上可能出现同值的首/末 label）。
 */
export function applyShowMinMaxLabelToRenders(
  renders: Array<any>,
  axisParam: any,
  values?: Array<any>,
) {
  if (!renders?.length || !axisParam) return;
  // axisLabel.show === false 时整条 label 已被隐藏，再隐藏首/末会连带影响 ticks
  if (get(axisParam, 'axisLabel.show') === false) return;
  const hideMin = get(axisParam, 'axisLabel.showMinLabel') === false;
  const hideMax = get(axisParam, 'axisLabel.showMaxLabel') === false;
  if (!hideMin && !hideMax) return;

  const valueAt = Array.isArray(values)
    ? (i: number): number | null => {
      const v = values[i];
      const n = typeof v === 'object' && v !== null ? v?.value : v;
      const num = Number(n);
      return Number.isFinite(num) ? num : null;
    }
    : null;

  const hide = (startIdx: number, step: 1 | -1) => {
    const target = valueAt?.(startIdx);
    // category 轴 / 起点取不到数值：仅隐藏起点一项
    if (!valueAt || target === null) {
      renders[startIdx]?.setVisible?.(false);
      return;
    }
    for (let i = startIdx; i >= 0 && i < renders.length; i += step) {
      if (i !== startIdx && valueAt(i) !== target) break;
      renders[i]?.setVisible?.(false);
    }
  };

  if (hideMin) hide(0, 1);
  // P1-5：单 label（renders.length === 1）时也应生效；setVisible(false) 幂等，
  // 即便同时配置 hideMin/hideMax，同一 render 被重复隐藏无副作用
  if (hideMax) hide(renders.length - 1, -1);
}
/**
 *
 * @param maxValue 最大值
 * @param minValue 最小值
 * @param formatter 格式化函数
 */
export function getValueAxisLabels(maxValue, minValue, formatter) {
  // x轴 Label计算
  const scaleInfo = calculateAxisScale({ max: maxValue, min: minValue }, null);
  const xAxisLabels = createYAxisLabels(scaleInfo, formatter);
  return xAxisLabels;
}

export function calculateAxisScale(range: { min: number; max: number }, verticalAxis: any, labelCount = 5) {
  let count = 0;
  let scale = 1;
  let result: any = { maxSupport: 0, minSupport: 0, scale: 1 };
  const minInterval = verticalAxis ? verticalAxis.getFromAxisParam('minInterval') : null;
  const leaveSpace = verticalAxis ? verticalAxis.getFromAxisParam('leaveSpace') : false;
  const max = verticalAxis ? verticalAxis.getFromAxisParam('max') : null;
  const min = verticalAxis ? verticalAxis.getFromAxisParam('min') : null;
  let isValidate = false;
  if (range) {
    if (!equal(range.min, null) && !equal(range.max, null)) {
      result = calculateAxisData(range.min, range.max, verticalAxis, labelCount);
      if (!max && !min && leaveSpace) {
        const newRange = clone(range);
        if (result.maxSupport === range.max && range.max > 0) {
          newRange.max += getMagnitudes(range.max) * 0.1;
        }
        if (result.minSupport === range.min && range.min < 0) {
          newRange.min += getMagnitudes(range.min) * 0.1;
        }
        result = calculateAxisData(newRange.min, newRange.max, verticalAxis, labelCount);
      }
      scale = result.scale;
      // 设置最小间隔为1
      if (minInterval >= 1 && scale < 1) {
        scale = minInterval;
      }
      // || 1 的含义，如果所有值都是0的情况下，y轴最大值显示为1
      count = (result.maxSupport - result.minSupport) / scale || 1;
      // FIXME count如果不是整数，取整 + 1
      if (String(count).indexOf('.') > -1) {
        count = parseInt(count.toFixed(0), 10) + 1;
      }
      isValidate = true;
    }
  }
  return {
    scale,
    count,
    minSupport: result.minSupport,
    maxSupport: result.maxSupport,
    isValidate,
    valueObjectArray: result.valueObjectArray,
  };
}


function getSupportRange({
  min,
  maxValue,
  minValue,
  maxMagnitudes,
  minMagnitudes,
  absMaxValue,
  absMinValue,
  maxCount,
}) {
  let total = 0;
  let minSupport = minValue;
  let maxSupport = maxValue;
  let scale = maxMagnitudes;
  if (maxValue === minValue && maxValue === 0) {
  } else if (minValue < 0 && maxValue > 0) {
    if (maxMagnitudes / minMagnitudes > 10) {
      // 同时存在正负值
      total = absMaxValue + maxMagnitudes;
    } else if (maxMagnitudes / minMagnitudes < 0.1) {
      total = absMinValue + minMagnitudes;
    } else {
      total = absMinValue + absMaxValue;
    }
    const value = total / maxCount;
    const spanMagnitudes = getMagnitudes(value);
    scale = Math.ceil(accDiv(value, spanMagnitudes)) * spanMagnitudes;
    maxSupport = Math.ceil(absMaxValue / scale) * scale;
    minSupport = minValue < 0 ? -Math.ceil(absMinValue / scale) * scale : Math.ceil(absMinValue / scale) * scale;
  } else if (minValue >= 0) {
    // 全是正值
    total = absMaxValue - getMax(min, 0);
    const value = total / maxCount;
    const spanMagnitudes = getMagnitudes(value);
    scale = accMul(Math.ceil(accDiv(value, spanMagnitudes)), spanMagnitudes);
    maxSupport = accMul(Math.ceil(accDiv(absMaxValue, scale)), scale);
    minSupport = getMax(min, 0);
    // if (min) {
    //     minSupport = min;
    // }
    // if (max) {
    //     maxSupport = max;
    // }
  } else if (maxValue < 0) {
    // 全是负值
    total = absMinValue;
    const value = total / maxCount;
    const spanMagnitudes = getMagnitudes(value);
    scale = Math.ceil(accDiv(value, spanMagnitudes)) * spanMagnitudes;
    maxSupport = 0;
    minSupport = minValue < 0 ? -Math.ceil(absMinValue / scale) * scale : Math.ceil(absMinValue / scale) * scale;
  }
  return {
    minSupport: minSupport === undefined ? 0 : minSupport,
    maxSupport: maxSupport === undefined ? 1 : maxSupport,
    scale,
  };
}

/**
 * y轴划分，如果y的范围是[1-81],会划分为[0,20,40,60,80,100],20为一个单位。如果y的范围是[20-101],会划分为[0,30,60,90,120]，30为一个单位
 * @param minValue
 * @param maxValue
 * @param maxCount
 */
function calculateAxisData(minVal, maxVal, verticalAxis, maxCount) {
  // let total = 0;
  const min =  verticalAxis?.getFromAxisParam('min');
  const max =  verticalAxis?.getFromAxisParam('max');
  const minValue = getMin(minVal, min);
  const maxValue = getMax(maxVal, max);
  const absMinValue = Math.abs(minValue);
  const absMaxValue = Math.abs(maxValue);
  const minMagnitudes = getMagnitudes(minValue);
  const maxMagnitudes = getMagnitudes(maxValue);
  const supportRange = getSupportRange({
    min,
    maxValue,
    minValue,
    maxMagnitudes,
    minMagnitudes,
    absMaxValue,
    absMinValue,
    maxCount,
  });

  const { maxSupport, minSupport } = supportRange;
  let scale = supportRange.scale;

  // FIXME 这里增加maxCount的数量的考虑 { maxSupport: maxSupport, minSupport: minSupport, scale: scale };
  // return { maxSupport: maxSupport, minSupport: minSupport, scale: scale };
  // return { maxSupport: maxSupport, minSupport: minSupport, scale: maxSupport/scale > maxCount? scale * 2:scale };

  scale = maxSupport / scale > maxCount ? scale * 2 : scale;

  // FIXME 这里增加maxCount的数量的考虑 { maxSupport: maxSupport, minSupport: minSupport, scale: scale };
  // return { maxSupport: maxSupport, minSupport: minSupport, scale: scale };
  const result = { maxSupport, minSupport, scale } as any;

  if (isNum(max) || isNum(min)) {
    const mi = getMax(min, minSupport);
    const ma = getMin(max, maxSupport);
    const start = Math.floor(min / scale) * scale;
    const valueObjectArray: Array<{ value: number; important: boolean }> = [];
    for (let i = 0; i < maxCount; i++) {
      const v = start + i * scale;
      if (v > mi && v < ma) {
        valueObjectArray.push({ value: v, important: false });
      }
    }
    if (isNum(mi)) {
      valueObjectArray.unshift({ value: mi, important: mi !== minSupport });
    }
    if (isNum(ma)) {
      valueObjectArray.push({ value: ma, important: ma !== maxSupport });
    }
    result.minSupport = mi;
    result.maxSupport = ma;
    result.valueObjectArray = valueObjectArray;
  } else if (scale !== 0) {
    const c = Math.ceil(Math.abs((maxSupport - minSupport) / scale)) + 1;
    const valueObjectArray: Array<{ value: number; important: boolean }> = [];
    for (let i = 0; i < c; i++) {
      const v = accAdd(minSupport, accMul(i, scale));
      if (v <= maxSupport) {
        valueObjectArray.push({ value: v, important: false });
      }
    }
    result.valueObjectArray = valueObjectArray;
  }
  return result;
}

/**
 * 数量级计算，例如50的数量级是10， 60的数量级是100， 0.2的数量级是0.1， 0.7的数量级是1
 * 20001的数量级是 10000
 * @param value
 */
export function getMagnitudes(val) {
  const pow = getPow(val);
  let m = 1;
  if (pow > 0) {
    m = Number(`1e+${pow.toString()}`);
  } else if (pow < 0) {
    m = Number(`1e${pow.toString()}`);
  }
  if (isNum(m)) {
    return m;
  }
  // Math.pow(10,-5) = 0.000009999999999999999
  // return Math.pow(10, pow);
  return 10 ** pow;
}

export function createYAxisLabels(scaleInfo, formatter) {
  const yAxisData: any = [];
  // let result = calculateAxisScale(range, verticalAxis, labelCount);
  // if (result.validate != true) {
  //     return [];
  // }
  if (scaleInfo.isValidate !== true) {
    return [];
  }
  const length = get(scaleInfo.valueObjectArray, 'length', 0);
  for (let i = 0; i < length; i++) {
    let value = get(scaleInfo.valueObjectArray[i], 'value');
    if (formatter) {
      value = formatter(value);
      if (typeof value === 'number') {
        yAxisData.push(`${value}`);
      } else if (typeof value === 'string') {
        yAxisData.push(value);
      }
    } else {
      yAxisData.push(`${value}`);
    }
  }
  return yAxisData;
}

export function formatAxisLabels(axisData, formatter) {
  const xAxisLabels: any = [];
  if (equal(axisData, null)) {
    return xAxisLabels;
  }

  for (let i = 0; i < axisData.length; i++) {
    let text = axisData[i];
    if (formatter) {
      text = formatter(text, i);
      if (typeof text === 'number') {
        xAxisLabels.push(`${text}`);
      } else if (typeof text === 'string') {
        xAxisLabels.push(text);
      }
    } else {
      xAxisLabels.push(text);
    }
  }
  return xAxisLabels;
}

export function createEmptyPaddings() {
  return {
    paddingTop: 0,
    paddingRight: 0,
    paddingBottom: 0,
    paddingLeft: 0,
  };
}
