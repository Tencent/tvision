import Pipeline from '../../interface/pipeline';
import PointInfo from '../../interface/pointInfo';
import { ElementUI } from '../../interface/elementUI';
import { OptionManager } from '../../option/optionManager';
import defaultsManager from '../../option/defaults';
import { drawArc, calculateRect } from '../../utils/drawUtil';
import { pointMultiplyMatrix } from '../../utils/matrixUtil';
import {
  get,
  isNum,
  convertToNum,
  checkPoint,
  quicklyForEach,
} from '../../utils/commonUtil';

/** symbolSize 缺省直径，与 ECharts 的散点默认值一致 */
export const DEFAULT_SYMBOL_SIZE = 10;

/** 解析后的单个数据项。无效项保留占位以保证 index 与用户传入的下标一致 */
export interface ScatterValue {
  x: number;
  y: number;
  valid: boolean;
}

/**
 * 把单个数据项解析为 [x, y] 数值对。
 * 支持 [x, y]、['10', '8']、{ value: [x, y] } 三种形态。
 * @param item 数据项
 */
export function parseScatterItem(item): ScatterValue {
  const invalid: ScatterValue = { x: NaN, y: NaN, valid: false };
  if (item == null) {
    return invalid;
  }
  // { value: [x, y] } 形态
  const pair = item instanceof Array ? item : get(item, 'value');
  if (!(pair instanceof Array) || pair.length < 2) {
    return invalid;
  }
  // convertToNum 对 'abc' 会走 parseFloat 返回 NaN，而非 defaultValue，所以还要过一道有限性检查
  const x = convertToNum(pair[0]);
  const y = convertToNum(pair[1]);
  if (!isNum(x) || !isNum(y) || !Number.isFinite(x) || !Number.isFinite(y)) {
    return invalid;
  }
  return { x, y, valid: true };
}

/**
 * 把 系列.data 解析为数值对数组，无效项以 valid: false 占位而不过滤，
 * 以保证 pointInfo.index 与用户传入的数组下标一致。
 * @param data seriesItem.data
 */
export function parseScatterData(data): Array<ScatterValue> {
  if (!(data instanceof Array)) {
    return [];
  }
  return data.map(item => parseScatterItem(item));
}

export default class ChartScatter extends Pipeline implements ElementUI {
  static readonly type = 'scatter';
  /** 数据系列的默认配置 */
  static readonly defaultSerie = {
    symbolSize: DEFAULT_SYMBOL_SIZE,
  };
  /**
   * 散点图要求横轴为数值轴。
   * base.ts / 主题预设都把 x 轴默认成 category，这里通过 customs 翻转默认值；
   * 用户显式配置 xAxis.type 时仍然以用户配置为准。
   */
  static readonly customs = {
    xAxis: {
      type: 'value',
      boundaryGap: false,
    },
    tooltip: {
      trigger: 'item',
    },
  };

  public optionManager: OptionManager;
  // 解析后的 [x, y] 数值对
  private values: Array<ScatterValue> = [];
  // 每个数据项对应的绘制信息，与 values 一一对应（无效项的 point 为 null）
  private pointInfoList: Array<PointInfo> = [];
  // 标记点直径
  public symbolSize: number = DEFAULT_SYMBOL_SIZE;
  // 标记点样式
  public itemStyle: any;
  // 轴索引
  public xAxisIndex = 0;
  public yAxisIndex = 0;
  // 是否需要重新计算
  public needCalculate = true;
  // chart 的引用
  public chart;

  public constructor(optionManager, seriesItem, eventHandler) {
    super();
    this.optionManager = optionManager;
    this.eventHandler = eventHandler;
    this.values = parseScatterData(get(seriesItem, 'data'));
    this.itemStyle = get(seriesItem, 'itemStyle');
    this.setSymbolSize(get(seriesItem, 'symbolSize'));
    this.zIndex = 0;
  }

  /**
   * 设置标记点直径，非法值回退到默认直径
   * @param symbolSize
   */
  public setSymbolSize(symbolSize) {
    const size = convertToNum(symbolSize);
    this.symbolSize = isNum(size) && Number.isFinite(size) && size > 0 ? size : DEFAULT_SYMBOL_SIZE;
  }

  public getSymbolSize() {
    return this.symbolSize;
  }

  /**
   * 设置数据
   * @param data
   */
  public setValues(data) {
    this.values = parseScatterData(data);
    this.needCalculate = true;
  }

  public getValues() {
    return this.values;
  }

  public setChart(chart) {
    this.chart = chart;
  }

  public setXAxisIndex(index) {
    this.xAxisIndex = index;
  }

  public getXAxisIndex() {
    return this.xAxisIndex;
  }

  public setYAxisIndex(index) {
    this.yAxisIndex = index;
  }

  public getYAxisIndex() {
    return this.yAxisIndex;
  }

  /**
   * 散点图不按类目索引裁剪数据，索引范围由 transformWithCoordinate 传入但不生效。
   * 保留该方法是为了满足坐标变换流程的调用契约。
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public setIndexRange(startIndex, endIndex, notFire = false) {
    // 双数值轴下不支持 dataZoom，始终绘制全量数据
  }

  public getPointInfoList() {
    return this.pointInfoList;
  }

  /**
   * x 分量的取值范围，供横轴计算数值域
   */
  public getXValueRange() {
    return this.getComponentRange('x');
  }

  /**
   * y 分量的取值范围，供纵轴计算数值域。
   * 散点图不支持 dataZoom，忽略传入的索引窗口，始终返回全量范围。
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public getAreaValueRange(startIndex?, endIndex?) {
    return this.getComponentRange('y');
  }

  private getComponentRange(key: 'x' | 'y') {
    let min;
    let max;
    quicklyForEach(this.values, (item: ScatterValue) => {
      if (!item?.valid) {
        return;
      }
      const value = item[key];
      if (min == null || value < min) {
        min = value;
      }
      if (max == null || value > max) {
        max = value;
      }
    });
    return { min, max, validate: isNum(min) && isNum(max) };
  }

  /**
   * 计算每个点的画布坐标
   * @param rect
   * @param axisLength
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public calculatePointInfo(rect?, axisLength?) {
    const pointInfoList: Array<PointInfo> = new Array(this.values.length);
    for (let i = 0; i < this.values.length; i++) {
      const item = this.values[i];
      let point = null;
      if (item.valid) {
        point = pointMultiplyMatrix({ x: item.x, y: item.y }, this.matrix);
      }
      const pointInfo = new PointInfo(checkPoint(point) ? point : null);
      pointInfo.setXValue(item.valid ? item.x : undefined);
      pointInfo.setYValue(item.valid ? item.y : undefined);
      pointInfo.setValue(item.valid ? item.y : undefined);
      pointInfo.setIndex(i);
      pointInfoList[i] = pointInfo;
    }
    this.pointInfoList = pointInfoList;
    this.needCalculate = false;
  }

  public isNeedCalculate() {
    return this.needCalculate;
  }

  /**
   * 解析散点的填充色、描边色与描边宽度
   */
  private getPointStyle() {
    const fillColor = get(this.itemStyle, 'color') || this.color;
    const borderColor = get(this.itemStyle, 'borderColor');
    const borderWidth = convertToNum(get(this.itemStyle, 'borderWidth'));
    const opacity = convertToNum(get(this.itemStyle, 'opacity'), 1);
    return {
      fillColor,
      borderColor,
      borderWidth: isNum(borderWidth) && borderWidth > 0 ? borderWidth : undefined,
      opacity,
    };
  }

  /**
   * 绘制方法
   * @param ctx
   */
  public draw(ctx: CanvasRenderingContext2D) {
    if (!this.isVisible()) {
      return;
    }
    const radius = this.symbolSize / 2;
    const { fillColor, borderColor, borderWidth, opacity } = this.getPointStyle();
    quicklyForEach(this.pointInfoList, (pointInfo: PointInfo) => {
      const point = pointInfo?.getPoint();
      if (!checkPoint(point)) {
        return;
      }
      drawArc(ctx, point.x, point.y, radius, borderColor, fillColor, opacity, borderWidth);
    });
  }

  /**
   * 命中测试：返回标记范围内中心距离最近的点。
   * @param x
   * @param y
   */
  public getPointInfo = (x, y) => {
    const radius = this.symbolSize / 2;
    let hit: PointInfo | undefined;
    let minDistanceSquare = Infinity;
    quicklyForEach(this.pointInfoList, (pointInfo: PointInfo) => {
      const point = pointInfo?.getPoint();
      if (!checkPoint(point)) {
        return;
      }
      const dx = point.x - x;
      const dy = point.y - y;
      const distanceSquare = dx * dx + dy * dy;
      if (distanceSquare <= radius * radius && distanceSquare < minDistanceSquare) {
        minDistanceSquare = distanceSquare;
        hit = pointInfo;
      }
    });
    return hit;
  };

  /**
   * 所有散点（含半径）构成的矩形范围
   */
  public getRect() {
    const points: Array<{ x: number; y: number }> = [];
    quicklyForEach(this.pointInfoList, (pointInfo: PointInfo) => {
      const point = pointInfo?.getPoint();
      if (checkPoint(point)) {
        points.push(point);
      }
    });
    if (points.length === 0) {
      return undefined;
    }
    const rect: any = calculateRect(points);
    if (!rect) {
      return undefined;
    }
    const radius = this.symbolSize / 2;
    return {
      x: rect.x - radius,
      y: rect.y - radius,
      width: rect.width + this.symbolSize,
      height: rect.height + this.symbolSize,
    };
  }

  public destroy() {
    this.pointInfoList = [];
    this.values = [];
  }
}

defaultsManager.register(ChartScatter);
