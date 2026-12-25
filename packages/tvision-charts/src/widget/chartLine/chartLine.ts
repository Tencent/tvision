import Pipeline from '../../interface/pipeline';
import {
  getTextWidth,
  splitPointInfoAndCtrlPoint,
  optimize,
  drawBubble,
  buildPath,
  getRectPointsByMoveLine,
  sealPoints,
  calculateControlPoints,
  drawLine,
  drawArc,
  drawLinesByPointInfoSkipNull,
  drawBezierCurveByPointInfoSkipNull,
  drawStepLines,
  drawText,
  mergeRect,
  validateRect,
  isIntersect,
  isInRect,
  calculateRect,
} from '../../utils/drawUtil';
import { pointMultiplyMatrix, getInverseMatrix } from '../../utils/matrixUtil';

import {
  get,
  isNum,
  convertToNum,
  hex2Rgba,
  checkPoint,
  getMin,
  quicklyForEach,
  getMax,
  getByPath,
  getIndexRangeFromPercent,
  simpleIndexOf,
  CompareOperate,
  operateCompare,
  isString,
  quicklyFindInArray,
  unionRect,
  getMarkLineFromRect,
  isPercent,
  modifyColorAlpha,
} from '../../utils/commonUtil';
import PointInfo from '../../interface/pointInfo';
// import Animation from '../../animation/animation';
import { ElementUI } from '../../interface/elementUI';
import { SERIE_SHOW_TYPE, DASHED, CONNECT_NULLS, TEXT_BORDER_TYPE, DASH_CONFIG } from '../../utils/constant';
import { OptionManager } from '../../option/optionManager';
import ViewClip from '../../view/viewClip';
import PrimitivePoint, { IndexPoint } from '../../interface/PrimitivePoint';
import RotateTextRender from '../../render/rotateTextRender';
import { AnimationCore } from '../../animation/animation';
import BasicRenderItem from '../../render/BasicRenderItem';
import IRenderItem from '../../interface/iRenderItem';
import defaultsManager from '../../option/defaults';
import ValueDataManage from '../../data-manage/valueRangeDataManager';
import { CHART_AREA_OPACITY, COLOR_SEMANTIC_ERROR } from 'tvision-token';
import { COLOR_SEMANTIC_ERROR as COLOR_SEMANTIC_ERROR_DARK } from 'tvision-token/esm/dark';
import { buildLinearGradient } from '../../utils/linearGradientUtil';

const PrevSerieValue = 'prevSerieValue';

/** 将颜色转换为指定不透明度的 rgba；hex 之外的 rgb/rgba 颜色沿用 modifyColorAlpha。 */
const colorWithAlpha = (color: string, alpha: number) => (/^#/.test(color) ? hex2Rgba(color, alpha) : modifyColorAlpha(color, alpha));

/** 折线段与 visualMap 阈值线的交点（value 由调用方按阈值补写，供 hoverBold 定位 piece 边界）。 */
type ThresholdIntersectionPoint = { x: number; y: number; value?: number };

export default class ChartLine extends Pipeline implements ElementUI {
  static readonly type = 'line';
  /** 数据系列的默认配置 */
  static readonly defaultSerie = {
    lineStyle: {
      width: 3,
    },
  };
  static readonly customs = {
    tooltip: {
      axisPointer: {
        type: 'line',
      },
    },
  };
  // 显示的数值serie.data
  private valueArray;
  // 默认不光滑
  public smooth = false;
  // 贝塞尔曲线的控制点
  public controlPoints: any = [];
  // 线的颜色
  public color;
  // 16进制颜色
  public hexColor;
  // 初始化颜色
  public initColor;
  // 线宽
  public lineWidth;
  // markline 配置
  public markLine;
  // 线的样式
  public lineStyle;
  public itemStyle;
  public optionManager: OptionManager;
  // 索引间隔
  public indexInterval = 1;
  // 起始索引
  public startIndex = 0;
  public endIndex = 0;
  // 垂足
  public footPoint;
  // 是否需要重新计算
  public needCalculate;
  // y轴索引
  public yAxisIndex = -1;
  // 轴索引
  public xAxisIndex = -1;
  // 数据索引
  public dataIndex;
  // 面积图填充样式
  public areaStyle;
  // stack分组
  public stack;
  public areas;
  // public areaValueRange;
  public maxPointInfo: PointInfo;
  public minPointInfo: PointInfo;
  public needOptimizate = false;
  // 是否支持裁剪
  public isSupportClip = false;
  // 透明度（运行时实际值；focus 淡化时会被按 baseLineOpacity * factor 覆写）
  public lineOpacity = 1;
  // 基础透明度（lineStyle.opacity 对应的「未受 focus/hover 影响」原值；focus leave 时按此复位）
  public baseLineOpacity = 1;
  // emphasis.focus 配置：'none' | 'series'，默认 'none'
  private focus: 'none' | 'series' = 'none';
  // 点构成的矩形范围
  public calculatePointRect;
  public calculatePointAxisLenght;
  // 是否内存优先。true：优先减少内存;false:有缓存，图表更新渲染更快
  public memoryPriority;

  // 空置的连接类型 null:不显示任何数据, connectNulls: 直接连接非空的两个点， fullNulls：以掉零的方式展示空值
  public connectType = null;
  // bar的宽度
  public barWidth = 0;
  public viewClip: ViewClip;
  public percent;
  // 点的信息
  private pointInfoList: Array<PointInfo> = [];
  private pointInfoListForDraw: any = [];
  private step;
  private calculateTime: any = 0;
  // 动画
  public animationCore: AnimationCore;
  // 绘制进度
  public drawPercent = 1;
  // localelement，用于分层绘制
  private labelLocalElement: IRenderItem;
  public valueRangeDataManage: ValueDataManage = new ValueDataManage();
  // 是否是视觉映射，默认false
  public isVisualMap = false;
  public visualMapDimension = 1;
  // visualMap.pieces[i].hoverBold 支持
  public hoveredPiece: {
    pieceIndex: number;
    /** 命中段的起始索引*/
    startIndex: number;
    /** 命中时的数据值*/
    hitValue: number;
  } | null = null;
  public symbolOptions;
  // chart的引用
  public chart;
  public constructor(optionManager, serie, eventHandler) {
    super();
    this.optionManager = optionManager;
    this.valueArray = this.convertValueArray(serie.data);
    this.markLine = serie.markLine;
    this.lineStyle = serie.lineStyle;
    this.itemStyle = serie.itemStyle; // 折线拐点样式设置
    this.needCalculate = true;
    this.eventHandler = eventHandler;
    this.zIndex = 0;
    this.lineWidth = 1;
  }
  /**
   * 设置百分比宽度
   * @param percent
   */
  public setPercent(percent) {
    this.percent = percent;
  }
  /**
   * 获取value数组
   * @returns
   */
  public getValueArray() {
    return this.valueArray;
  }
  /**
   * 设置chart的引用
   * @param chart
   */
  public setChart(chart) {
    this.chart = chart;
  }
  /**
   * 获取坐标轴对象
   * @returns
   */
  private getCoordinateInner() {
    return this.chart?.coordinateControl?.coordinate;
  }

  // 空置的连接类型 null:不显示任何数据, connectNulls: 直接连接非空的两个点， fullNulls：以掉零的方式展示空值
  public setConnectType(connectType) {
    this.connectType = connectType;
  }
  /**
   * 获取itemStyle
   * @returns
   */
  public getItemStyle() {
    return this.itemStyle;
  }
  /**
   * 设置颜色
   * @param color
   * @param notFire
   * @param resetInitColor
   */
  public setColor(color, notFire = false, resetInitColor = false) {
    this.color = color;
    this.hexColor = color;
    if (!this.initColor || resetInitColor === true) {
      this.initColor = color;
    }
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this });
    }
  }
  /**
   * 高亮
   * @param isHide
   */
  public highlight(isHide) {
    if (isHide) {
      this.setRGBA(this.color);
      this.setLevel(-1);
    } else {
      if (this.color !== this.hexColor) {
        this.setColor(this.hexColor);
      }
      this.setLevel(1);
    }
  }
  public downplay() {
    if (this.color !== this.initColor) {
      this.setColor(this.initColor, false);
    }
    this.setVisible(true);
  }
  /**
   * 设置支持裁剪
   * @param isSupport
   */
  public supportClip(isSupport) {
    this.isSupportClip = isSupport;
  }
  /**
   * 设置初始化颜色
   * @param initColor
   */
  public setInitColor(initColor) {
    this.initColor = initColor;
  }
  /**
   * 获取颜色
   * @returns
   */
  public getInitColor() {
    return this.initColor;
  }
  /**
   * 设置RGBA颜色
   * @param color
   * @param notFire
   */
  public setRGBA = (color, notFire = false) => {
    const newColor = hex2Rgba(color);
    this.color = newColor;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this });
    }
  };
  /**
   * 设置线宽
   * @param width
   * @param notFire
   */
  public setLineWidth(width, notFire = false) {
    if (isNum(width) && this.lineWidth != width) {
      this.lineWidth = Number(width) || 1;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'lineWidth', source: this });
      }
    }
  }
  /**
   * 设置线的透明度（基础值）。
   *
   * P1-4：同时写入 baseLineOpacity，供 emphasis.focus 淡化/复位时作为乘法基准，
   * 避免 focus leave 直接把配置的 `lineStyle.opacity` 覆盖为 1。
   */
  public setLineOpacity(opacity) {
    this.lineOpacity = opacity;
    this.baseLineOpacity = opacity;
  }
  /**
   * emphasis.focus 淡化：按 baseLineOpacity × factor 应用，不覆写 baseLineOpacity。
   * - factor = 1  → 复位到 baseLineOpacity（命中系列 / 无 hover 时）
   * - factor < 1  → 淡化（其它系列）
   */
  public applyFocusFactor(factor: number): void {
    const next = this.baseLineOpacity * factor;
    if (this.lineOpacity === next) return;
    this.lineOpacity = next;
  }
  /**
   * 设置 emphasis.focus，仅支持 'none' | 'series'。
   * 'series'：hover 图例/折线时其它系列淡化；'none'（默认）：不做联动。
   */
  public setFocus(focus: 'none' | 'series' | undefined | null) {
    this.focus = focus === 'series' ? 'series' : 'none';
  }
  public getFocus(): 'none' | 'series' {
    return this.focus;
  }
  /**
   * 设置x轴索引
   * @param index
   */
  public setXAxisIndex(index) {
    this.xAxisIndex = index;
  }
  /**
   * 获取数据索引
   * @returns
   */
  public getDataIndex() {
    return this.dataIndex;
  }
  /**
   * 设置数据索引
   * @param dataIndex
   */
  public setDataIndex(dataIndex) {
    this.dataIndex = dataIndex;
  }
  /**
   * 获取x轴索引
   * @returns
   */
  public getXAxisIndex() {
    return this.xAxisIndex;
  }
  /**
   * 设置y轴索引
   * @param index
   */
  public setYAxisIndex(index) {
    this.yAxisIndex = index;
  }
  /**
   * 获取y轴索引
   * @returns
   */
  public getYAxisIndex() {
    return this.yAxisIndex;
  }
  /**
   * 获取pointinfoList
   * @returns
   */
  public getPointInfoList() {
    if (this.memoryPriority === true && this.valueArray?.length > 0 && this.pointInfoList?.length === 0) {
      this.calculatePointInfo(this.calculatePointRect, this.calculatePointAxisLenght);
    }
    return this.pointInfoList;
  }
  /*     setIndexInterval(interval, notFire = false) {
            this.indexInterval = interval;
            if (!notFire) {
                this.eventHandler.dispatchPropertyChangeEvent({ type: 'interval', source: this });
            }
        } */


  public getColor() {
    return this.color;
  }
  /**
   * 设置value数组
   * @param valueArray
   * @param notFire
   */
  public setValues(valueArray, notFire = false) {
    this.valueArray = this.convertValueArray(valueArray);
    this.needCalculate = true;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'valueArray', source: this });
    }
  }
  /**
   * 把value数组扎村number数组
   * @param valueArray
   * @returns
   */
  public convertValueArray(valueArray) {
    if (valueArray && valueArray instanceof Array) {
      const result: any = [];
      valueArray.forEach((value) => {
        result.push(convertToNum(value));
      });
      return result;
    }
  }
  /**
   *设置显示索引范围
   * @param startIndex
   * @param endIndex
   * @param notFire
   */
  public setIndexRange(startIndex, endIndex, notFire = false) {
    if (this.startIndex != startIndex || this.endIndex != endIndex) {
      this.needCalculate = true;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'IndexRange', source: this });
      }
    }
    this.startIndex = startIndex;
    this.endIndex = endIndex;
  }
  /**
   * 设置线条光滑
   * @param flag
   * @param notFire
   */
  public setSmooth(flag, notFire = false) {
    if (this.smooth != flag) {
      this.smooth = flag;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'smooth', source: this });
      }
    }
  }
  /**
   * 线条是否光滑
   * @returns
   */
  public isSmooth() {
    return this.smooth;
  }
  /**
   * 设置梯度
   * @param step
   */
  public setStep(step) {
    this.step = step;
  }
  /**
   * 获取梯度
   * @returns
   */
  public getStep() {
    return this.step;
  }
  /**
   * 设置面积填充样式
   * @param areaStyle
   * @param notFire
   */
  public setAreaStyle(areaStyle, notFire = false) {
    this.areaStyle = areaStyle;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'areaStyle', source: this });
    }
  }
  /**
   * 获取面积填充样式
   * @returns
   */
  public getAreaStyle() {
    return this.areaStyle;
  }
  /**
   * 设置分组id
   * @param stack
   */
  public setStack(stack) {
    this.stack = stack;
  }
  /**
   * 获取分组id
   * @returns
   */
  public getStack() {
    return this.stack;
  }
  /**
   * 获取value取值范围
   * @param startIndex
   * @param endIndex
   * @returns
   */
  public getAreaValueRange(startIndex, endIndex) {
    // return this.areaValueRange;
    return this.valueRangeDataManage.getValueRange(
      this.areas?.values || this.valueArray,
      startIndex,
      endIndex,
      null,
      null,
    );
  }

  /**
   * 是否开启内存优化
   * @param memoryPriority
   */
  public setMemoryPriority(memoryPriority) {
    this.memoryPriority = memoryPriority;
  }

  public setViewClip(viewClip: ViewClip) {
    this.viewClip = viewClip;
  }
  /**
 * 是否可见
 * @param flag
 * @param notFire
 */
  public setVisible(flag: any, notFire?: boolean): void {
    super.setVisible(flag, notFire);
    if (this.labelLocalElement) {
      this.labelLocalElement.dirtyItself();
    }
  }
  /**
   * 设置是否开启优化
   * @param optimize
   */
  public setOptimization(optimize) {
    if (optimize === 'none' || !optimize) {
      this.needOptimizate = false;
    } else {
      this.needOptimizate = true;
    }
  }
  /**
   * 是否应是开启了优化
   * @returns
   */
  public isOptimization() {
    return this.needOptimizate;
  }

  public getSymbolOptions() {
    return this.symbolOptions;
  }
  public setSymbolOptions(symbol) {
    this.symbolOptions = symbol;
  }
  /**
   * 获取阈值的颜色
   * @param value
   * @param upperValue
   * @param lowerValue
   * @param index
   * @param condition
   * @param normalColor
   * @param overColor
   * @returns
   */
  public getColorFromThreshold(
    value,
    upperValue = [],
    lowerValue = [],
    index,
    condition = [],
    normalColor,
    overColor = 'red',
  ) {
    const uValue = upperValue[index];
    const lValue = lowerValue[index];
    const hasLT = simpleIndexOf(condition, CompareOperate.LT) >= 0;
    const hasGT = simpleIndexOf(condition, CompareOperate.GT) >= 0;
    const overUpper = isNum(uValue) && operateCompare(value, CompareOperate.GT, uValue) == true;
    const overLower = isNum(lValue) && operateCompare(value, CompareOperate.LT, lValue) == true;
    if (!hasGT && hasLT) {
      if (overLower) {
        return overColor;
      }
    } else if (!hasLT && hasGT) {
      if (overUpper) {
        return overColor;
      }
    } else if (hasLT && hasGT) {
      if (overLower || overUpper) {
        return overColor;
      }
    }
    return normalColor;
  }
  /**
   * 计算pointinfolist
   * @param rect
   * @param axisLength
   */
  public calculatePointInfo(rect, axisLength = undefined) {
    this.calculatePointRect = rect;
    this.calculatePointAxisLenght = axisLength;
    if (!this.memoryPriority) {
      this.calculatePointInfoAction();
    }
  }

  public calculatePointInfoAction() {
    const beginTime = new Date().getTime();
    // visualMap 状态每次计算前统一重置，避免 setOption 移除 visualMap 后状态残留
    // （isVisualMap / visualMapDimension / hoveredPiece）
    this.resetVisualMapState();
    // 更新索引范围内的坐标
    let pointInfoList: any = [];
    let pointInfoListForDraw: any = [];
    let shadowPoints: any = [];
    let point;
    const valueArray = get(this.areas, 'values') || this.valueArray;
    let shadowArray = [];
    const len = this.endIndex - this.startIndex + 1;

    const p1 = pointMultiplyMatrix({ x: 0, y: 0 }, this.matrix);
    const p2 = pointMultiplyMatrix({ x: 1, y: 0 }, this.matrix);

    const widthPercent = this.getWidthPercent(p1, p2);
    this.barWidth = getMax(Math.abs(p1.x - p2.x), Math.abs(p1.y - p2.y)) * widthPercent;
    const coordinate = this.getCoordinateInner();
    const verticalAxis = coordinate.getVerticalAxisByIndex(this.getYAxisIndex());
    const horizontalAxis = coordinate.getHorizontalAxisByIndex(this.getXAxisIndex());
    if (!verticalAxis || !horizontalAxis) {
      return;
    }
    const categoryAxis = verticalAxis.isValueAxis() ? horizontalAxis : verticalAxis;
    const valueAxis = verticalAxis.isValueAxis() ? verticalAxis : horizontalAxis;
    const axis = categoryAxis.axisParam;

    const { areaArray, hasThreshold } = this.getAlarmThresholdAreaArray(valueAxis);
    if (valueArray) {
      // eslint-disable-next-line max-len
      shadowArray = optimize(valueArray, this.calculatePointAxisLenght, this.startIndex, this.endIndex, this.isOptimization());
      // pointInfoList for hover
      const length = getMin(len, this.endIndex - this.startIndex + 1);

      if (length > 0) {
        pointInfoList = new Array(length);
        const points = new Array(length);
        let cIndex = 0;
        const count = this.startIndex + length;
        for (let i = this.startIndex; i < count; i++) {
          // value能是叠加过的
          const value = valueArray[i];
          // 真实value
          const trueValue = this.valueArray[i];
          point = null;
          if (isNum(value)) {
            point = pointMultiplyMatrix({ x: cIndex, y: value }, this.matrix);
          }
          const pointInfo = new PointInfo(point);
          pointInfo.setYValue(trueValue);
          pointInfo.setValue(value);
          pointInfo.setIndex(i);
          points[cIndex] = point;
          if (axis) {
            if (axis.data) {
              pointInfo.setXValue(axis.data[i]);
            }
            if (axis.description) {
              pointInfo.setAdditionalDataByKey('description', axis.description[i]);
            }
            if (axis.maxData) {
              pointInfo.setAdditionalDataByKey('maxData', axis.maxData[i]);
            }
          }
          // value经过堆叠的
          // 前一条chartline的值为 堆叠后的值 - value的真实值
          // if(this._stack){
          const p = pointMultiplyMatrix({ x: cIndex, y: value - trueValue }, this.matrix);
          if (checkPoint(p)) {
            pointInfo.setAdditionalDataByKey(PrevSerieValue, p);
          }
          // }
          this.initAlarmThresholdPointColor(areaArray, hasThreshold, trueValue, pointInfo, i);
          this.findMatchingPiece(pointInfo);
          pointInfoList[cIndex] = pointInfo;

          const calculateMinMaxPointInfo = () => {
            if (!isNum(this?.maxPointInfo?.getValue?.())
              || (pointInfo.getValue() >= this.maxPointInfo.getValue() && pointInfo.xValue)) {
              this.maxPointInfo = pointInfo;
            }
            if (!isNum(this?.minPointInfo?.getValue?.())
              || (pointInfo.getValue() <= this.minPointInfo.getValue())) {
              this.minPointInfo = pointInfo;
            }
          };
          calculateMinMaxPointInfo();
          // eslint-disable-next-line no-plusplus
          cIndex++;
        }
      }

      const vLength = getMin(len, shadowArray.length);
      if (vLength > 0) {
        this.getVisualMapIntersectPoints(pointInfoList);
        pointInfoListForDraw = new Array(vLength);
        shadowPoints = new Array(vLength);
        // for (let i = 0; i < vLength; i++) {
        //   const p: any = shadowArray[i];
        //   const pointInfo = pointInfoList[p.x];
        //   pointInfoListForDraw[i] = pointInfo;
        //   shadowPoints[i] = pointInfo.point;
        // }
        quicklyForEach(pointInfoListForDraw, (item, i) => {
          const p: any = shadowArray[i];
          const pointInfo = pointInfoList[p.x];
          pointInfoListForDraw[i] = pointInfo;
          shadowPoints[i] = pointInfo?.point;
        });
      }

      this.footPoint = null;
      if (len == 1 && valueArray.length > this.startIndex) {
        // 拖动控件左值等于右值的情况(两个滑块贴在一起),计算该点到x轴的垂线。
        this.footPoint = pointMultiplyMatrix({ x: 0, y: 0 }, this.matrix);
      }
    }

    this.pointInfoList = pointInfoList;
    this.pointInfoListForDraw = pointInfoListForDraw;

    if (this.isSmooth()) {
      this.controlPoints = calculateControlPoints(shadowPoints, 0.3, this.calculatePointRect);
    }
    this.needCalculate = false;
    this.calculateTime = new Date().getTime() - beginTime;
  }
  /**
   * 重置 visualMap 相关的运行时状态。
   * 每次重算 pointInfoList 前调用，确保 setOption 移除 visualMap / 修改 pieces 时状态不残留。
   */
  private resetVisualMapState(): void {
    this.isVisualMap = false;
    this.visualMapDimension = 1;
    // review §6-P2-10：补清 hoveredPiece，避免 pieces 变化后旧命中段的 hoverBold 高亮残留
    this.hoveredPiece = null;
  }

  // 对齐 v2 90b3a702（折线图 visualMap 分段着色）。v2 用 getAddionalDataByKey（拼写缺 t）
  // 读写附加数据，master 的 PointInfo 已修正为 getAdditionalDataByKey，这里按 master 拼写对齐。
  /**
   * 根据 pointInfo 的值/索引匹配 visualMap pieces，写入 pieceColor + pieceIndex。
   */
  public findMatchingPiece(pointInfo) {
    const vm = this.optionManager.getFromOption('visualMap');
    const pieces = vm?.pieces || [];
    if (pieces.length === 0) return;
    this.isVisualMap = true;
    // 默认第0维度（x索引），对齐 v2 67d32a81 的默认值
    this.visualMapDimension = vm?.dimension ?? 0;
    const value = this.visualMapDimension === 0 ? pointInfo?.index : pointInfo?.value;
    this.applyPieceToPointInfo(pointInfo, this.getMatchingPiece(value, pieces, pointInfo?.value));
  }

  /** 把 piece 匹配结果同步写入 pointInfo 的 pieceColor + pieceIndex。 */
  private applyPieceToPointInfo(pointInfo, match: { index: number; piece: any } | null) {
    if (match) {
      pointInfo.setAdditionalDataByKey('pieceColor', match.piece.color);
      pointInfo.setAdditionalDataByKey('pieceIndex', match.index);
    } else {
      // review §6-P1-1 / §6-P2-6：未命中任何 piece 时，点标记颜色走 outOfRange.color
      // （与线段 gap 的 stroke 保持一致），未配置时才回退系列原色
      const outOfRangeColor = this.optionManager
        .getFromOption('visualMap')?.outOfRange?.color;
      pointInfo.setAdditionalDataByKey('pieceColor', outOfRangeColor || this.color);
      pointInfo.setAdditionalDataByKey('pieceIndex', -1);
    }
  }

  /** 匹配 piece：精确值优先，再按 gt/gte/lt/lte 范围匹配；未命中返回 null。 */
  public getMatchingPiece(value, pieces, exactVal): { index: number; piece: any } | null {
    for (let i = 0; i < pieces.length; i++) {
      if (pieces[i].value !== undefined && exactVal === pieces[i].value) {
        return { index: i, piece: pieces[i] };
      }
    }
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      if (p.value !== undefined) continue;
      if (p.gt !== undefined && !(value > p.gt)) continue;
      if (p.gte !== undefined && !(value >= p.gte)) continue;
      if (p.lt !== undefined && !(value < p.lt)) continue;
      if (p.lte !== undefined && !(value <= p.lte)) continue;
      return { index: i, piece: p };
    }
    return null;
  }

  // ================== visualMap.pieces[i].hoverBold 支持 ==================

  /**
   *  匹配 piece 用的命中值。
   */
  public getVisualMapHitValue(point: PrimitivePoint, localIndex: number): number | null {
    if (this.visualMapDimension === 0) {
      const idx = this.pointInfoListForDraw?.[localIndex]?.index;
      return isNum(idx) ? idx : null;
    }
    if (!this.matrix || !checkPoint(point)) return null;
    const origin = pointMultiplyMatrix(point, getInverseMatrix(this.matrix));
    return origin && isNum(origin.y) ? origin.y : null;
  }

  /** 读取 pointInfoListForDraw[i] 的 pieceIndex */
  private getPieceIndexOf(i: number): number {
    const v = this.pointInfoListForDraw?.[i]?.getAdditionalDataByKey('pieceIndex');
    return isNum(v) ? v : -1;
  }

  public toDrawListIndex(denseIdx: number): number {
    const list = this.pointInfoListForDraw;
    if (!list || list.length === 0 || !isNum(denseIdx)) return -1;
    const targetGlobal = denseIdx + this.startIndex;
    let lo = 0;
    let hi = list.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const g = list[mid]?.index;
      if (!isNum(g)) return -1;
      if (g === targetGlobal) return mid;
      if (g < targetGlobal) lo = mid + 1;
      else hi = mid - 1;
    }
    // 未精确命中：hi 指向最后一个小于 target 的位置（可能为 -1），lo 指向第一个大于 target 的位置
    if (hi < 0) return 0;
    if (lo >= list.length) return list.length - 1;
    // 稠密下标落在 [list[hi].index, list[lo].index] 之间，归到左侧段起点
    return hi;
  }

  /**
   * 命中 → 更新 hoveredPiece。幂等；落在 gap 或该 piece 未开启 hoverBold 时等价清除。
   */
  public setHoveredSegment(
    startIndex: number,
    endIndex: number,
    hitValue?: number,
    endHitValue?: number,
  ): void {
    if (!this.isVisualMap) return;
    const list = this.pointInfoListForDraw;
    if (!list || !isNum(startIndex) || !isNum(endIndex)) return;
    if (startIndex < 0 || endIndex >= list.length) return;

    const pieces = this.optionManager.getFromOption('visualMap')?.pieces;
    if (!pieces?.length) {
      this.clearHoveredSegment();
      return;
    }
    const vStart = isNum(hitValue) ? hitValue
      : (this.visualMapDimension === 0 ? list[startIndex]?.index : list[startIndex]?.value);
    const vEnd = isNum(endHitValue) ? endHitValue
      : (this.visualMapDimension === 0 ? list[endIndex]?.index : list[endIndex]?.value);
    // 命中策略：先按段起点归属；跨 piece 过渡段的起点若未开 hoverBold，
    // 再尝试段终点归属（例：pieces=[{lte:5},{gt:5,hoverBold}] 下，hover 5→6 过渡段）。
    const tryMatch = (v: any) => (isNum(v) ? this.getMatchingPiece(v, pieces, v) : null);
    let matched = tryMatch(vStart);
    let value = vStart;
    if (!matched || matched.piece?.hoverBold?.enable !== true) {
      const alt = tryMatch(vEnd);
      if (alt?.piece?.hoverBold?.enable === true) {
        matched = alt;
        value = vEnd;
      }
    }
    if (!matched || matched.piece?.hoverBold?.enable !== true) {
      this.clearHoveredSegment();
      return;
    }
    const prev = this.hoveredPiece;
    if (prev && prev.pieceIndex === matched.index
      && prev.startIndex === startIndex && prev.hitValue === value) return;
    this.hoveredPiece = { pieceIndex: matched.index, startIndex, hitValue: value };
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'hoveredSegment', source: this });
  }

  /** 清除 hover 高亮（幂等）。 */
  public clearHoveredSegment(): void {
    if (!this.hoveredPiece) return;
    this.hoveredPiece = null;
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'hoveredSegment', source: this });
  }

  /**
   * 绘制 hover 加粗覆盖层：整条路径重画 + clipRect 裁剪。
   */
  private drawHoverBoldOverlay(ctx: CanvasRenderingContext2D): void {
    const hp = this.hoveredPiece;
    const list = this.pointInfoListForDraw;
    if (!this.isVisualMap || !hp || !list || list.length < 2) return;
    const hitPiece = this.optionManager.getFromOption('visualMap')?.pieces?.[hp.pieceIndex];
    const cfg = hitPiece?.hoverBold;
    if (cfg?.enable !== true) return;
    const clip = this.calcHoverBoldClipRect(hitPiece, hp.startIndex);
    if (!clip) return;

    const color = hitPiece.color || this.color;
    const boldWidth = isNum(cfg.lineWidth) && cfg.lineWidth > 0 ? cfg.lineWidth : this.lineWidth * 2;
    const rect = this.getBoldClipCoordinateRect();
    const dashArray = this.lineStyle?.type === 'dotted' ? [2, 2] : null;
    const useSmooth = this.isSmooth() && this.controlPoints?.length >= 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(clip.x, clip.y, clip.w, clip.h);
    ctx.clip();
    ctx.lineJoin = 'bevel';
    // 加粗覆盖层按系列原色重画，不走 visualMap 分色（isVisualMap=false），symbol 传 null
    const args = [this.connectType, this.matrix, rect, 1, null, false] as const;
    if (useSmooth) {
      drawBezierCurveByPointInfoSkipNull(ctx, list, this.controlPoints, color, boldWidth, dashArray, ...args);
    } else {
      drawLinesByPointInfoSkipNull(ctx, list, color, boldWidth, dashArray, ...args);
    }
    ctx.restore();
  }

  /**
   * hoverBold 的 clipRect
   */
  private calcHoverBoldClipRect(
    piece: any,
    hitStartIndex: number,
  ): { x: number; y: number; w: number; h: number } | null {
    if (!piece || !this.matrix || piece.value !== undefined) return null;
    const lo = piece.gt ?? piece.gte ?? -Infinity;
    const hi = piece.lt ?? piece.lte ?? Infinity;
    if (lo === -Infinity && hi === Infinity) return null;

    const rect = this.getBoldClipCoordinateRect() || { x: 0, y: 0, width: 0, height: 0 };
    const isDim0 = this.visualMapDimension === 0;
    // 开区间端点在该维度上退化到坐标区边界，避免 ±Infinity 产生超大矩形
    // dim=0 下 piece 阈值是全局索引，但 matrix 的 x 是局部索引（原点为 this.startIndex），需折算
    const toPix = (v: number): number => {
      if (v === -Infinity) return isDim0 ? rect.x : rect.y + rect.height;
      if (v === Infinity) return isDim0 ? rect.x + rect.width : rect.y;
      const localX = isDim0 ? v - this.startIndex : 0;
      const p = pointMultiplyMatrix(isDim0 ? { x: localX, y: 0 } : { x: 0, y: v }, this.matrix);
      return isDim0 ? p.x : p.y;
    };
    const pa = toPix(lo);
    const pb = toPix(hi);

    if (isDim0) {
      const xMin = Math.max(rect.x, Math.min(pa, pb));
      const xMax = Math.min(rect.x + rect.width, Math.max(pa, pb));
      return xMax > xMin ? { x: xMin, y: rect.y, w: xMax - xMin, h: rect.height } : null;
    }

    const boldWidth = isNum(piece.hoverBold?.lineWidth) && piece.hoverBold.lineWidth > 0
      ? piece.hoverBold.lineWidth : this.lineWidth * 2;
    const pad = Math.max(this.lineWidth, boldWidth) / 2;
    const yMin = Math.max(rect.y - pad, Math.min(pa, pb) - pad);
    const yMax = Math.min(rect.y + rect.height + pad, Math.max(pa, pb) + pad);
    const xBound = this.getLocalPieceXBound(hitStartIndex, piece);
    const xMin = xBound ? Math.max(rect.x, xBound.xMin) : rect.x;
    const xMax = xBound ? Math.min(rect.x + rect.width, xBound.xMax) : rect.x + rect.width;
    return xMax > xMin ? { x: xMin, y: yMin, w: xMax - xMin, h: yMax - yMin } : null;
  }

  /**
   * 命中段向两端扩展到"连续同 pieceIndex"段，用 intersectPoints 中带 value 的交点给出精确边界。
   * 无交点时退化到相邻数据点的 x。
   */
  private getLocalPieceXBound(hitIdx: number, piece: any): { xMin: number; xMax: number } | null {
    const list = this.pointInfoListForDraw;
    if (!list || list.length < 2) return null;
    const seg = Math.max(0, Math.min(hitIdx, list.length - 2));
    const pi = this.getPieceIndexOf(seg);
    if (pi < 0) return null;
    let s = seg;
    while (s > 0 && this.getPieceIndexOf(s - 1) === pi) s -= 1;
    let e = seg;
    while (e < list.length - 2 && this.getPieceIndexOf(e + 1) === pi) e += 1;

    const bounds = [piece.gt ?? piece.gte, piece.lt ?? piece.lte];
    const pickCross = (info: any): number | null => {
      const inters = info?.getAdditionalDataByKey('intersectPoints') || [];
      for (const ip of inters) {
        if (checkPoint(ip) && bounds.some(b => b !== undefined && ip.value === b)) return ip.x;
      }
      return null;
    };
    const leftX = (s > 0 && pickCross(list[s - 1])) ?? list[s]?.point?.x;
    const rightEdge = e + 1 < list.length && this.getPieceIndexOf(e + 1) !== pi
      ? pickCross(list[e])
      : null;
    const rightX = rightEdge ?? list[e + 1]?.point?.x ?? list[e]?.point?.x;
    if (!isNum(leftX) || !isNum(rightX)) return null;
    return { xMin: Math.min(leftX, rightX), xMax: Math.max(leftX, rightX) };
  }

  // ================== visualMap.pieces[i].hoverBold 支持 END ==================

  /**
   * dim=1 下，为每条相邻折线段计算其与 piece 阈值的交叉点，供 hoverBold 定位边界使用。
   */
  public getVisualMapIntersectPoints(pointInfoList) {
    if (!this.isVisualMap || this.visualMapDimension !== 1) return;
    const pieces = this.optionManager.getFromOption('visualMap')?.pieces;
    if (!pieces?.length) return;

    const thresholds = new Set<number>();
    pieces.forEach((p) => {
      [p.value, p.gt, p.gte, p.lt, p.lte].forEach((t) => {
        if (t !== undefined) thresholds.add(t);
      });
    });
    const sortedThresholds = [...thresholds].sort((a, b) => a - b);

    for (let i = 0; i < pointInfoList.length - 1; i++) {
      const start = pointInfoList[i];
      const end = pointInfoList[i + 1];
      const minVal = Math.min(start.value, end.value);
      const maxVal = Math.max(start.value, end.value);
      const relevant = sortedThresholds.filter(t => t > minVal && t < maxVal);

      if (relevant.length === 0) {
        // 无阈值穿越：若两端 pieceColor 不同（相邻 piece 边界点），用段中点真实值纠正起点着色。
        // review §6-P1-1：start 已被「精确值 piece」命中时跳过纠正——mid 大概率不等于精确 value，
        // 会把 start 从精确命中误覆盖为「未命中/outOfRange」。
        const startIdx = start.getAdditionalDataByKey('pieceIndex');
        const startIsExact = startIdx >= 0 && pieces[startIdx]?.value !== undefined;
        if (!startIsExact
          && start.getAdditionalDataByKey('pieceColor') !== end.getAdditionalDataByKey('pieceColor')) {
          const mid = (start.value + end.value) / 2;
          this.applyPieceToPointInfo(start, this.getMatchingPiece(mid, pieces, mid));
        }
        continue;
      }

      const sp = start.point;
      const ep = end.point;
      const intersects = relevant
        .map((threshold) => {
          const pixelY = pointMultiplyMatrix({ x: 0, y: threshold }, this.matrix)?.y;
          const ip = this.calculateThresholdIntersection(sp.x, sp.y, ep.x, ep.y, pixelY);
          if (ip) ip.value = threshold;
          return ip;
        })
        .filter(ip => checkPoint(ip))
        .sort((a, b) => a.x - b.x);
      if (intersects.length === 0) continue;

      start.setAdditionalDataByKey('intersectPoints', intersects);

      // 用"起点 → 第一个交叉点"中段的真实值重新匹配起点所属 piece
      const midVal = this.getCenterYAxisByPosition(start.point, intersects[0]);
      this.applyPieceToPointInfo(start, this.getMatchingPiece(midVal, pieces, midVal));
    }
  }

  public getCenterYAxisByPosition(start, end) {
    const x = (start.x + end.x) / 2;
    const y = (start.y + end.y) / 2;
    const inverseMatrix = getInverseMatrix(this.matrix);
    const originPos = pointMultiplyMatrix({ x, y }, inverseMatrix);
    return originPos.y;
  }

  /** 计算折线段 (x1,y1)-(x2,y2) 与水平阈值线 y=threshold 的交点，value 由调用方补写。 */
  public calculateThresholdIntersection(x1, y1, x2, y2, threshold): ThresholdIntersectionPoint | null {
    if (y1 === y2) return y1 === threshold ? { x: (x1 + x2) / 2, y: y1 } : null;
    const t = (threshold - y1) / (y2 - y1);
    return t >= 0 && t <= 1 ? { x: x1 + t * (x2 - x1), y: threshold } : null;
  }
  /**
   * 计算阈值的分段绘制数据
   * @param valueAxis
   * @returns
   */
  public getAlarmThresholdAreaArray(valueAxis) {
    let upperValue = [];
    let lowerValue = [];
    let condition = [CompareOperate.LT, CompareOperate.GT];
    let hasThreshold = false;

    upperValue = valueAxis.getFromAxisParam('threshold.upperBoundValue', []);
    lowerValue = valueAxis.getFromAxisParam('threshold.lowerBoundValue', []);
    condition = valueAxis.getFromAxisParam('threshold.condition', condition);
    const scaleInfo = valueAxis.getScaleInfo();
    if (upperValue.length > 0 || lowerValue.length > 0) {
      hasThreshold = true;
    }
    const areaArray = valueAxis.computeThresholdArray(
      upperValue,
      lowerValue,
      condition,
      scaleInfo.maxSupport,
      scaleInfo.minSupport,
    );
    return { areaArray, hasThreshold };
  }

  public initAlarmThresholdPointColor(areaArray, hasThreshold, trueValue, pointInfo, i) {
    if (hasThreshold) {
      const uPos: IndexPoint = getByPath(areaArray, [0, i]);
      const lPos: IndexPoint = getByPath(areaArray, [1, i]);
      let { color } = this;
      if (checkPoint(uPos) && checkPoint(lPos)) {
        if (trueValue < lPos.y || trueValue > uPos.y) {
          color = 'red';
        }
      }
      pointInfo.setAdditionalDataByKey('color', color);
    }
  }
  /**
   * 是否需要重新计算
   * @returns
   */
  public isNeedCalculate() {
    return this.needCalculate;
  }
  /**
   * 根据坐标获取pointinfo
   * @param x
   * @param y
   * @returns
   */
  public getPointInfo = (x, y) => {
    if (this.pointInfoList.length === 1 && this.footPoint) {
      // 拖动控件左值等于右值的情况
      return this.pointInfoList[0];
    }
    const index = this.getXAxisIndexByPosition(x, y);
    return this.getPointInfoByIndex(index);
  };
  /**
   * 根据索引获取pointinfo
   * @param index
   * @returns
   */
  public getPointInfoByIndex(index) {
    const valueArray = get(this.areas, 'values') || this.valueArray;
    // this._stack
    let value;
    const globalIndex = index + this.startIndex;
    if (valueArray) {
      // value能是叠加过的
      value = valueArray[globalIndex];
    } else {
      value = this.valueArray[globalIndex];
    }
    // 真实value
    const trueValue = this.valueArray[globalIndex];
    let point;
    if (value != null) {
      point = pointMultiplyMatrix({ x: index, y: value }, this.matrix);
    }
    const pointInfo = new PointInfo(point);
    pointInfo.setYValue(trueValue);
    pointInfo.setValue(value);
    pointInfo.setIndex(globalIndex);
    let axis;
    const coordinate = this.getCoordinateInner();
    const verticalAxis = coordinate.getVerticalAxisByIndex(this.getYAxisIndex());
    const horizontalAxis = coordinate.getHorizontalAxisByIndex(this.getXAxisIndex());

    if (!verticalAxis || !horizontalAxis) {
      return;
    }

    const categoryAxis = verticalAxis.isValueAxis() ? horizontalAxis : verticalAxis;
    if (categoryAxis === horizontalAxis) {
      axis = horizontalAxis.axisParam;
    } else {
      axis = verticalAxis.axisParam;
    }
    if (axis) {
      if (axis.data) {
        pointInfo.setXValue(axis.data[globalIndex]);
      }
    }
    return pointInfo;
  }
  /**
   * 根据坐标，获取x方向的点的索引
   * @param x
   * @param y
   * @returns
   */
  public getXAxisIndexByPosition(x, y) {
    const inverseMatrix = getInverseMatrix(this.matrix);
    const originPos = pointMultiplyMatrix({ x, y }, inverseMatrix);
    const index = originPos.x;
    return Math.round(index);
  }
  /**
   * 动画对象
   * @returns
   */
  public buildAnimation() {
    if (!this.isAnimation()) {
      return;
    }
    const allTime = 200;
    if (this.calculateTime > allTime) {
      return;
    }
    if (this.animationCore == null) {
      const animationCallback = (timeFloat) => {
        let percent = timeFloat / allTime;
        if (percent > allTime) {
          percent = 1;
        }
        this.drawPercent = percent;
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
      };
      this.animationCore = new AnimationCore(allTime, animationCallback);
    }
    return this.animationCore;
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx: CanvasRenderingContext2D) {
    // this.maxPointInfo = null;
    if (this.memoryPriority === true) {
      this.calculatePointInfoAction();
    }
    this.drawByPercent(ctx, this.drawPercent);
    this.drawMarkLine(ctx);
    if (this.memoryPriority === true) {
      this.pointInfoList = [];
      this.pointInfoListForDraw = [];
    }
  }
  /**
 * 绘制水平或垂直方向的线
 * @param ctx
 * @param horionzotalLine
 * @param verticalLine
 * @param lineStyle
 * @param symbolType
 * @param pointMessage
 * @param pointInfo
 */
  private drawHorizontalOrVerticalLine(
    ctx,
    horionzotalLine,
    verticalLine,
    lineStyle,
    symbolType,
    pointMessage: {yAxis: any, xAxis: any},
    pointInfo = undefined,
  ) {
    if (horionzotalLine) {
      this.drawHVLine(ctx, horionzotalLine, lineStyle, symbolType, pointMessage, pointInfo);
    }
    if (verticalLine) {
      this.drawHVLine(ctx, [verticalLine?.[1], verticalLine?.[0]], lineStyle, symbolType, pointMessage, pointInfo);
    }
  }
  /**
   * 绘制水平或垂直方向的线
   * @param ctx
   * @param horionzotalLine
   * @param lineStyle
   * @param symbolType
   * @param pointMessage
   * @param pointInfo
   */
  private drawHVLine(
    ctx, horionzotalLine, lineStyle,
    symbolType, pointMessage: {yAxis: any, xAxis: any}, pointInfo = undefined,
  ) {
    if (checkPoint(horionzotalLine?.[0]) && checkPoint(horionzotalLine?.[1])) {
      const coordinate = this.getCoordinateInner();
      if (coordinate) {
        const startPoint = horionzotalLine[0];
        const endPoint = horionzotalLine[1];

        // 绘制markLine
        drawLine(ctx, startPoint, endPoint, lineStyle.normal.color, lineStyle.normal.width, [2, 2]);
        if (symbolType === 'circle') {
          drawArc(
            ctx, startPoint.x, startPoint.y, 3,
            this.markLine.lineStyle.normal.color, this.markLine.lineStyle.normal.color,
          );
          drawArc(
            ctx, endPoint.x, endPoint.y, 3,
            this.markLine.lineStyle.normal.color, this.markLine.lineStyle.normal.color,
          );
        }

        // 绘制markLine的label
        if (get(this, 'markLine.label.formatter')) {
          const label = this.markLine.label.formatter(pointInfo.xValue);
          const labelColor = get(this, 'markLine.label.color', this.markLine.lineStyle.normal.color);
          const backgroundColor = get(this, 'markLine.label.backgroundColor');
          const borderRadius = get(this, 'markLine.label.borderRadius', 4);
          const padding = get(this, 'markLine.label.padding', [4, 8]);

          this.drawMarkLineLabelWithBackground(
            ctx,
            label,
            endPoint.x,
            endPoint.y - 10,
            labelColor,
            backgroundColor,
            borderRadius,
            padding,
            this.width,
          );
        }
      }
    }
  }
  /**
 * 绘制markline
 * @param ctx
 * @returns
 */
  public drawMarkLine(ctx) {
    if (!this.markLine || !this.markLine.data || !this.markLine.lineStyle) {
      return;
    }
    const symbolType = getByPath(this.markLine, ['symbol']);
    const { lineStyle } = this.markLine;
    const dashArray = lineStyle.type === DASHED ? [2, 2] : undefined;
    const coordinate = this.getCoordinateInner();
    if (!coordinate) {
      return;
    }
    const verticalAxis = coordinate.getVerticalAxisByIndex(this.getYAxisIndex() || 0);
    const horizontalAxis = coordinate.getHorizontalAxisByIndex(this.getXAxisIndex() || 0);
    const tempRect = coordinate.getTargetRect(horizontalAxis, verticalAxis);
    if (!validateRect(tempRect)) {
      return;
    }
    const targetRect = {
      x: tempRect.x,
      y: tempRect.y - tempRect.height,
      width: tempRect.width,
      height: tempRect.height,
    };
    this.markLine.data.forEach((element) => {
      let pointInfo;
      let verticalLine: [PrimitivePoint, PrimitivePoint];
      let horizontalLine: [PrimitivePoint, PrimitivePoint];
      if (element.xAxis) {
        this.pointInfoList.forEach((pointInfoObj) => {
          if (pointInfoObj.xValue === element.xAxis) {
            pointInfo = pointInfoObj;
            verticalLine = getMarkLineFromRect(targetRect, pointInfo.point, 'vertical');
            return;
          }
        });
      }

      if (element.yAxis) {
        const temp = pointMultiplyMatrix({ x: 0, y: element.yAxis }, this.matrix);
        if (checkPoint(temp)) {
          horizontalLine = getMarkLineFromRect(targetRect, temp, 'horizontal');
        }
      }

      this.drawHorizontalOrVerticalLine(
        ctx,
        horizontalLine,
        verticalLine,
        lineStyle,
        symbolType,
        { xAxis: element?.xValue, yAxis: element.yAxis },
        pointInfo,
      );

      if (pointInfo?.point) {
        const x = pointInfo.point.x || 0;
        if (!this.footPoint) {
          this.footPoint = pointMultiplyMatrix({ x: 1 / 2, y: 0 }, this.matrix);
        }
        if (coordinate) {
          const verticalAxis = coordinate.getVerticalAxisByIndex(this.getYAxisIndex() || 0);
          let yAxisLength = 0;
          if (verticalAxis) {
            yAxisLength = verticalAxis.getAxisLength();
          }

          const bottomY = this.footPoint.y;
          const topY = bottomY - yAxisLength;
          // 绘制markLine
          drawLine(ctx, { x, y: topY }, { x, y: bottomY }, lineStyle.normal.color, lineStyle.normal.width, [2, 2]);
          if (symbolType === 'circle') {
            drawArc(ctx, x, topY, 3, this.markLine.lineStyle.normal.color, this.markLine.lineStyle.normal.color);
            drawArc(ctx, x, bottomY, 3, this.markLine.lineStyle.normal.color, this.markLine.lineStyle.normal.color);
          }

          // 绘制markLine的label
          if (get(this, 'markLine.label.formatter')) {
            const label = this.markLine.label.formatter(pointInfo.xValue);
            const labelColor = get(this, 'markLine.label.color', this.markLine.lineStyle.normal.color);
            const backgroundColor = get(this, 'markLine.label.backgroundColor');
            const borderRadius = get(this, 'markLine.label.borderRadius', 4);
            const padding = get(this, 'markLine.label.padding', [4, 8]);

            this.drawMarkLineLabelWithBackground(
              ctx,
              label,
              x,
              topY - 10,
              labelColor,
              backgroundColor,
              borderRadius,
              padding,
              this.width,
            );
          }
        }
      }
      if (element.type === 'max' && this.maxPointInfo) {
        this.drawMaxMarkLine(ctx, lineStyle, dashArray);
      }
    });
  }
  /**
 * 绘制带背景色的markLine label
 * @param ctx
 * @param label
 * @param x
 * @param y
 * @param color
 * @param backgroundColor
 * @param borderRadius
 * @param padding
 * @param width
 */
  private drawMarkLineLabelWithBackground(
    ctx,
    label: string,
    x: number,
    y: number,
    color: string,
    backgroundColor?: string,
    borderRadius: number = 4,
    padding: number[] = [4, 8],
    width?: number,
  ) {
    const FONT = '12px sans-serif';
    const textWidth = getTextWidth(label, FONT);
    const [paddingTopBottom, paddingLeftRight] = padding;

    // 计算背景框的总宽度和高度
    const bubbleWidth = textWidth + paddingLeftRight * 2;
    const bubbleHeight = 15 + paddingTopBottom * 2;

    // 计算背景框的 x 坐标，使其相对于 x 居中
    let bubbleX = x - bubbleWidth / 2;
    // 边界处理：防止超出左边界
    if (bubbleX < 0) {
      bubbleX = 0;
    }
    // 边界处理：防止超出右边界
    if (width && bubbleX + bubbleWidth > width) {
      bubbleX = width - bubbleWidth;
    }

    // 背景框的中心应该在文本的 y 坐标位置
    const bubbleY = y - bubbleHeight / 2;

    // 文本的 x 坐标应该在背景框的中心位置
    const labelX = bubbleX + bubbleWidth / 2;

    // 绘制背景圆角矩形
    if (backgroundColor) {
      ctx.save();
      ctx.beginPath();
      ctx.fillStyle = backgroundColor;

      // 绘制圆角矩形
      if (borderRadius > 0) {
        const r = Math.min(borderRadius, bubbleHeight / 2);
        ctx.moveTo(bubbleX + r, bubbleY);
        ctx.lineTo(bubbleX + bubbleWidth - r, bubbleY);
        ctx.quadraticCurveTo(
          bubbleX + bubbleWidth,
          bubbleY,
          bubbleX + bubbleWidth,
          bubbleY + r
        );
        ctx.lineTo(
          bubbleX + bubbleWidth,
          bubbleY + bubbleHeight - r
        );
        ctx.quadraticCurveTo(
          bubbleX + bubbleWidth,
          bubbleY + bubbleHeight,
          bubbleX + bubbleWidth - r,
          bubbleY + bubbleHeight
        );
        ctx.lineTo(bubbleX + r, bubbleY + bubbleHeight);
        ctx.quadraticCurveTo(bubbleX, bubbleY + bubbleHeight, bubbleX, bubbleY + bubbleHeight - r);
        ctx.lineTo(bubbleX, bubbleY + r);
        ctx.quadraticCurveTo(bubbleX, bubbleY, bubbleX + r, bubbleY);
      } else {
        ctx.rect(bubbleX, bubbleY, bubbleWidth, bubbleHeight);
      }

      ctx.fill();
      ctx.restore();
    }

    // 绘制文本，文本在背景框中水平垂直居中
    drawText(ctx, label, labelX, y, color, FONT, 'center', 'middle');
  }
  /**
 * 绘制最大值的markline
 * @param ctx
 * @param lineStyle
 * @param dashArray
 * @returns
 */
  private drawMaxMarkLine(ctx, lineStyle, dashArray) {
    if (!this.footPoint) {
      this.footPoint = pointMultiplyMatrix({ x: 0, y: 0 }, this.matrix);
    }
    const leftX = this.footPoint.x;
    const bottomY = this.footPoint.y;
    // 绘制最大值的markLine
    if (this.pointInfoList.length > 2) {
      const firstNode = this.pointInfoList[0];
      const lastNode = this.pointInfoList[this.pointInfoList.length - 1];
      if (this.maxPointInfo.index < firstNode.index || this.maxPointInfo.index > lastNode.index) {
        return;
      }
    }
    if (this.pointInfoList.length == 1) {
      const firstNode = this.pointInfoList[0];
      if (this.maxPointInfo.index != firstNode.index) {
        return;
      }
    }
    if (!this.maxPointInfo.point) {
      return;
    }

    drawLine(
      ctx,
      { x: leftX, y: this.maxPointInfo.point.y },
      { x: this.maxPointInfo.point.x, y: this.maxPointInfo.point.y },
      this.markLine.lineStyle.normal.color,
      lineStyle.normal.width,
      dashArray,
    );
    drawLine(
      ctx,
      { x: this.maxPointInfo.point.x, y: this.maxPointInfo.point.y },
      { x: this.maxPointInfo.point.x, y: bottomY },
      this.markLine.lineStyle.normal.color,
      lineStyle.normal.width,
      dashArray,
    );
    // const theme = this.optionManager.getTheme();
    // 设置markLine的精度precision
    const precision = get(this, 'markLine.precision');
    let value = this.maxPointInfo.getValue();
    if (precision !== undefined) {
      value = value.toFixed(precision);
    }
    let maxPointLabel = `(${this.maxPointInfo.xValue}, ${value})`;
    if (get(this, 'markLine.label.formatter')) {
      maxPointLabel = this.markLine.label.formatter({
        xValue: this.maxPointInfo.xValue,
        yValue: this.maxPointInfo.yValue,
        value: this.maxPointInfo.getValue(),
      });
    }
    const strokeStyle = get(this.markLine, 'bubble.strokeStyle');
    const fillStyle = get(this.markLine, 'bubble.fillStyle');
    const fontColor = get(this.markLine, 'bubble.fontColor');
    const coordinate = this.getCoordinateInner();
    drawBubble(
      ctx,
      coordinate.getCoordinateRect(),
      this.maxPointInfo,
      maxPointLabel,
      strokeStyle,
      fillStyle,
      get(this, 'markLine.label.advancedFormatter'),
      fontColor,
    );
  }
  /**
   * percents，绘制的部分0-1 动画效果
   * @param ctx
   * @param percentForDraw
   */
  public drawByPercent(ctx, percentForDraw) {
    const showTypeIsLine = this.getShowType().indexOf(SERIE_SHOW_TYPE.LINE) >= 0;
    const percent = percentForDraw < 0 ? 0 : percentForDraw;
    let pointInfoList = this.pointInfoListForDraw;
    if (percent && percent < 1) {
      const { endIndex } = getIndexRangeFromPercent(pointInfoList.length, 0, percent);
      pointInfoList = pointInfoList.slice(0, endIndex + 1);
    }
    const coordinateRect: any = this.getCoordinateRect();
    let dashArray: number[] | null = null;
    if (Array.isArray(this.lineStyle?.type)) {
      dashArray = this.lineStyle.type;
    } else if (DASH_CONFIG[this.lineStyle.type]) {
      dashArray = DASH_CONFIG[this.lineStyle.type];
    }
    const innerDraw = (ctx, color) => {
      // visualMap 分色（位置型 LinearGradient 方案）需要 pieces + dimension + outOfRange 色
      const vmForDraw = this.isVisualMap ? this.optionManager.getFromOption('visualMap') : null;
      const piecesForDraw = vmForDraw?.pieces || [];
      const dimensionForDraw = this.visualMapDimension;
      // pieces 之间的空隙（gap）及值域外区域的颜色；未配置时回退系列原色（对齐 ECharts outOfRange 语义）
      const outOfRangeForDraw = vmForDraw?.outOfRange?.color;
      if (!this.step) {
        if (this.getShowType().indexOf(SERIE_SHOW_TYPE.LINE) >= 0) {
          if (!this.smooth || this.controlPoints == null || this.controlPoints.length < 2) {
            drawLinesByPointInfoSkipNull(
              ctx,
              pointInfoList,
              color,
              this.lineWidth,
              dashArray,
              this.connectType,
              this.matrix,
              coordinateRect,
              this.lineOpacity,
              this.symbolOptions,
              this.isVisualMap,
              piecesForDraw,
              dimensionForDraw,
              outOfRangeForDraw,
              this.startIndex,
            );
          } else {
            drawBezierCurveByPointInfoSkipNull(
              ctx,
              pointInfoList,
              this.controlPoints,
              color,
              this.lineWidth,
              dashArray,
              this.connectType,
              this.matrix,
              coordinateRect,
              this.lineOpacity,
              this.symbolOptions,
              this.isVisualMap,
              piecesForDraw,
              dimensionForDraw,
              outOfRangeForDraw,
              this.startIndex,
            );
          }
        }
      } else {
        drawStepLines(ctx, pointInfoList, color, this.lineWidth, coordinateRect);
      }
    };
    const coordinate = this.getCoordinateInner();
    let hasDrawThreshold = false;
    const thresholdObj = getByPath(coordinate, ['thresholdMap', this.xAxisIndex, this.yAxisIndex]);

    const offset = this.lineWidth / 2;

    const lineAddOffset = (twoLine: Array<Array<PrimitivePoint>>, twoValues: Array<Array<IndexPoint>>) => {
      const uPosArray: Array<PrimitivePoint> = [];
      const lowPosArray: Array<PrimitivePoint> = [];
      const len = getByPath(twoLine, [0, 'length']);
      for (let i = 0; i < len; i++) {
        const up: IndexPoint = getByPath(twoValues, [0, i]);
        const lp: IndexPoint = getByPath(twoValues, [1, i]);
        const uPos: PrimitivePoint = getByPath(twoLine, [0, i]);
        const lPos: PrimitivePoint = getByPath(twoLine, [1, i]);
        const newUPos = { ...uPos };
        const newLPos = { ...lPos };

        const { index } = up;
        const pointInfo = pointInfoList[index];
        if (pointInfo && checkPoint(pointInfo.point)) {
          const value = pointInfo.getValue();
          if (value > up.y) {
            // 阈值区域上移
            newUPos.y = newUPos.y + offset;
            newLPos.y = newLPos.y + offset;
          } else if (value < lp.y) {
            // 阈值区域下移
            newUPos.y = newUPos.y - offset;
            newLPos.y = newLPos.y - offset;
          } else {
            // 扩大阈值区域
            newUPos.y = newUPos.y - offset;
            newLPos.y = newLPos.y + offset;
          }
        }

        uPosArray.push(newUPos);
        lowPosArray.push(newLPos);
      }
      return sealPoints(uPosArray, lowPosArray, true);
    };

    if (this.viewClip && thresholdObj) {
      this.viewClip.draw(ctx, [
        {
          draw: (shadowCtx) => {
            const areaArray: Array<Array<Array<IndexPoint>>> = getByPath(thresholdObj, ['areaArray'], []);
            const areaPosArray: Array<Array<Array<PrimitivePoint>>> = getByPath(thresholdObj, ['areaPosArray'], []);
            const rectArray: Array<Array<Array<IndexPoint>>> = getByPath(thresholdObj, ['rectArray'], []);
            const rectPosArray: Array<Array<Array<PrimitivePoint>>> = getByPath(thresholdObj, ['rectPosArray'], []);
            if (areaPosArray.length > 0 && rectPosArray.length > 0) {
              hasDrawThreshold = true;

              // 没有阈值的部分
              shadowCtx.save();
              innerDraw(shadowCtx, this.color);
              shadowCtx.beginPath();
              quicklyForEach(rectPosArray, (posArray: Array<Array<PrimitivePoint>>, index) => {
                buildPath(shadowCtx, lineAddOffset(posArray, rectArray[index]), true);
              });
              shadowCtx.clip();
              shadowCtx.clearRect(0, 0, this.viewClip.outerWidth, this.viewClip.outerHeight);
              shadowCtx.restore();

              // 超出阈值的部分
              shadowCtx.save();
              shadowCtx.beginPath();
              quicklyForEach(rectPosArray, (posArray: Array<Array<PrimitivePoint>>, index: number) => {
                // buildPath(shadowCtx, posArray, true);
                buildPath(shadowCtx, lineAddOffset(posArray, rectArray[index]), true);
              });
              shadowCtx.clip();
              innerDraw(shadowCtx, this.optionManager.isDarkTheme() ? COLOR_SEMANTIC_ERROR_DARK : COLOR_SEMANTIC_ERROR);
              shadowCtx.beginPath();
              quicklyForEach(areaPosArray, (posArray: Array<Array<PrimitivePoint>>, index) => {
                // buildPath(shadowCtx, posArray, true);
                buildPath(shadowCtx, lineAddOffset(posArray, areaArray[index]), true);
              });
              shadowCtx.clip();
              shadowCtx.clearRect(0, 0, this.viewClip.outerWidth, this.viewClip.outerHeight);
              shadowCtx.restore();

              // 阈值内的部分

              shadowCtx.save();
              shadowCtx.beginPath();
              quicklyForEach(areaPosArray, (posArray: Array<Array<PrimitivePoint>>, index) => {
                // buildPath(shadowCtx, posArray, true);
                buildPath(shadowCtx, lineAddOffset(posArray, areaArray[index]), true);
              });
              shadowCtx.clip();
              innerDraw(shadowCtx, this.color);
              shadowCtx.restore();
            }
          },
        },
      ]);
    }

    if (!hasDrawThreshold) {
      innerDraw(ctx, this.color);
    }

    //  visualMap.pieces[i].hoverBold：在原线之上覆盖绘制加粗高亮段
    // 位置：innerDraw 之后（覆盖在原线上方），drawPoints 之前（让 scatter/markPoint 仍在最上层）
    if (this.getShowType().indexOf(SERIE_SHOW_TYPE.LINE) >= 0 && !this.step) {
      this.drawHoverBoldOverlay(ctx);
    }

    if (this.getShowType().indexOf(SERIE_SHOW_TYPE.SCATTER) >= 0) {
      this.drawPoints(ctx, pointInfoList);
    }

    if (this.getShowType().indexOf(SERIE_SHOW_TYPE.SCATTER_TRIANGLE) >= 0) {
      this.drawTrianglePoints(ctx, pointInfoList);
    }

    if (pointInfoList.length === 1 && this.footPoint && showTypeIsLine) {
      // 拖动控件左值等于右值的情况（两个滑块贴在一起），画平行于y轴的线段
      const p: PrimitivePoint = get(pointInfoList, '0.point') as PrimitivePoint;
      if (checkPoint(p)) {
        // if (validateRect(coordinateRect)) {
        //     ctx.save();
        //     ctx.beginPath();
        //     ctx.rect(coordinateRect.x, coordinateRect.y, coordinateRect.width, coordinateRect.height);
        //     ctx.clip();
        //     drawLines(ctx, [pointInfoList[0].point, this.footPoint], this.color, this.lineWidth);
        //     ctx.restore();
        // } else {
        //     drawLines(ctx, [pointInfoList[0].point, this.footPoint], this.color, this.lineWidth);
        // }

        drawArc(ctx, p.x, p.y, this.lineWidth, this.color, this.color, this.lineOpacity);
      }
    }
  }

  /**
   * 绘制折线的点
   * @param ctx
   * @param pointInfos
   */
  public drawPoints(ctx, pointInfos: Array<PointInfo>) {
    const pointRadius = 3;
    quicklyForEach(pointInfos, (item: PointInfo) => {
      if (item && checkPoint(item.point)) {
        let color = this.color;
        if (this.isVisualMap) {
          color = item.getAdditionalDataByKey('pieceColor') || this.color;
        }
        // 同步 lineOpacity，使 series.emphasis.focus 淡化及 lineStyle.opacity 对点标记生效
        drawArc(ctx, item.point.x, item.point.y, pointRadius, color, color, this.lineOpacity);
      }
    });
  }
  /**
 * 把点绘制成三角形
 * @param ctx
 * @param pointInfos
 */
  public drawTrianglePoints(ctx, pointInfos: Array<PointInfo>) {
    // const pointRadius = 2;
    quicklyForEach(pointInfos, (item: PointInfo) => {
      if (item && checkPoint(item.point)) {
        // 同步 lineOpacity，使 focus 淡化对三角点标记生效
        ctx.save();
        ctx.globalAlpha = (ctx.globalAlpha ?? 1) * this.lineOpacity;
        ctx.beginPath();
        ctx.moveTo(item.point.x, item.point.y + 4);
        ctx.lineTo(item.point.x + 4, item.point.y - 4);
        ctx.lineTo(item.point.x - 4, item.point.y - 4);
        // 是否是visualMap
        if (this.isVisualMap) {
          ctx.fillStyle = item.getAdditionalDataByKey('pieceColor') || this.color;
        } else {
          ctx.fillStyle = this.color;
        }
        ctx.fill();
        ctx.restore();
        // drawArc(ctx, item.point.x, item.point.y, pointRadius, this.color, this.color);
      }
    });
  }
  /**
 * 根据索引绘制成柱状图
 * @param ctx
 * @param index
 */
  public drawBarByIndex(ctx: CanvasRenderingContext2D, index: number) {
    const pointInfo: PointInfo = getByPath(this.pointInfoList, [index]);
    if (pointInfo && checkPoint(pointInfo.point)) {
      const p = pointInfo.getAdditionalDataByKey(PrevSerieValue);
      if (checkPoint(p)) {
        ctx.save();
        // 同步 lineOpacity，使 focus 淡化对柱型标记生效（两种 barWidth 分支都受此影响）
        ctx.globalAlpha = (ctx.globalAlpha ?? 1) * this.lineOpacity;
        if (this.barWidth > 0 && this.barWidth <= 2) {
          // v2 90b3a702 此处读 additionalData?.color（阈值告警写入的 key，疑为笔误），
          // 分段色实际存于 pieceColor；这里按特性意图以 pieceColor 优先，保留原 key 兜底
          let color = this.color;
          if (this.isVisualMap) {
            color = pointInfo.getAdditionalDataByKey('pieceColor') || pointInfo.additionalData?.color || this.color;
          }
          drawLine(ctx, { x: p.x, y: p.y }, pointInfo.point, color, this.barWidth);
        } else if (this.barWidth > 2) {
          const rectPonts = getRectPointsByMoveLine([pointInfo.point, p], this.barWidth) as any;
          if (rectPonts?.length > 0) {
            ctx.save();
            ctx.beginPath();
            buildPath(ctx, rectPonts, true);
            ctx.closePath();
            ctx.strokeStyle = this.color;
            ctx.fillStyle = this.color;
            // tvision样式优化，去掉透明图
            // ctx.globalAlpha = 0.8;
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
      }
    }
  }
  /**
 * destroy方法
 */
  public destroy() {
    if (this.animationCore) {
      this.animationCore.clear();
      this.animationCore = null;
    }
  }
  /**
   * 获取坐标区域的矩形范围
   * @returns
   */
  public getCoordinateRect() {
    if (!this.isSupportClip) {
      return null;
    }
    return this.getCoordinateInner()?.getCoordinateRect();
  }

  /**
   * hoverBold 覆盖层专用坐标区：绕过 isSupportClip 门禁。
   * getCoordinateRect() 在 isSupportClip=false 时返回 null（仅用于按需裁剪），
   * 但 hoverBold 的 clipRect 计算与加粗重画始终需要真实坐标区，故回退到 coordinate 实时取值。
   */
  private getBoldClipCoordinateRect() {
    return this.getCoordinateRect() || this.getCoordinateInner()?.getCoordinateRect() || null;
  }
  // 构建路径 moveTo/lineTo
  public buildAreaPath(ctx, points, ctrlPoints) {
    if (!points || points.length < 1) {
      return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.globalAlpha = 1;
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const point = points[i];

      let ctrl1: any = null;

      let ctrl2: any = null;
      if (ctrlPoints && this.isSmooth()) {
        ctrl1 = ctrlPoints[2 * (i - 1) + 0];
        ctrl2 = ctrlPoints[2 * (i - 1) + 1];
      }
      if (ctrl1 && ctrl2) {
        ctx.bezierCurveTo(ctrl1.x, ctrl1.y, ctrl2.x, ctrl2.y, point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
    ctx.closePath();
    ctx.restore();
  }
  /**
 * 或图top层的对象，用于分层绘制
 * @returns
 */
  public getTopLayerLocalElement() {
    const {
      formatter,
      show: showLabel,
      position,
      color,
      font,
      interval: interval1,
      textBorderColor,
      textBorderWidth,
      textBorderType = TEXT_BORDER_TYPE.SOLID,
      textShadowColor,
      textShadowBlur,
      textShadowOffsetX,
      textShadowOffsetY,
      offset,
      backgroundColor,
      hoverBackgroundColor,
      borderRadius,
      padding,
    } = this.getLabelParam();
    const validRect = this.getCoordinateRect();
    const createTextRenders = (pointInfoList: Array<PointInfo>, pInterval) => {
      const array = [];
      // eslint-disable-next-line @typescript-eslint/keyword-spacing
      for (let i = 0; i < pointInfoList.length; i = i + pInterval) {
        const pointInfo: PointInfo = pointInfoList[i];
        const value = pointInfo.getYValue();
        let text = value;
        const newText = formatter?.(pointInfo);
        if (newText) {
          text = newText;
        }
        const pos = pointInfo.getPoint();
        if (showLabel
          && (isString(text) || isNum(text))
          && checkPoint(pos)
          && (!validRect || isInRect(validRect, pos.x, pos.y))) {
          const textRender = new RotateTextRender(text);
          textRender.setFont(font);
          textRender.setColor(color);
          textRender.setTextBorder({
            textBorderColor,
            textBorderWidth,
            textBorderType,
          });
          textRender.setTextShadow({
            textShadowColor,
            textShadowBlur,
            textShadowOffsetX,
            textShadowOffsetY,
          });
          // 设置背景色（非hover状态）
          if (backgroundColor) {
            textRender.setBackgroundColor(backgroundColor);
          }
          // 设置圆角
          if (borderRadius) {
            textRender.setBorderRadius(borderRadius);
          }
          // 设置padding
          if (padding) {
            textRender.setPaddings(padding);
          }
          textRender.calculateSize();
          let verticalAlign = 'middle';
          let horizontalAlign = 'center';
          if (position === 'top') {
            verticalAlign = 'bottom';
          } else if (position === 'bottom') {
            verticalAlign = 'top';
          }
          if (position === 'left') {
            horizontalAlign = 'right';
          } else if (position === 'right') {
            horizontalAlign = 'left';
          }
          textRender.setPosition(pos.x, pos.y, horizontalAlign, verticalAlign, offset);

          // 存储hover背景色配置，用于hover时动态切换
          textRender.setAdditionalData({
            normalBackgroundColor: backgroundColor || null, // 保存正常状态背景色
            hoverBackgroundColor: hoverBackgroundColor || null, // 保存hover背景色
            isHovered: false, // 当前hover状态
          });

          array.push(textRender);
        }
      }
      return array;
    };
    const isCollision = (textRenders: Array<RotateTextRender>): boolean => {
      let rect;
      const collision = quicklyFindInArray(textRenders, (textRender: RotateTextRender) => {
        const tRect = textRender.getRect();
        if (validateRect(tRect) && validateRect(rect)) {
          if (isIntersect(tRect, rect)) {
            return true;
          }
        }
        rect = unionRect(rect, tRect);
      });
      return !!collision;
    };
    const getIntervalTextRender = (pointInfoList: Array<PointInfo>) => {
      let start = 1;
      let end = pointInfoList.length;
      let mid;
      let textRendersResult: RotateTextRender[] = createTextRenders(pointInfoList, pointInfoList.length);
      while (start <= end) {
        mid = Math.floor((start + end) / 2);
        const textRenders = createTextRenders(pointInfoList, mid);
        const collision = isCollision(textRenders);

        if (collision) {
          if (start == end) {
            return textRendersResult;
          }
          start = mid + 1;
        } else {
          textRendersResult = textRenders;
          if (start === end) {
            return textRendersResult;
          }
          end = mid - 1;
        }
      }
      return textRendersResult;
    };
    const localElement = new BasicRenderItem();
    let tRenders = [];
    if (interval1 >= 0) {
      tRenders = createTextRenders(this.pointInfoList, interval1 + 1);
    } else {
      tRenders = getIntervalTextRender(this.pointInfoList);
    }
    localElement.draw = (ctx) => {
      if (this.isVisible()) {
        tRenders.forEach((item) => {
          item.draw(ctx);
        });
      }
    };
    localElement.getRect = () => {
      let rect;
      quicklyForEach(tRenders, (textRender) => {
        rect = mergeRect(textRender.getRect(), rect);
      });
      return rect;
    };

    // 为label层元素添加hover检测能力
    (localElement as any).isInHover = ({ x, y }: { x: number; y: number }) => {
      if (!this.isVisible()) {
        return false;
      }

      let hoveredRender: RotateTextRender | null = null;

      // 遍历所有label，检查鼠标是否在某个label上
      for (const textRender of tRenders) {
        const rect = textRender.getRect();
        if (validateRect(rect) && isInRect(rect, x, y)) {
          hoveredRender = textRender;
          break;
        }
      }

      // 更新所有label的hover状态和背景色
      let hasChange = false;
      tRenders.forEach((textRender: RotateTextRender) => {
        const data = textRender.getAdditionalData();
        if (data?.hoverBackgroundColor) {
          const isCurrentlyHovered = textRender === hoveredRender;

          // 检测状态是否发生变化
          if (data.isHovered !== isCurrentlyHovered) {
            hasChange = true;
            data.isHovered = isCurrentlyHovered;

            // 根据hover状态切换背景色
            if (isCurrentlyHovered) {
              textRender.setBackgroundColor(data.hoverBackgroundColor);
            } else {
              textRender.setBackgroundColor(data.normalBackgroundColor);
            }
          }
        }
      });

      // 如果有状态变化，触发重绘
      if (hasChange) {
        this.labelLocalElement?.dirtyItself();
      }

      return !!hoveredRender;
    };

    this.labelLocalElement = localElement;
    return localElement;
  }

  private applyDraw(ctx, param: {
    alpha: number,
    color: string,
    linearGradient: any,
    customLinearGradient?: any,
    rect?: any,
  }) {
    const { alpha, color, linearGradient, customLinearGradient, rect } = param;
    // ctx.globalAlpha = 0;
    // 使用destination-out清除path内的区域
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = alpha;
    // 使用source-over填充path内的区域
    ctx.globalCompositeOperation = 'source-over';
    // 创建线性渐变
    let grd;
    if (customLinearGradient) {
      grd = customLinearGradient;
    } else if (this.areaStyle?.gradient) {
      // 默认渐变（对齐 v2）：沿面积包围盒自上而下，由系列色 15% 不透明度过渡到全透明，
      // 透明度再乘以 areaStyle.opacity；包围盒坐标无效时退回纯色填充
      const x = rect?.x;
      const y = rect?.y;
      const y1 = rect?.y + rect?.height;
      if (isFinite(x) && isFinite(y) && isFinite(y1)) {
        grd = ctx.createLinearGradient(x, y, x, y1);
        grd.addColorStop(0, colorWithAlpha(color, 0.15));
        grd.addColorStop(1, colorWithAlpha(color, 0));
      }
    } else if (linearGradient && checkPoint(linearGradient.begin) && checkPoint(linearGradient.end)) {
      if (linearGradient.beginIndex > linearGradient.endIndex) {
        grd = ctx.createLinearGradient(
          linearGradient.begin.x,
          linearGradient.begin.y,
          linearGradient.begin.x,
          linearGradient.end.y,
        );
      } else {
        grd = ctx.createLinearGradient(
          linearGradient.end.x,
          linearGradient.end.y,
          linearGradient.end.x,
          linearGradient.begin.y,
        );
      }
      grd.addColorStop(1, color); // area已经有一层透明度了，不需要再处理
      grd.addColorStop(0, '#fff');
    }
    ctx.fillStyle = grd ? grd : color;
    ctx.fill();
  };

  private drawAreaConnectType(ctx, validRect, connectParam) {
    const { prevLinePoint, prevLinePointProj, areaLineEnd, end, alpha, fillColor, linearGradient, rect } = connectParam;
    ctx.save();
    if (validRect) {
      ctx.beginPath();
      ctx.rect(validRect.x, validRect.y, validRect.width, validRect.height);
      ctx.clip();
    }
    if (
      checkPoint(prevLinePoint)
      && checkPoint(prevLinePointProj)
      && checkPoint(areaLineEnd)
      && checkPoint(end)
    ) {
      // 填充四个点围成的区域
      this.buildAreaPath(ctx, [prevLinePoint, areaLineEnd, end, prevLinePointProj], null);
      this.applyDraw(ctx, { alpha, color: fillColor, linearGradient, rect });
      ctx.restore();
    }
  }

  /**
   * 获取渐变线段参数
   * 根据 createLinearGradient 设计的结构。
   * @return {null | { begin: Point, end: Point }} begin表示最高点；end表示最高点映射到x轴上的点
   */
  private getLineGradientInfo(pointInfoList) {
    // 没有配置区域渐变色效果开关，或者非阶梯图（这里保持原来的特性），不开启渐变效果
    if (!this.areaStyle?.gradient && !this.step) {
      return null;
    }
    // 值为空（null 等）的数据点 point 为 null，计算渐变时跳过；没有有效点时不使用渐变
    const validPointInfoList = pointInfoList.filter(pointInfo => checkPoint(pointInfo?.point));
    if (validPointInfoList.length === 0) {
      return null;
    }
    /**
     * begin表示最高点；
     * end表示最高点映射到x轴上的点
     */
    const grd = {
      begin: null,
      end: null,
    };
    // 这里是求坐标轴原点的坐标 pointMultiplyMatrix({ x: 0, y: 0 }, this.matrix);
    const areaLineEndOrigin = pointMultiplyMatrix(validPointInfoList[0].point, this.inverseMatrix);
    const origin = pointMultiplyMatrix({ x: areaLineEndOrigin.x, y: 0 }, this.matrix);

    for (let t = 0; t < validPointInfoList.length; t++) {
      if (!grd.begin) {
        grd.begin = Object.assign({}, validPointInfoList[0].point);
        grd.end = Object.assign({}, validPointInfoList[0].point);
      } else {
        // 找到最高的
        if (validPointInfoList[t].point.y <= grd.begin.y) {
          grd.begin = Object.assign({}, validPointInfoList[t].point);
        }
      }
    }
    grd.end.x = grd.begin.x;
    grd.end.y = origin.y; // 和原点一个高度
    return grd;
  }
  /**
 * 绘制填充区域
 * @param ctx
 * @param percent
 * @returns
 */
  public drawArea(ctx, percent) {
    let alpha = get(this.getAreaStyle(), 'opacity', CHART_AREA_OPACITY);
    alpha = parseFloat(alpha) || 0;
    let pointInfoList = this.pointInfoListForDraw;
    const linearGradient = this.getLineGradientInfo(pointInfoList);
    const { length } = pointInfoList;
    if (percent && percent < 1) {
      pointInfoList = pointInfoList.slice(0, Math.round(percent * length));
    }
    const lineResult = splitPointInfoAndCtrlPoint(pointInfoList, this.controlPoints);
    const pointInfoListArray = get(lineResult, 'pointInfoListArray', []);
    const controlPointsArray = get(lineResult, 'controlPointsArray', []);
    if (length < 2) {
      return;
    }
    let prevLinePoint = null;
    let prevLinePointProj = null;
    for (let i = 0; i < pointInfoListArray.length; i++) {
      const pointInfos = pointInfoListArray[i];
      const cList = controlPointsArray[i];
      let start;
      let end;
      if (pointInfos.length > 0) {
        const areaLineStart = pointInfos[pointInfos.length - 1].point;
        const areaLineEnd = pointInfos[0].point;
        // 这里是求坐标轴原点的坐标 pointMultiplyMatrix({ x: 0, y: 0 }, this.matrix);
        const areaLineStartOrigin = pointMultiplyMatrix(areaLineStart, this.inverseMatrix);
        const areaLineEndOrigin = pointMultiplyMatrix(areaLineEnd, this.inverseMatrix);
        // 计算起点和结束点在x轴的投影
        start = pointMultiplyMatrix({ x: areaLineStartOrigin.x, y: 0 }, this.matrix);
        end = pointMultiplyMatrix({ x: areaLineEndOrigin.x, y: 0 }, this.matrix);
        const points: any = [];
        // 形成一个封闭路径
        // 封闭路径底部点数据（对齐 v2 bd489e76：堆叠面积图的填充区域由「每条折线与 0 基线」
        // 优化为「每条折线之间的区域」，下边界点取 stack 值相同的前一个系列的数据点）
        const bottomPoints: any = [];

        for (let i = 0; i < pointInfos.length; i++) {
          // 底部点缺省取该点在 x 轴的投影；沿用 master 既有的 逆矩阵 -> 正变换 算法，
          // v2 原版此处直接用画布坐标再乘一次 matrix（会二次变换），这里按 master 语义修正
          const bottomOrigin = pointMultiplyMatrix(pointInfos[i].point, this.inverseMatrix);
          const xAsisPoint = pointMultiplyMatrix({ x: bottomOrigin.x, y: 0 }, this.matrix);
          const prevSerieValue = pointInfos[i].additionalData?.prevSerieValue;
          if (!this.step) {
            points.push(pointInfos[i].point);
            bottomPoints.push(prevSerieValue || xAsisPoint);
          } else {
            // 两个点的时候，不显示阶梯的样式
            if (i > 0 && pointInfos.length > 2) {
              const beforePrevSerieValue = pointInfos[i - 1]?.additionalData?.prevSerieValue;
              points.push({ x: pointInfos[i].point.x, y: pointInfos[i - 1].point.y });
              bottomPoints.push(
                prevSerieValue
                  ? { x: prevSerieValue.x, y: beforePrevSerieValue ? beforePrevSerieValue.y : xAsisPoint.y }
                  : xAsisPoint,
              );
            }
            points.push(pointInfos[i].point);
            bottomPoints.push(prevSerieValue || xAsisPoint);
          }
        }
        if (bottomPoints.length > 0) {
          // 底部点逆序，与上方折线点首尾相接形成闭合路径
          points.push(...bottomPoints.reverse());
        }
        const validRect = this.getCoordinateRect();
        const fillColor = isString(this.areaStyle?.color) ? this.areaStyle?.color : this.color;
        ctx.save();
        // 剪切矩形区域
        if (validRect) {
          ctx.beginPath();
          ctx.rect(validRect.x, validRect.y, validRect.width, validRect.height);
          ctx.clip();
        }
        let customLinearGradient;
        const areaLinearGradient = this.getAreaStyle()?.color;
        const rect = calculateRect(points);
        if (areaLinearGradient) {
          customLinearGradient = buildLinearGradient(
            ctx,
            areaLinearGradient,
            rect?.x,
            rect?.y,
            this.color,
            this.matrix,
            rect,
          );
        }
        this.buildAreaPath(ctx, points, cList);
        this.applyDraw(ctx, { alpha, color: fillColor, linearGradient, customLinearGradient, rect });
        ctx.restore();

        if (this.connectType === CONNECT_NULLS) {
          const connectParam = { prevLinePoint, prevLinePointProj, areaLineEnd, end, alpha, fillColor, linearGradient, rect };
          this.drawAreaConnectType(ctx, validRect, connectParam);
        }
        prevLinePoint = checkPoint(areaLineStart) ? areaLineStart : prevLinePoint;
        prevLinePointProj = checkPoint(start) ? start : prevLinePointProj;
      }
    }
  }
  showLabel = () => this.getSerieLabel()?.show;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  drawAfter(ctx) {
  }

  public getWidthPercent(point: PrimitivePoint, nextPoint: PrimitivePoint) {
    let percent = this.percent;
    if (isPercent(percent)) {
      percent = parseFloat(percent) / 100;
    } else {
      if (typeof percent === 'number' && !isNaN(percent)) {
        percent = percent
          / getMax(Math.abs(point.x - nextPoint.x), Math.abs(point.y - nextPoint.y));
        percent = percent > 1 ? 0.5 : percent;
      } else {
        percent = 0.5;
      }
    }
    const defaultPercent = 1 / 3;
    percent = convertToNum(percent, defaultPercent);
    if (percent <= 0) {
      percent = defaultPercent;
    }
    if (percent > 1) {
      percent = 1;
    }
    return percent;
  }
}

defaultsManager.register(ChartLine);
