import { createWorldMatrix, pointMultiplyMatrix } from '../utils/matrixUtil';
import DataContainer from '../dataContainer';
import {
  unionRect,
  quicklyForEach,
  getIndexRangeFromPercent,
  getByPath,
  simpleFilter,
  setByPath,
  getRectCenter,
  getRangeFromRangArray,
  isNum,
  cloneArray,
  getMax,
  equal,
  quicklyFindInArray,
} from '../utils/commonUtil';
import {
  rectMinusRect,
  rectMinusPaddings,
  buildPath,
  sealPoints,
  validateRect,
  calculateRect,
} from '../utils/drawUtil';
import { AXIS_TYPE, ChartTypeEnum } from '../utils/constant';
import AbstractAxis, { AxisLineRange } from './AbstractAxis';
import RotateTextRender from '../render/rotateTextRender';
import { SeriesMap, AxisClassify } from '../option/optionManager';
import { createEmptyPaddings, isCategoryAxisConfig } from './AxisUtils';
import { ValueRange } from '../interface/ValueRange';
import HorizontalValueAxis from './horizontalValueAxis';
import VerticalCategoryAxis from './verticalCategoryAxis';
import HorizontalCategoryAxis from './horizontalCategoryAxis';
import verticalValueAxis from './verticalValueAxis';
import Rect from '../interface/Rect';
import PrimitivePoint, { IndexPoint } from '../interface/PrimitivePoint';
import { getValueRangeNew } from '../data-manage/valueRangeDataManager';

export class Coordinate {
  public static isCategoryAxis(axis: AbstractAxis) {
    return isCategoryAxisConfig(axis);
  }
  public width = 0; // coordinate 的宽度
  public height = 0; // coordinate 的高度
  public x = 0; // 左上角x
  public y = 0; // 左上角y
  public yAxisLength = 0; // 轴的长度
  public verticalAxisArray: Array<AbstractAxis> = []; // 垂直轴数组
  public horizontalAxisArray: Array<AbstractAxis> = []; // 水平轴数组
  public dataContainer: DataContainer;
  public startPercent = 0; // dataZoom 左值，从progressBar读取
  public endPercent = 1; // dataZoom右值，从progressBar读取
  public origin: any = {}; // coordinateRect的左下角
  public needRefreshFlag = true; // 是否重新调用draw方法
  // public _needCalculate = true; // 是否需要重新调用calculate
  public eventHandler;
  public ignoreRounded = false; // 是否取整
  public id; // id
  public visible = true; // 是否可见
  public viewRect; // 矩形范围
  public seriesMap: { xFirstMap: SeriesMap; yFirstMap: SeriesMap };
  // 横轴、纵轴、类目轴、数值轴的索引分类
  public classify: AxisClassify;
  public showStat = false;
  public thresholdMap = {};
  public topPercent = 1;
  public bottomPercent = 0;
  public canvasRect: Rect;
  /**
   * 获取id
   * @returns
   */
  public getId() {
    return this.id;
  }
  /**
   * 设置id
   * @param id
   */
  public setId(id) {
    this.id = id;
  }
  public setCanvasRect(rect: Rect) {
    this.canvasRect = rect;
  }
  /**
   * 设置左上角x
   * @param x
   */
  public setX(x) {
    this.x = x;
  }
  /**
   * 获取左上角x
   * @returns
   */
  public getX() {
    return this.x;
  }
  /**
   * 设置左上角y值
   * @param y
   */
  public setY(y) {
    this.y = y;
  }
  /**
   * 获取左上角y值
   * @returns
   */
  public getY() {
    return this.y;
  }
  /**
   * 设置分类map
   * @param classify
   */
  public setClassify(classify: AxisClassify) {
    this.classify = classify;
  }
  /**
   * 获取分类map
   * @returns
   */
  public getClassify(): AxisClassify {
    return this.classify;
  }
  /**
   * 设置datacontainer
   * @param dataContainer
   */
  public setDataContainer(dataContainer: DataContainer) {
    this.dataContainer = dataContainer;
  }
  /**
   * 是否为stat模式
   * @param showStat
   */
  public setStat(showStat) {
    this.showStat = showStat;
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    return this.visible;
  }
  public setStartPercent(startPercent) {
    this.startPercent = startPercent;
  }
  public setEndPercent(endPercent) {
    this.endPercent = endPercent;
  }
  public setTopPercent(topPercent) {
    this.topPercent = topPercent;
  }
  public getTopPercent() {
    return this.topPercent;
  }
  public setBottomPercent(bottomPercent) {
    this.bottomPercent = bottomPercent;
  }
  public getBottomPercent() {
    return this.bottomPercent;
  }
  /**
   * 设置水平轴数组
   * @param horizontalAxisArray
   */
  public setHorizontalAxisArray(horizontalAxisArray) {
    this.horizontalAxisArray = horizontalAxisArray;
  }
  /**
   * 获取水平轴数组
   * @returns
   */
  public getHorizontalAxisArray() {
    return this.horizontalAxisArray;
  }
  /**
   * 设置垂直轴数组
   * @param verticalAxisArray
   */
  public setVerticalAxisArray(verticalAxisArray) {
    this.verticalAxisArray = verticalAxisArray;
  }
  /**
   * 获取垂直轴数组
   * @returns
   */
  public getVerticalAxisArray() {
    return this.verticalAxisArray;
  }
  public setRounded(rounded) {
    this.ignoreRounded = rounded === true;
  }
  public setEventHandler(eventHandler) {
    this.eventHandler = eventHandler;
  }
  /**
   * 设置宽度
   * @param width
   */
  public setWidth(width) {
    this.width = width;
  }
  /**
   * 获取宽度
   * @returns
   */
  public getWidth() {
    return this.width;
  }
  /**
   * 设置seriemap
   * @param map
   */
  public setSeriesMap(map: { xFirstMap: SeriesMap; yFirstMap: SeriesMap }) {
    this.seriesMap = map;
  }
  /**
   * 获取seriemap
   * @returns
   */
  public getSeriesMap(): { xFirstMap: SeriesMap; yFirstMap: SeriesMap } {
    return this.seriesMap;
  }
  /**
   * 设置高度
   * @param height
   */
  public setHeight(height) {
    this.height = height;
  }
  /**
   * 获取高度
   * @returns
   */
  public getHeight() {
    return this.height;
  }
  // getYAxisLength() {
  //     return this.yAxisLength;
  // }


  /**
   * 获取尺寸
   * @returns
   */
  public getSize() {
    return { width: this.width, height: this.height };
  }
  /**
   * 设置原点
   * @param x
   * @param y
   */
  public setOrigin(x, y) {
    this.origin = this.origin || {};
    this.origin.x = x;
    this.origin.y = y;
  }
  /**
   * 获取原点
   * @returns
   */
  public getOrigin() {
    return { x: this.origin.x, y: this.origin.y };
  }
  /**
   * 获取viewrect
   * @returns
   */
  public getViewRect() {
    return { x: this.x, y: this.y, width: this.getWidth(), height: this.getHeight() };
  }
  /**
   * 是否需要刷新
   * @returns
   */
  public needRefresh = function () {
    return this.needRefreshFlag;
  };
  /**
   * 花心
   */
  public refresh() {
    this.needRefreshFlag = true;
  }
  /**
   * draw方法
   * @param ctx
   */
  public draw(ctx) {
    // 纵轴的分隔线是横线，只会和横轴的轴线重合；横轴的分隔线是竖线，只会和纵轴的轴线重合。
    // 与可见轴线重合的分隔线不再绘制，否则两条半透明线叠加后会明显偏深
    const horizontalAxisLineRanges = this.getAxisLineRanges(this.horizontalAxisArray);
    const verticalAxisLineRanges = this.getAxisLineRanges(this.verticalAxisArray);
    for (let i = 0; i < this.verticalAxisArray.length; i++) {
      const verticalAxis = this.verticalAxisArray[i];
      verticalAxis.draw(ctx, horizontalAxisLineRanges);
    }
    for (let i = 0; i < this.horizontalAxisArray.length; i++) {
      const horizontalAxis = this.horizontalAxisArray[i];
      horizontalAxis.draw(ctx, verticalAxisLineRanges);
    }

    this.drawThreshold(ctx);

    this.needRefreshFlag = false;
  }

  /**
   * 汇总一组轴里可见轴线的绘制范围
   * @param axes 同一方向的轴
   */
  private getAxisLineRanges(axes: Array<AbstractAxis>): Array<AxisLineRange> {
    const ranges: Array<AxisLineRange> = [];
    quicklyForEach(axes, (axis) => {
      const range = axis?.getAxisLineRange?.();
      if (range) {
        ranges.push(range);
      }
    });
    return ranges;
  }

  /**
   * 根据所索引从水平轴数组获取水平轴
   * @param index
   * @returns
   */
  public getHorizontalAxisByIndex(index) {
    return this.horizontalAxisArray[index];
  }
  /**
 * 根据所索引从垂直轴数组获取垂直轴
 * @param index
 * @returns
 */
  public getVerticalAxisByIndex(index) {
    return this.verticalAxisArray[index];
  }
  /**
 * 是否是value轴
 * @param axis
 * @returns
 */
  public isValueAxis(axis: AbstractAxis) {
    return axis && axis.type === AXIS_TYPE.VALUE;
  }
  /**
 * 处理value轴数据
 * @param defaultYLabel
 * @param yAxisLength
 * @returns
 */
  public handleYAxisData(defaultYLabel: Array<string>, yAxisLength) {
    const result: Array<string> = [];
    let height = 0;
    const textRender = new RotateTextRender();

    for (let i = 0; i < defaultYLabel.length; i++) {
      textRender.setText(defaultYLabel[i]);
      const size = textRender.getSize();
      if (size && height + size.height < yAxisLength) {
        result.push(defaultYLabel[i]);
        height = height + size.height;
      } else {
        return result;
      }
    }
    return result;
  }

  public valueHasZoom() {
    const topPercent = this.getTopPercent();
    const bottomPercent = this.getBottomPercent();
    if ((isNum(topPercent) && topPercent !== 1 && isNum(topPercent)) || (isNum(bottomPercent) && bottomPercent !== 0)) {
      return true;
    }
    return false;
  }
  /**
 * 计算布局
 */
  public calculate() {
    // let wholeRect: any = {};
    // // 减去label，padding获取的真实原点的位置

    const width = this.getWidth();
    const height = this.getHeight();
    const twoSeriesMap: { xFirstMap: SeriesMap; yFirstMap: SeriesMap } = this.getSeriesMap();
    const result = this.getClassify();

    const container: DataContainer = this.dataContainer;

    const getCategoryByValueAxisIndex = (valueAxisIndex, valueAxisIsVertical: boolean) => {
      // fix me
      let categoryAxis;
      if (valueAxisIsVertical) {
        const map = getByPath(twoSeriesMap, ['yFirstMap', valueAxisIndex]);
        if (map) {
          const indexArray = Object.keys(map);
          categoryAxis =  quicklyFindInArray(indexArray, (index) => {
            const axis = this.horizontalAxisArray[index];
            if (axis instanceof HorizontalCategoryAxis) {
              return axis;
            }
          });
        } else {
          quicklyFindInArray(this.horizontalAxisArray, (axis: AbstractAxis) => {
            if (!axis?.isValueAxis?.()) {
              return axis;
            }
          });
        }
      } else {
        // fix me
        const map = getByPath(twoSeriesMap, ['xFirstMap', valueAxisIndex]);
        if (map) {
          const indexArray = Object.keys(map);
          categoryAxis =  quicklyFindInArray(indexArray, (index) => {
            const axis = this.verticalAxisArray[index];
            if (axis instanceof VerticalCategoryAxis) {
              return axis;
            }
          });
        } else {
          quicklyFindInArray(this.verticalAxisArray, (axis: AbstractAxis) => {
            if (!axis?.isValueAxis?.()) {
              return axis;
            }
          });
        }
      }
      return categoryAxis;
    };

    /**
     * 处理取值范围
     * @param index
     * @param isVertical
     * @returns
     */
    const handleRange = (index, isVertical): ValueRange => {
      // 数值横轴上若存在以 x 分量定位的系列（散点图），横轴范围取自这些系列的 x 分量。
      // 此时没有配对的类目轴，不能用类目长度去推 dataZoom 索引窗口。
      if (!isVertical && container.hasXComponentSeries(index)) {
        const xRange = container.getXComponentValueRange(index);
        if (xRange && isNum(xRange.min) && isNum(xRange.max)) {
          return { ...xRange, validate: true };
        }
        return { validate: false };
      }
      const categoryAxis = getCategoryByValueAxisIndex(index, isVertical);
      let axisData = [];
      let maxData = [];
      if (categoryAxis) {
        axisData = categoryAxis.getFromAxisParam('data', []);
        maxData = cloneArray(categoryAxis.getFromAxisParam('maxData', []));
      }
      let maxSize = getMax(maxData?.length, axisData.length);
      if (!maxSize && !categoryAxis) {
        // 双数值轴下没有类目轴提供索引长度。若不兜底，按索引定位的系列（如折线）
        // 会拿到空区间从而不参与数值域计算，导致坐标轴范围只反映散点、折线被画到画布外。
        // 必须与 CoordinateControl.getCoordinateInfo() 的绘制索引区间保持一致。
        maxSize = container.getMaxIndexedDataLength(index);
      }
      const { startIndex, endIndex } = getIndexRangeFromPercent(maxSize, this.startPercent, this.endPercent);
      const maxDataValueRange = getValueRangeNew(maxData, startIndex, endIndex, undefined, undefined);
      let valueRange;
      if (isVertical) {
        valueRange = container.getAreaValueRangeByYIndex(index, startIndex, endIndex);
      } else {
        valueRange = container.getAreaValueRangeByXIndex(index, startIndex, endIndex);
      }
      // 合并取值范围
      const lastValueRange = getRangeFromRangArray([maxDataValueRange, valueRange]);
      if (lastValueRange && isNum(lastValueRange.min) && isNum(lastValueRange.max)) {
        return { ...lastValueRange, validate: true };
      }
      return { validate: false };
    };

    let maxTitleWidth = 0;
    let maxTitleHeight = 0;
    let titleBottomHeight = 0;
    cloneArray(result.horizontal.category)
      .concat(cloneArray(result.horizontal.value))
      .forEach((index) => {
        const axis = this.getHorizontalAxisByIndex(index);
        const titleRender = axis.getTitleRender();
        const size = titleRender.getSize();
        const param = axis.getAxisParam();
        const position = getByPath(param, ['title', 'position']);
        if (position === 'bottom') {
          titleBottomHeight = getByPath(size, ['height'], 0);
        } else {
          const width = getByPath(size, ['width'], 0);
          maxTitleWidth = Math.max(width, maxTitleWidth);
        }
      });

    cloneArray(result.vertical.category)
      .concat(cloneArray(result.vertical.value))
      .forEach((index) => {
        const axis = this.getVerticalAxisByIndex(index);
        const param = axis.getAxisParam();
        const titleRender = axis.getTitleRender();
        const size = titleRender.getSize();
        const height = getByPath(size, ['height'], 0);
        const position = getByPath(param, ['title', 'position']);
        if (!(position === 'middle' || position === 'center')) {
          // 顶部轴标题绘制时会向上偏移 gap，布局时需预留这段距离。
          const gap = getByPath(param, ['title', 'gap'], 0);
          const topGap = position === 'end' && titleRender.getText() && isNum(gap) ? Math.max(0, gap) : 0;
          maxTitleHeight = Math.max(height + topGap, maxTitleHeight);
        }
      });

    const lastHeight = height - titleBottomHeight - maxTitleHeight;
    const lastWidth = width - maxTitleWidth;
    const origin = { x: this.x, y: this.y + height - titleBottomHeight };

    const coordinateRect = { x: origin.x, y: origin.y - lastHeight, width: lastWidth, height: lastHeight };
    // // 平移坐标轴
    // // 计算方向，矩形的中心
    const center = getRectCenter(coordinateRect);

    const yAxisLength = lastHeight;
    const xAxisLength = lastWidth;

    const calculateAllAxis = (
      origin, length,
      width, xLength, yLength, { center },
      calculateRect = false,
    ) => {
      let wholeRect;
      quicklyForEach(result.value.horizontal, (index) => {
        const range = handleRange(index, false);
        const axis: HorizontalValueAxis = this.horizontalAxisArray[index] as HorizontalValueAxis;
        if (axis) {
          const start = { x: origin.x, y: origin.y };
          if (index !== 0) {
            start.y = origin.y - yLength;
          }
          // 设置起点
          axis.setStart(start);
          // 设置中心大概位置
          axis.setCenter(center);
          axis.setHighPercent(this.getTopPercent());
          axis.setLowPercent(this.getBottomPercent());
          // 设置取值范围
          axis.setValueRange(range);
          // 设置原点
          axis.setOrigin({ ...origin });
          axis.setLength(width);
          axis.setAxisLength(xLength);
          axis.setCanvasRect({ ...this.canvasRect });
          // 设置分隔线长度
          axis.setSplitLineLength(yLength);
          // 计算位置
          axis.calculate();
          // const inside = axis.getFromAxisParam('axisLabel.inside') === true;
          if (calculateRect) {
            const axisRect = axis.getViewRect();
            wholeRect = unionRect(axisRect, wholeRect);
          }
        }
      });

      quicklyForEach(result.value.vertical, (index) => {
        const range = handleRange(index, true);
        const axis: verticalValueAxis = this.verticalAxisArray[index] as verticalValueAxis;
        if (axis) {
          const start = { ...origin };
          if (index !== 0) {
            start.x = origin.x + xLength;
          }
          // 设置起点
          axis.setStart(start);
          // 设置中心大改位置
          axis.setCenter(center);
          axis.setHighPercent(this.getTopPercent());
          axis.setLowPercent(this.getBottomPercent());
          // 设置取值范围
          axis.setValueRange(range);
          // 设置原点
          axis.setOrigin({ ...origin });
          // 设置长度
          axis.setLength(height);
          axis.setAxisLength(yLength);
          axis.setCanvasRect({ ...this.canvasRect });
          // 设置分隔线长度
          axis.setSplitLineLength(xLength);
          // 计算位置
          axis.calculate();
          // const inside = axis.getFromAxisParam('axisLabel.inside') === true;
          if (calculateRect) {
            const axisRect = axis.getViewRect();
            wholeRect = unionRect(axisRect, wholeRect);
          }
        }
      });

      quicklyForEach(result.category.vertical, (index) => {
        const axis: VerticalCategoryAxis = this.verticalAxisArray[index] as VerticalCategoryAxis;
        if (axis) {
          const start = { ...origin };
          if (index !== 0) {
            start.x = origin.x + xLength;
          }
          // 设置起点
          axis.setStart(start);
          axis.setStartPercent(this.startPercent);
          axis.setEndPercent(this.endPercent);
          axis.setHighPercent(this.getTopPercent());
          axis.setLowPercent(this.getBottomPercent());
          // 设置中心大概位置
          axis.setCenter(center);
          // 设置分隔线长度
          axis.setSplitLineLength(xLength);
          // 设置原点
          axis.setOrigin({ x: origin.x, y: origin.y });
          axis.setLength(height);
          axis.setAxisLength(yLength);
          axis.setCanvasRect({ ...this.canvasRect });
          // 计算位置
          axis.calculate();
          // const inside = axis.getFromAxisParam('axisLabel.inside') === true;
          if (calculateRect) {
            const axisRect = axis.getViewRect();
            wholeRect = unionRect(axisRect, wholeRect);
          }
        }
      });

      quicklyForEach(result.category.horizontal, (index) => {
        const axis: HorizontalCategoryAxis = this.horizontalAxisArray[index] as HorizontalCategoryAxis;
        if (axis) {
          const start = { ...origin };
          if (index !== 0) {
            start.y = origin.y - yAxisLength;
          }
          // 设置起点
          axis.setStart(start);
          axis.setStartPercent(this.startPercent);
          axis.setEndPercent(this.endPercent);
          axis.setHighPercent(this.getTopPercent());
          axis.setLowPercent(this.getBottomPercent());
          // 设置中心大概位置
          axis.setCenter(center);
          // 设置分隔线长度
          axis.setSplitLineLength(yLength);
          // 设置原点
          axis.setOrigin({ x: origin.x, y: origin.y });
          axis.setLength(length);
          axis.setAxisLength(xLength);
          axis.setCanvasRect({ ...this.canvasRect });
          // 计算位置
          axis.calculate();
          // const inside = axis.getFromAxisParam('axisLabel.inside') === true;
          if (calculateRect) {
            const axisRect = axis.getViewRect();
            wholeRect = unionRect(axisRect, wholeRect);
          }
        }
      });
      return wholeRect;
    };

    const allRect = calculateAllAxis(
      origin,
      lastWidth,
      lastHeight,
      xAxisLength,
      yAxisLength,
      { center },
      true,
    ) || coordinateRect;
    let paddings = rectMinusRect(coordinateRect, allRect);
    if (this.showStat) {
      paddings = {
        paddingBottom: 0,
        paddingLeft: 0,
        paddingRight: 0,
        paddingTop: 0,
      };
    }
    // 去掉padding
    const newRect = rectMinusPaddings(coordinateRect, paddings);
    const newCenter = getRectCenter(newRect);
    this.setOrigin(newRect.x, newRect.y + newRect.height);
    calculateAllAxis(
      { x: newRect.x, y: newRect.y + newRect.height },
      newRect.width,
      newRect.height,
      newRect.width,
      newRect.height,
      { center: newCenter },
      false,
    );
  }
  /**
 * 计算rect
 * @param horizontalAxis
 * @param verticalAxis
 * @returns
 */
  getTargetRect(horizontalAxis, verticalAxis) {
    if (!horizontalAxis || !verticalAxis) {
      return null;
    }
    const origin = { ...horizontalAxis.getOrigin() };
    const xAxisLength = horizontalAxis.getAxisLength();
    const yAxisLength = verticalAxis.getAxisLength();

    // 双数值轴下没有类目轴贡献 boundaryGap 留白，兜底为零 padding
    let matrixPaddings = createEmptyPaddings();
    if (!horizontalAxis.isValueAxis()) {
      matrixPaddings = horizontalAxis.getMatrixPaddings() || matrixPaddings;
    } else if (!verticalAxis.isValueAxis()) {
      matrixPaddings = verticalAxis.getMatrixPaddings() || matrixPaddings;
    }
    const targetRect = {
      x: origin.x + matrixPaddings.paddingLeft,
      y: origin.y - matrixPaddings.paddingBottom,
      width: xAxisLength - matrixPaddings.paddingLeft - matrixPaddings.paddingRight,
      height: yAxisLength - matrixPaddings.paddingTop - matrixPaddings.paddingBottom,
    };

    return targetRect;
  }
  /**
   * 横纵轴均为数值轴时的变换矩阵。
   * 逻辑坐标即数据坐标 (xValue, yValue)，两根轴各自贡献 scaleInfo，不做 x/y 轴向交换。
   * @param horizontalAxis
   * @param verticalAxis
   * @returns
   */
  private createValueValueTransformMatrix(horizontalAxis: AbstractAxis, verticalAxis: AbstractAxis) {
    const hScale: any = horizontalAxis.getScaleInfo();
    const vScale: any = verticalAxis.getScaleInfo();
    if (!hScale || !vScale) {
      return;
    }
    const xMin = isNum(hScale.minSupport) ? hScale.minSupport : 0;
    const xMax = isNum(hScale.maxSupport) ? hScale.maxSupport : 1;
    const yMin = isNum(vScale.minSupport) ? vScale.minSupport : 0;
    const yMax = isNum(vScale.maxSupport) ? vScale.maxSupport : 1;
    const sourceRect = {
      x: xMin,
      y: yMin,
      // 取值范围退化为单点时给一个非零跨度，避免缩放比为 0
      width: (xMax - xMin) || 1,
      height: (yMax - yMin) || 1,
    };
    const targetRect = this.getTargetRect(horizontalAxis, verticalAxis);
    if (!validateRect(targetRect)) {
      return;
    }
    const xInverse = true === getByPath(horizontalAxis.getAxisParam(), ['inverse'], false);
    const yInverse = true === getByPath(verticalAxis.getAxisParam(), ['inverse'], false);
    // 常规朝向下 targetRect.y 是绘图区底边，靠 yMirror 让数值增大方向朝上；
    // 纵轴 inverse 时改为以顶边为基准且不做镜像，数值增大方向朝下
    const rect = yInverse
      ? { ...targetRect, y: targetRect.y - targetRect.height }
      : targetRect;
    return createWorldMatrix(sourceRect, rect, !yInverse, false, xInverse);
  }

  /**
 * 根据x轴y轴索引获取数据的变换矩阵
 * @param xAxisIndex
 * @param yAxisIndex
 * @returns
 */
  public createTransformMatrix(xAxisIndex = 0, yAxisIndex = 0) {
    const verticalAxis = this.getVerticalAxisByIndex(yAxisIndex);
    const horizontalAxis = this.getHorizontalAxisByIndex(xAxisIndex);
    if (equal(verticalAxis, null) || equal(horizontalAxis, null)) {
      return;
    }
    if (horizontalAxis.isValueAxis() && verticalAxis.isValueAxis()) {
      return this.createValueValueTransformMatrix(horizontalAxis, verticalAxis);
    }
    let axisData = [];
    let scaleInfo;
    // let boundaryWidth = 0;
    if (!horizontalAxis.isValueAxis()) {
      axisData = horizontalAxis.getFromAxisParam('data', []);
      scaleInfo = verticalAxis.getScaleInfo();
      // boundaryWidth = horizontalAxis.getBoundaryGapWidth();
    } else if (!verticalAxis.isValueAxis()) {
      axisData = verticalAxis.getFromAxisParam('data', []);
      scaleInfo = horizontalAxis.getScaleInfo();
      // boundaryWidth = verticalAxis.getBoundaryGapWidth();
    }
    if (!scaleInfo) {
      scaleInfo = {} as any;
    }
    const size = axisData.length;
    const { startIndex, endIndex } = getIndexRangeFromPercent(size, this.startPercent, this.endPercent);

    const origin = { ...horizontalAxis.getOrigin() };
    const xAxisLength = horizontalAxis.getAxisLength();
    const yAxisLength = verticalAxis.getAxisLength();

    const count = endIndex - startIndex;
    const sourceRect = {
      x: 0,
      y: scaleInfo.minSupport || 0,
      width: count || 1,
      height: scaleInfo.maxSupport - scaleInfo.minSupport || 1,
    };

    let targetRect = this.getTargetRect(horizontalAxis, verticalAxis);

    if (count === 0) {
      // 只有一个元素的时候
      if (horizontalAxis.isValueAxis() === false) {
        targetRect = {
          x: origin.x + xAxisLength / 2,
          y: origin.y,
          width: xAxisLength / 2, // 只占x的一半
          height: yAxisLength,
        };
      } else if (verticalAxis.isValueAxis() === false) {
        targetRect = {
          x: origin.x,
          y: origin.y - yAxisLength / 2,
          height: yAxisLength, // 沾满整个y轴的全部
          width: xAxisLength,
        };
      }
    }
    const isXMirror = true === getByPath(verticalAxis.getAxisParam(), ['inverse'], false) && count >= 1;
    const worldMatrix = createWorldMatrix(
      sourceRect,
      targetRect,
      true,
      verticalAxis.isValueAxis() === false,
      isXMirror,
    );
    return worldMatrix;
  }

  /**
   * 坐标轴实际的宽高，不包含文字
   */
  public getCoordinateRect() {
    const origin = this.getOrigin();
    let originRect: Rect = { x: origin.x, y: origin.y, width: 0, height: 0 };
    const points: Array<{ x: number; y: number }> = [];
    quicklyForEach(this.horizontalAxisArray, (axis) => {
      const start = axis.getStart();
      const end = axis.getEnd();
      points.push(start);
      points.push(end);
    });

    quicklyForEach(this.verticalAxisArray, (axis) => {
      const start = axis.getStart();
      const end = axis.getEnd();
      points.push(start);
      points.push(end);
    });

    const rect = calculateRect(points);
    if (validateRect(rect)) {
      originRect = unionRect(rect, originRect);
    }
    return originRect;
  }
  /**
 * 计算阈值
 */
  public computeThreshold() {
    this.thresholdMap = {};
    this.dataContainer.getPipelines().forEach((pipeline) => {
      if (!(pipeline.getSeriesType() === ChartTypeEnum.line)) {
        return;
      }
      const yAxisIndex = pipeline.getYAxisIndex();
      const xAxisIndex = pipeline.getXAxisIndex();
      const obj = getByPath(this.thresholdMap, [yAxisIndex, xAxisIndex]);
      if (!obj && yAxisIndex >= 0 && xAxisIndex >= 0) {
        const horizontalAxis = this.getHorizontalAxisByIndex(xAxisIndex);
        const verticalAxis = this.getVerticalAxisByIndex(yAxisIndex);
        if (!horizontalAxis || !verticalAxis) {
          return;
        }
        const categoryAxis = verticalAxis.isValueAxis() ? horizontalAxis : verticalAxis;
        const valueAxis = verticalAxis.isValueAxis() ? verticalAxis : horizontalAxis;

        const xAxisData = categoryAxis.getFromAxisParam('data', []);
        const size = getByPath(xAxisData, ['length']);
        const { startIndex, endIndex } = getIndexRangeFromPercent(size, this.startPercent, this.endPercent);
        const { rectArray, areaArray, fillAreaArray, lineColor, backgroundColor } = valueAxis.calculateThresholdArea(
          startIndex,
          endIndex,
        );
        const matrix = this.createTransformMatrix(xAxisIndex, yAxisIndex);
        if (matrix) {
          const transformToPos = (twoLineArray: Array<Array<Array<IndexPoint>>>) => simpleFilter(
            twoLineArray,
            (twoLine: Array<Array<IndexPoint>>) => simpleFilter(
              twoLine,
              (line: Array<IndexPoint>) => simpleFilter(line, point => pointMultiplyMatrix(point, matrix)),
            ),
          );

          const areaPosArray = transformToPos(areaArray);
          const rectPosArray = transformToPos(rectArray);
          const fillAreaPosArray = transformToPos(fillAreaArray);

          const scaleInfo = verticalAxis.getScaleInfo();
          setByPath(this.thresholdMap, [xAxisIndex, yAxisIndex], {
            areaArray,
            areaPosArray,
            fillAreaArray,
            fillAreaPosArray,
            rectArray,
            rectPosArray,
            lineColor,
            backgroundColor,
            matrix,
            scaleInfo,
          });
        }
      }
    });
  }
  /**
 * 绘制阈值
 * @param ctx
 */
  public drawThreshold(ctx) {
    const keys = Object.keys(this.thresholdMap);
    keys.forEach((xAxisIndex) => {
      keys.forEach((yAxisIndex) => {
        const obj = getByPath(this.thresholdMap, [xAxisIndex, yAxisIndex]);
        if (obj) {
          quicklyForEach(obj.fillAreaPosArray, (twoLine: Array<Array<PrimitivePoint>>) => {
            const posPoints = sealPoints(twoLine[0], twoLine[1]);
            ctx.save();
            buildPath(ctx, posPoints);
            ctx.fillStyle = obj.backgroundColor || '#c0c0c0';
            ctx.strokeStyle = obj.lineColor || '#fff000';
            ctx.fill();
            ctx.restore();
          });
        }
      });
    });
  }
}
