import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import { trim, get, isNum, convertToNum, checkPoint, getMax, isPercent, quicklyForEach, quicklyFindInArray, isFun, isString, getByPath, hex2Rgba, rgba2Hex } from '../../utils/commonUtil';
import { pointMultiplyMatrix, getInverseMatrix } from '../../utils/matrixUtil';
import { calculatePosition, calculateRect, getRectFromAlign, isInRect, isIntersect, mergeRect, pointRound, rectAddPaddings, roundRectPath, validateRect } from '../../utils/drawUtil';
import PointInfo from '../../interface/pointInfo';
import BarPlugin from './plugins/barPlugin';
import RotateTextRender from '../../render/rotateTextRender';
import { AnimationCore } from '../../animation/animation';
import { AXIS_DRAW_PIXEL_OFFSET, HorizontalAlign, HORIZONTAL_ALIGN_LIST, TEXT_BORDER_TYPE, VerticalAlign, VERTICAL_ALIGN_LIST } from '../../utils/constant';
import defaultsManager from '../../option/defaults';
import IRenderItem from '../../interface/iRenderItem';
import BasicRenderItem from '../../render/BasicRenderItem';
import WrapperRotateRenderForBasicRender from '../../render/wrapperRotateTextRenderForBasicRender';
import ValueDataManage from '../../data-manage/valueRangeDataManager';
import PrimitivePoint from '../../interface/PrimitivePoint';
import {
  applyThresholdStops,
  buildThresholdStops,
  NormalizedThresholds,
  resolveThresholdColor,
  ThresholdGradientMode,
  ValueDomain,
} from '../../utils/thresholdUtil';

/**
 * 柱子描边的默认宽度。描边以矩形边为中线，向外扩半个线宽。
 * calculatePointInfo 按柱子的实际绘制范围（含描边）判断是否与轴线重叠，
 * 裁剪判断与实际绘制必须使用同一个宽度（见 borderWidth）。
 */
const DEFAULT_BAR_BORDER_WIDTH = 1;

/** 轴线在柱子生长方向上的实际绘制范围 */
interface AxisLineRange {
  min: number;
  max: number;
}

/**
 * 轴线的实际绘制范围。轴线绘制在平移了 AXIS_DRAW_PIXEL_OFFSET 的底层画布上，
 * 范围为 [axisStart + AXIS_DRAW_PIXEL_OFFSET - width / 2, axisStart + AXIS_DRAW_PIXEL_OFFSET + width / 2]。
 * @param axis 轴线所在的轴
 * @param axisStart 轴线起点在柱子生长方向上的坐标
 */
function getAxisLineRange(axis, axisStart: number): AxisLineRange {
  const width = axis.getAxisLineWidth();
  const center = axisStart + AXIS_DRAW_PIXEL_OFFSET;
  return { min: center - width / 2, max: center + width / 2 };
}

/**
 * 柱子的实际绘制范围是否与轴线重叠
 * @param barMin 柱子在生长方向上的最小坐标
 * @param barMax 柱子在生长方向上的最大坐标
 * @param axisLineRange 轴线的实际绘制范围
 * @param borderExtend 描边向外扩出的宽度（描边宽度的一半）
 */
function isBarOverAxisLine(barMin: number, barMax: number, axisLineRange: AxisLineRange, borderExtend: number) {
  return barMin - borderExtend < axisLineRange.max && barMax + borderExtend > axisLineRange.min;
}

export default class ChartBar extends Pipeline implements ElementUI {
  static readonly type = 'bar';
  /** 数据系列的默认配置 */
  static readonly defaultSerie = {
    barWidth: '40%',
    barGap: 2,
  };
  /* 柱状图定制化需求，重写公共组件配置 */
  static readonly customs = {
    tooltip: {
      axisPointer: {
        type: 'shadow',
      },
    },
    legend: {
      icon: 'square',
    },
  };
  // 显示的数值serie.data
  public valueArray;
  // 点的信息
  public pointInfoList: Array<PointInfo> = [];
  public optionManager;
  public eventHandler;
  // x轴索引
  public xAxisIndex;
  // y轴索引
  public yAxisIndex;
  // 开始索引
  public startIndex;
  // 结束索引
  public endIndex;
  // 数据索引
  public dataIndex;
  // 填充色
  public color;
  // 边框色
  public borderColor;
  // 边框宽度（px），0 表示不描边
  private borderWidth = DEFAULT_BAR_BORDER_WIDTH;
  // 最大值data
  public maxData;
  // 是否重新计算
  public needCalculate;
  // 偏移
  public barOffset;
  // 分组id
  public stack;
  // 垂足
  public footPoint;
  public barPlugin: BarPlugin;
  // 宽度
  public barWidth;
  // 最大宽度
  public barMaxWidth;
  // 矩形列表
  public rectList;
  // 分组数量
  public groupCount = 1;
  // 索引
  public index = 0;
  public maxValueColor = 'rgba(213, 227, 246, 0.7)';
  public areas;
  public percent;
  private barMinHeight;
  private calculateTime: any = 0;
  // 是否展示动画
  public animationCore: AnimationCore;
  // chart实例
  public chart;
  private drawPercent = 1;
  private valueRangeDataManage: ValueDataManage = new ValueDataManage();
  // 透明度
  private opacity = 1;
  private focus = '';
  // 阈值配置（分档数据 + 渐变模式）。配了阈值即启用阈值着色，不配则走系列色
  private thresholds: NormalizedThresholds = null;
  // 数值轴域 [minSupport, maxSupport]，由 calculatePointInfo 同步
  private valueDomain: ValueDomain = [0, 1];
  // inside 色带缓存：避免每次重绘都重建 CanvasGradient
  private gradientCache: { key: string; ctx: any; gradient: CanvasGradient } = null;
  // 无障碍纹理缓存：档位下标 -> 图案
  private decalPatterns: Map<string, CanvasPattern> = new Map();
  /** plugin 与 gradientMode / decal 组合不支持的提示，只打一次 */
  private pluginThresholdWarned = false;
  public constructor(optionManager, serie, eventHandler) {
    super();
    this.optionManager = optionManager;
    this.valueArray = serie.data;
    this.eventHandler = eventHandler;
    this.maxData = serie.maxData;
  }
  public setColor(color, notFire = false) {
    this.color = color;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this });
    }
  }
  /**
  * 获取取值范围
  * @param startIndex
  * @param endIndex
  * @returns
  */
  public getAreaValueRange(startIndex, endIndex) {
    return this.valueRangeDataManage.getValueRange(
      this.areas?.values || this.valueArray,
      startIndex,
      endIndex,
      null,
      this.getPlugin()?.getRange,
    );
  }
  /**
  * 获取关联的左白轴
  * @returns
  */
  private getCoordinateInner() {
    return this.chart?.coordinateControl?.coordinate;
  }

  public setChart(chart) {
    this.chart = chart;
  }

  public setFocus(focus) {
    this.focus = focus;
  }

  public getFocus() {
    return this.focus;
  }
  /**
  * 设置边框颜色
  * @param borderColor
  */
  public setBorderColor(borderColor) {
    this.borderColor = borderColor;
  }

  /**
   * 设置边框宽度：0 表示不描边；未配置或配置非法时回退为默认宽度
   */
  public setBorderWidth(borderWidth) {
    let width = convertToNum(borderWidth, DEFAULT_BAR_BORDER_WIDTH);
    if (!Number.isFinite(width) || width < 0) {
      width = DEFAULT_BAR_BORDER_WIDTH;
    }
    this.borderWidth = width;
  }

  /**
   * 设置阈值配置
   * @param thresholds 归一化后的阈值配置
   */
  public setThresholds(thresholds: NormalizedThresholds) {
    this.thresholds = thresholds;
    // 分档变了，旧色带必须失效
    this.gradientCache = null;
  }

  /**
   * 获取阈值配置
   * @returns 阈值配置
   */
  public getThresholds(): NormalizedThresholds {
    return this.thresholds;
  }

  /**
   * 获取阈值渐变模式（取自 thresholds.gradientMode，未配置时为 'none'）
   * @returns 渐变模式
   */
  public getGradientMode(): ThresholdGradientMode {
    return this.thresholds ? this.thresholds.gradientMode : 'none';
  }

  /**
   * 设置数值轴域，用于解析 percentage 模式阈值以及定位 inside 色带
   * @param min 轴域最小值
   * @param max 轴域最大值
   */
  public setValueDomain(min: number, max: number) {
    const domainMin = isNum(min) ? convertToNum(min, 0) : 0;
    const domainMax = isNum(max) ? convertToNum(max, 1) : 1;
    // 轴域退化为单点时给一个非零跨度，避免除零（与 coordinate 的矩阵计算口径一致）
    const next: ValueDomain = domainMax === domainMin
      ? [domainMin, domainMin + 1]
      : [domainMin, domainMax];
    if (next[0] !== this.valueDomain[0] || next[1] !== this.valueDomain[1]) {
      // 轴域变了，色带锚点随之改变，缓存必须失效
      this.gradientCache = null;
    }
    this.valueDomain = next;
  }

  /**
   * 获取数值轴域
   * @returns [min, max]
   */
  public getValueDomain(): ValueDomain {
    return this.valueDomain;
  }

  public setPercent(percent) {
    this.percent = percent;
  }

  public setBarMaxWidth(width) {
    this.barMaxWidth = width;
  }
  /**
   * 设置最小高度
   * @param barMinHeight
   */
  public setBarMinHeight(barMinHeight: number) {
    this.barMinHeight = barMinHeight;
  }

  public setPlugin(plugin: BarPlugin) {
    this.barPlugin = plugin;
  }

  public getPlugin() {
    return this.barPlugin;
  }

  public pickOutPointInfo() {
    return [this.pointInfoList?.concat?.() || []];
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx) {
    const listArray = this.pickOutPointInfo();
    for (let i = 0; i < listArray.length; i++) {
      const list = listArray[i];
      this.drawBars(ctx, list);
    }
  }

  /**
 * 获取分组数量
 * @param count
 */
  public setGroupCount(count) {
    this.groupCount = count;
  }

  public getGroupCount() {
    return this.groupCount;
  }
  /**
 * 设置索引
 * @param index
 */
  public setIndex(index) {
    this.index = index;
  }
  /**
 * 获取颜色
 * @param index
 * @returns
 */
  public getColor(index = 0) {
    if (Array.isArray(this.color) && this.color.length > 0) {
      return this.color[index % this.color.length];
    }
    return this.color;
  }
  /**
 * 设置可见性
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
   * 绘制方法
   * @param ctx
   * @param list
   */
  public drawBars(ctx, list) {
    if (list) {
      this.rectList = [];
      const plugin = this.getPlugin();
      // plugin 接管绘制时不会用到 inside 色带，跳过构建
      // inside 模式下整张图共用一条按数值轴域定位的色带，只需构建一次（带缓存）
      const insideGradient = plugin ? null : this.getOrCreateAxisGradient(ctx);
      // 对齐 MR !417 code-review 2.5：plugin 只接收命中档位的代表色，
      // gradientMode（inside / bar）与 decal 不作用于插件路径，不静默忽略，给出一次性提示
      if (plugin && this.useThresholds() && !this.pluginThresholdWarned
        && (this.getGradientMode() !== 'none' || this.useDecal())) {
        this.pluginThresholdWarned = true;
        console.warn('[tcharts] thresholds.gradientMode / thresholds.decal 对 bar plugin 不生效，plugin 仅接收命中档位色');
      }
      list.forEach((element: PointInfo, index) => {
        if (plugin) {
          plugin.draw(ctx, {
            data: element.getYValue(),
            color: this.resolveColor(element, index, this.color),
            offset: element.getAdditionalDataByKey('offset'),
            paddings: element.getAdditionalDataByKey('paddings'),
            matrix: this.matrix,
            index,
          });
          return;
        }
        const maxDataPoint = element.getAdditionalDataByKey('maxDataPoint');
        if (checkPoint(maxDataPoint)) {
          ctx.save();
          ctx.beginPath();
          roundRectPath(
            ctx,
            maxDataPoint.x - 10 + this.barOffset || 0,
            maxDataPoint.y,
            20,
            this.footPoint.y - maxDataPoint.y,
            0,
          );
          ctx.closePath();
          ctx.fillStyle = this.maxValueColor;
          ctx.globalAlpha = 0.1;
          ctx.fill();
          ctx.restore();
        }
        const rect = element.getAdditionalDataByKey('barRect');
        if (validateRect(rect) && rect.height != 0 && rect.width != 0) {
          ctx.save();
          ctx.beginPath();
          // eslint-disable-next-line max-len
          const xAxisType = this.optionManager.getFromOption('xAxis.0.type');
          // 仅紧贴类目轴轴线的柱子会置位，见 calculatePointInfo
          const hideLeftBorder = !!element.getAdditionalDataByKey('hideLeftBorder');
          const hideBottomBorder = !!element.getAdditionalDataByKey('hideBottomBorder');
          let drawX = rect.x;
          let drawY = rect.y;
          let drawWidth = this.getMinSize(rect.width);
          let drawHeight = this.getMinSize(rect.height);
          if (xAxisType === 'value') {
            drawWidth = this.getMinSize(rect.width) * this.drawPercent;
          } else {
            drawHeight = this.getMinSize(rect.height) * this.drawPercent;
            // 下边缘已让到轴线上的柱子始终以该边缘为底：最小尺寸兜底的柱子向上生长，不会盖住轴线
            drawY = hideBottomBorder
              ? rect.y + rect.height - drawHeight
              : rect.y + rect.height * (1 - this.drawPercent);
          }
          // 边框宽度为 0 时不描边，此时设置的 lineWidth 不会被用到
          roundRectPath(ctx, drawX, drawY, drawWidth, drawHeight, 0, this.borderWidth);

          this.rectList.push({
            x: rect.x,
            y: rect.y,
            width: this.getMinSize(rect.width),
            height: this.getMinSize(rect.height),
          });
          ctx.closePath();
          const strokeBar = () => {
            // 边框宽度为 0：不描边
            if (!(this.borderWidth > 0)) {
              return;
            }
            if (!hideLeftBorder && !hideBottomBorder) {
              ctx.stroke();
              return;
            }
            // 紧贴轴线的柱子不绘制贴轴那一侧的描边，避免描边向外扩出导致柱子与轴线之间出现空隙
            const right = drawX + drawWidth;
            const bottom = drawY + drawHeight;
            ctx.beginPath();
            if (hideLeftBorder) {
              // 上 → 右 → 下
              ctx.moveTo(drawX, drawY);
              ctx.lineTo(right, drawY);
              ctx.lineTo(right, bottom);
              ctx.lineTo(drawX, bottom);
            } else {
              // 左 → 上 → 右
              ctx.moveTo(drawX, bottom);
              ctx.lineTo(drawX, drawY);
              ctx.lineTo(right, drawY);
              ctx.lineTo(right, bottom);
            }
            ctx.stroke();
          };
          if (this.useThresholds()) {
            // 阈值路径（对齐 MR !417 code-review 2.3）：
            // 填充 / 纹理 / 描边统一只通过 globalAlpha 施加一次 pipeline opacity，
            // 颜色原样交给 Canvas 解析（rgb / hsl / 命名色 / 自带 alpha 均可，自带 alpha 与 opacity 相乘），
            // 避免 hex2Rgba 不识别非 hex 格式、以及显式 borderColor 被 opacity 重复相乘（0.1² = 0.01）
            const fillStyle = this.resolveBarFillStyle(ctx, element, index, this.getColor(index), insideGradient);
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = fillStyle;
            ctx.fill();
            // 无障碍纹理：所有柱子共用同一种图案，在填充色之上再 fill 一次，
            // 让颜色不再是唯一的区分手段。同一路径复用即可，无需重建路径。
            if (this.useDecal()) {
              const pattern = this.getDecalPattern(ctx);
              if (pattern) {
                ctx.fillStyle = pattern;
                ctx.fill();
              }
            }
            // 描边色：显式配置的 borderColor 优先；
            // 否则与填充同源（含渐变本身），避免单一纯色描边在渐变柱的某处露出一圈可见边框
            ctx.strokeStyle = this.borderColor || fillStyle;
            strokeBar();
          } else {
            // 无阈值：保持改动前的原有行为
            // 避免传入的 color 已经带了 opacity 属性导致此处设置不生效
            let curColor = this.getColor(index);
            if (this.opacity !== 1) {
              curColor = rgba2Hex(this.getColor(index));
            }
            ctx.fillStyle = hex2Rgba(curColor, this.opacity);
            ctx.fill();
            ctx.strokeStyle = hex2Rgba(this.borderColor || curColor, this.opacity);
            strokeBar();
          }
          ctx.restore();
        }
        // if (showLabel) {
        //   // 目前label显示本身的大小。如果需要堆叠之后的大小，可以使用 element.getValue()
        //   const text = formatter(element.getYValue());
        //   this.drawLabel(ctx, element, text, labelParam);
        // }
      });
    }
  }

  /**
   * 是否启用阈值着色
   * @returns 布尔值
   */
  private useThresholds(): boolean {
    return !!this.thresholds && this.thresholds.steps.length > 0;
  }

  /**
   * 是否开启无障碍纹理
   * @returns 布尔值
   */
  private useDecal(): boolean {
    return this.useThresholds() && this.thresholds.decal !== false;
  }

  /**
   * 色带缓存键：轴域 / 取值口径 / 渐变模式 / 分档数据 / 变换矩阵任意一个变了，缓存就失效。
   * 透明度不进键 —— 它通过 globalAlpha 施加，不参与渐变对象本身。
   * @returns 缓存键
   */
  private gradientCacheKey(): string {
    const [min, max] = this.valueDomain;
    const stepsSig = this.thresholds
      ? this.thresholds.steps.map((s) => `${s.value}:${s.color}`).join(',')
      : '';
    const data = (this.matrix?.data) || [];
    const matrixSig = data.map((row) => (row || []).join('_')).join('|');
    return [
      this.getGradientMode(),
      this.thresholds ? this.thresholds.mode : '',
      min, max, stepsSig, matrixSig,
    ].join('#');
  }

  /**
   * 取（或建）inside 色带。
   * inside 模式下整张图共用一条色带，柱子只是「窗口」，因此一次绘制只需一个渐变对象；
   * 跨重绘再按缓存键复用，避免每次重绘都 createLinearGradient。
   * @param ctx Canvas 上下文
   * @returns 渐变对象，不适用或构建失败时返回 null
   */
  private getOrCreateAxisGradient(ctx): CanvasGradient {
    if (!this.useThresholds() || this.getGradientMode() !== 'inside') {
      return null;
    }
    const key = this.gradientCacheKey();
    if (this.gradientCache && this.gradientCache.key === key && this.gradientCache.ctx === ctx) {
      return this.gradientCache.gradient;
    }
    const gradient = this.createAxisThresholdGradient(ctx);
    // 构建失败不缓存，下一次仍可重试（例如 ctx 未就绪的瞬时状态）
    if (gradient) {
      this.gradientCache = { key, ctx, gradient };
    }
    return gradient;
  }

  /**
   * 生成当前 decal 样式的图案。所有柱子共用同一个 CanvasPattern，
   * 按样式名缓存；切换样式时生成另一份并缓存。
   * @param ctx Canvas 上下文
   * @returns 图案，decal 关闭或环境不支持时返回 null
   */
  private getDecalPattern(ctx): CanvasPattern {
    const style = this.thresholds.decal;
    if (!style || typeof document === 'undefined') {
      return null;
    }
    if (this.decalPatterns.has(style)) {
      return this.decalPatterns.get(style);
    }
    const size = 8;
    const offscreen = document.createElement('canvas');
    offscreen.width = size;
    offscreen.height = size;
    const octx = offscreen.getContext('2d');
    if (!octx) {
      return null;
    }
    octx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    octx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    octx.lineWidth = 2;
    octx.beginPath();
    if (style === 'diagonal') {
      // 正斜线 /
      octx.moveTo(0, size);
      octx.lineTo(size, 0);
      octx.stroke();
    } else if (style === 'backDiagonal') {
      // 反斜线 \
      octx.moveTo(0, 0);
      octx.lineTo(size, size);
      octx.stroke();
    } else if (style === 'cross') {
      // 十字网格
      octx.moveTo(0, size / 2);
      octx.lineTo(size, size / 2);
      octx.moveTo(size / 2, 0);
      octx.lineTo(size / 2, size);
      octx.stroke();
    } else {
      // 点阵
      octx.arc(size / 2, size / 2, 2, 0, Math.PI * 2);
      octx.fill();
    }
    const pattern = ctx.createPattern(offscreen, 'repeat');
    if (pattern) {
      this.decalPatterns.set(style, pattern);
    }
    return pattern;
  }

  /**
   * 颜色解析唯一入口。
   *
   * 柱子、图例、tooltip 色块、数值标签**都必须走这里**，否则会出现「图例蓝、柱子红」。
   * 渐变模式下柱子每一点颜色都不同，这里返回「数据值命中的档位色」作为代表色。
   *
   * @param element 数据点
   * @param index 索引
   * @param defaultColor 系列色（兜底）
   * @returns 颜色字符串
   */
  public resolveColor(element: PointInfo, index: number, defaultColor: string): string {
    if (!this.useThresholds()) {
      return defaultColor;
    }
    return this.resolveHitColor(element) || defaultColor;
  }

  /**
   * 解析单个柱子的填充样式：阈值解析 + 颜色模式 + 渐变模式三者相乘的结果
   * @param ctx Canvas 上下文
   * @param element 数据点
   * @param index 索引
   * @param defaultColor 系列色（兜底）
   * @param insideGradient inside 模式共用的色带
   * @returns 颜色字符串或 Canvas 渐变
   */
  private resolveBarFillStyle(
    ctx,
    element: PointInfo,
    index: number,
    defaultColor: string,
    insideGradient: CanvasGradient,
  ): string | CanvasGradient {
    if (!this.useThresholds()) {
      return defaultColor;
    }
    if (insideGradient) {
      return insideGradient;
    }
    if (this.getGradientMode() === 'bar') {
      const barGradient = this.createBarThresholdGradient(ctx, element, index);
      if (barGradient) {
        return barGradient;
      }
    }
    // none 模式：整根柱子用命中的档位纯色
    return this.resolveColor(element, index, defaultColor);
  }

  /**
   * 解析数据值命中的阈值档位颜色
   * @param element 数据点
   * @returns 命中的颜色，未命中返回 null
   */
  private resolveHitColor(element: PointInfo): string {
    if (!this.useThresholds()) {
      return null;
    }
    return resolveThresholdColor(
      convertToNum(element.getYValue(), NaN),
      this.thresholds,
      this.valueDomain,
    );
  }

  /**
   * 构建按数值轴域定位的色带（Grafana gradientMode = inside）。
   * 柱子的逻辑坐标统一为 (index, value)，矩阵负责处理横/纵向与 inverse，
   * 所以这里只需要把轴域两端点投影到屏幕即可，无需关心柱子朝向。
   * @param ctx Canvas 上下文
   * @returns 渐变对象，构建失败返回 null
   */
  private createAxisThresholdGradient(ctx): CanvasGradient {
    const [min, max] = this.valueDomain;
    const from = pointMultiplyMatrix({ x: 0, y: min }, this.matrix);
    const to = pointMultiplyMatrix({ x: 0, y: max }, this.matrix);
    if (!checkPoint(from) || !checkPoint(to)) {
      return null;
    }
    if (Math.abs(from.x - to.x) < 1e-6 && Math.abs(from.y - to.y) < 1e-6) {
      return null;
    }
    const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
    const ok = applyThresholdStops(gradient, buildThresholdStops(this.thresholds, this.valueDomain));
    return ok ? gradient : null;
  }

  /**
   * 构建压缩到柱子自身数值区间的色带
   *
   * 区间取 `[min(0, value), max(0, value)]`，**offset 恒沿数值递增方向**：
   *
   * - 正柱 `value > 0` → `[0, value]`，与「从基线到柱顶」同向；
   * - 负柱 `value < 0` → `[value, 0]`，柱子从尖端（-40）向上走到基线（0）就是数值递增方向。
   *
   * 这样正负柱完全同构：区间低端（`min`）永远落在屏幕下方、对应 base 档，
   * 区间高端（`max`）永远落在屏幕上方、对应「柱子够到的最高档」。
   *
   * 动画：`bar` 模式的锚点取完整柱段（不随 drawPercent 缩放），动画中柱子只是被渐显的色带「窗口」，
   * 与 `inside` 一致；若要求动画过程中色带铺满当前帧柱段，属后续优化。
   *
   * 早期版本固定用 `[0, value]`，负柱时 `span < 0` 让区间反向：
   * 正向阈值算出的 offset 全为负、被 clamp01 收到 0，再经 applyThresholdStops 的 MIN_GAP
   * 逐档排开后**最高档反而落在最后、offset 最大**，于是整根柱子被画成最高档的颜色
   * （一根 -40 的柱子在 [base, 30, 60, 90] 下会整根变红，而它一档都没够到）；
   * 若阈值本身为负（如 [-50, -20]），基线端也会取错色。
   *
   * @param ctx Canvas 上下文
   * @param element 数据点
   * @param index 索引
   * @returns 渐变对象，不适用或构建失败返回 null
   */
  private createBarThresholdGradient(ctx, element: PointInfo, index: number): CanvasGradient {
    const value = convertToNum(element.getYValue(), NaN);
    if (!isNum(value) || value === 0) {
      return null;
    }
    // 对齐 MR !417 code-review 2.5：堆叠时柱段起点不在零基线，而在下层累计值处。
    // getValue() 是累计值、getYValue() 是本段分量，二者之差即堆叠起点；非堆叠时恒为 0。
    // 阈值命中仍按原始分量（getYValue），色带只是整体平移到实际柱段上
    const cumulative = convertToNum(element.getValue(), NaN);
    const base = isNum(cumulative) ? cumulative - value : 0;
    const from = pointMultiplyMatrix({ x: index, y: base + Math.min(0, value) }, this.matrix);
    const to = pointMultiplyMatrix({ x: index, y: base + Math.max(0, value) }, this.matrix);
    if (!checkPoint(from) || !checkPoint(to)) {
      return null;
    }
    const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
    const ok = applyThresholdStops(
      gradient,
      buildThresholdStops(this.thresholds, [Math.min(0, value), Math.max(0, value)]),
    );
    return ok ? gradient : null;
  }

  getMinSize(size) {
    // 当计算的大小“小于2px，并且大于0”的时候，绘制2px
    const MIN_SIZE = this.barMinHeight;
    if (size === 0) {
      return 0;
    }
    return size > MIN_SIZE ? size : MIN_SIZE;
  }
  /**
   * 返回每个柱状图所在的rect列表
   */
  public getRectList() {
    return this.rectList || [];
  }
  /**
  * 设置偏移
  * @param barOffset
  */
  public setOffset(barOffset) {
    this.barOffset = barOffset;
  }

  public getPointInfo = (x, y) => {
    if (this.pointInfoList.length === 1 && this.footPoint) {
      // 拖动控件左值等于右值的情况
      return this.pointInfoList[0];
    }
    const index = this.getXAxisIndexByPosition(x, y);
    return this.pointInfoList[index || 0];
  };
  public getXAxisIndexByPosition(x, y) {
    const inverseMatrix = getInverseMatrix(this.matrix);
    const originPos = pointMultiplyMatrix({ x, y }, inverseMatrix);
    const index = originPos.x;
    return Math.round(index);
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
  /**
   * 设置y轴索引
   * @returns
   */
  public getYAxisIndex() {
    return this.yAxisIndex;
  }
  public setDataIndex(dataIndex) {
    this.dataIndex = dataIndex;
  }
  public getDataIndex() {
    return this.dataIndex;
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
  public setIsHover(hover) {
    this.hover = hover;
    if (hover === false) {
      this.setOpacity(0.1);
    } else {
      this.setOpacity(1);
    }
    this.eventHandler.dispatchPropertyChangeEvent({
      source: this,
      type: 'color',
    });
  }
  /**
   * 设置透明度
   * @param opacity
   */
  private setOpacity(opacity) {
    this.opacity = opacity;
  }
  /**
   * 设置索引范围
   * @param startIndex
   * @param endIndex
   * @param notFire
   */
  public setIndexRange(startIndex, endIndex, notFire = false) {
    // 设置显示索引范围
    if (this.startIndex != startIndex || this.endIndex != endIndex) {
      this.needCalculate = true;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'IndexRange', source: this });
      }
    }
    this.startIndex = startIndex;
    this.endIndex = endIndex;
  }

  public getWidthPercent(point: PrimitivePoint, nextPoint: PrimitivePoint) {
    let percent = this.percent;
    if (isPercent(percent)) {
      percent = parseFloat(percent) / 100;
    } else {
      if (typeof percent === 'number' && !isNaN(percent)) {
        percent = (percent * this.groupCount)
          / getMax(Math.abs(point.x - nextPoint.x), Math.abs(point.y - nextPoint.y));
        percent = percent > 1 ? 0.6 : percent;
      } else {
        percent = 0.6;
      }
    }
    const defaultPercent = 1 / (this.groupCount + 2);
    percent = convertToNum(percent, defaultPercent);
    if (percent <= 0) {
      percent = defaultPercent;
    }
    if (percent > 1) {
      percent = 1;
    }
    return percent;
  }

  public getOffsetFromRect(
    point: PrimitivePoint,
    verticalAxis,
    index,
    widthPercent,
  ) {
    const p1 = point;
    const offsetPoint = pointMultiplyMatrix(
      { x: -0.5 + (1 - widthPercent) / 2 + (index + 0.5) * (widthPercent / this.groupCount), y: 0 },
      this.matrix,
    );
    const offset = { x: p1.x - offsetPoint.x, y: p1.y - offsetPoint.y };

    /* -------- 处理 barGap -------- */
    // 获取设置的 barGap
    const series = this.optionManager.getFromOption('series');
    const barGap = series?.[this?.seriesIndex]?.barGap;
    let barGapWidth = 0;

    // 处理 gapWidth
    if (isPercent(barGap)) {
      let defaultBarGap = parseFloat(barGap) / 100;
      defaultBarGap = defaultBarGap > 1 ? 1 : defaultBarGap < -1 ? -1 : defaultBarGap;
      barGapWidth = this.barWidth * defaultBarGap;
    } else if (typeof barGap === 'number' && !isNaN(barGap)) {
      barGapWidth = barGap;
    } else {
      barGapWidth = this.barWidth * convertToNum(barGap, 0.3); // 默认取 30%
    }

    // 设置偏移
    if (verticalAxis.isValueAxis()) {
      const flag = offset.x > 0 ? 1 : offset.x < 0 ? -1 : 0;
      offset.x = offset.x
        + flag * barGapWidth * Math.abs((index + 1) - (this.groupCount + 1) / 2);
    } else {
      const flag = offset.y > 0 ? 1 : offset.y < 0 ? -1 : 0;
      offset.y = offset.y
        + flag * barGapWidth * Math.abs((index + 1) - (this.groupCount + 1) / 2);
    }
    return offset;
  }

  public calculatePointInfo() {
    const beginTime = new Date().getTime();
    // 更新索引范围内的坐标
    let pointInfoList: any = [];
    let points: any = [];
    let point;
    let footPoint;
    // let xAxis = this.optionManager.getXAxis();
    let axis;
    const coordinate = this.getCoordinateInner();
    const verticalAxis = coordinate.getVerticalAxisByIndex(this.yAxisIndex);
    const horizontalAxis = coordinate.getHorizontalAxisByIndex(this.xAxisIndex);
    if (!verticalAxis || !horizontalAxis) {
      return;
    }
    const categoryAxis = verticalAxis.isValueAxis() ? horizontalAxis : verticalAxis;
    // 同步数值轴域，供阈值解析与 inside 色带定位使用
    const valueAxis = verticalAxis.isValueAxis() ? verticalAxis : horizontalAxis;
    const scaleInfo = valueAxis.getScaleInfo();
    this.setValueDomain(scaleInfo?.minSupport, scaleInfo?.maxSupport);
    const paddings = { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0 };
    // 坐标轴分区的刻度位置
    const p1 = pointMultiplyMatrix({ x: 0, y: 0 }, this.matrix);
    const p2 = pointMultiplyMatrix({ x: 1, y: 0 }, this.matrix);

    const widthPercent = this.getWidthPercent(p1, p2);

    this.barWidth = getMax(Math.abs(p1.x - p2.x), Math.abs(p1.y - p2.y)) / this.groupCount * widthPercent;
    if (typeof this.barMaxWidth === 'number' && !isNaN(this.barMaxWidth)) {
      this.barWidth = Math.min(this.barWidth, this.barMaxWidth);
    }

    let index;
    // 如果坐标轴配置了inverse，由于坐标换算，数据系列的相对顺序也会反转，这里把数据系列的顺序调整一下
    const axisInverse = getByPath(verticalAxis.getAxisParam(), ['inverse'], false);
    if (verticalAxis.isValueAxis() || axisInverse) {
      index = this.groupCount - 1 - this.index;
    } else {
      index = this.index;
    }
    const offset = this.getOffsetFromRect(p1, verticalAxis, index, widthPercent);

    /**
     * 类目轴轴线与柱子起点重合：横向条形图里纵轴轴线贴着柱子左边缘，柱状图里横轴轴线贴着柱子下边缘。
     * 轴线/刻度线使用半透明颜色绘制，柱子若与轴线像素重叠会透出柱子底色，
     * 因此按轴线的实际绘制范围（含 AXIS_DRAW_PIXEL_OFFSET 像素对齐偏移和柱子描边外扩）给柱子留出空间。
     */
    const isHorizontalBar = verticalAxis.isValueAxis() === false;
    const axisStart = categoryAxis.getStart();
    const coordinateRect = coordinate.getCoordinateRect();
    let axisLineTrim: AxisLineRange = null;
    if (categoryAxis.isShowAxisLine() && checkPoint(axisStart) && validateRect(coordinateRect)) {
      // 只处理位于柱子起点一侧的轴线（平移对齐后轴线像素落在绘图区内，才会与柱子重叠）：
      // 横向条形图要求轴线在绘图区左半边，柱状图要求轴线在绘图区下半边
      const axisLinePos = isHorizontalBar ? axisStart.x : axisStart.y;
      const onBarStartSide = isHorizontalBar
        ? axisLinePos < coordinateRect.x + coordinateRect.width / 2
        : axisLinePos > coordinateRect.y + coordinateRect.height / 2;
      if (onBarStartSide) {
        axisLineTrim = getAxisLineRange(categoryAxis, axisLinePos);
      }
    }

    /* -------- 处理 barGap -------- */

    if (categoryAxis === horizontalAxis) {
      // eslint-disable-next-line no-multi-assign
      paddings.paddingLeft = paddings.paddingRight = this.barWidth / 2;
      axis = horizontalAxis.axisParam;
    } else {
      axis = verticalAxis.axisParam;
      // eslint-disable-next-line no-multi-assign
      paddings.paddingTop = paddings.paddingBottom = this.barWidth / 2;
    }

    const buildPointInfo = ({ index, value: paramValue, trueValue, matrix, xAxis, startIndex }) => {
      let point = null;
      let barBottomPoint = null;
      let value = paramValue;
      if (typeof value === 'string') {
        value = trim(value);
        if (value.length == 0 || isNaN(value)) {
          value = null;
        }
      }
      let rect;
      let hideLeftBorder = false;
      let hideBottomBorder = false;
      if (isNum(value)) {
        const basicPoint = pointMultiplyMatrix({ x: index, y: 0 }, matrix);
        point = pointMultiplyMatrix({ x: index, y: value }, matrix);
        barBottomPoint = pointMultiplyMatrix({ x: index, y: value - trueValue }, matrix);
        if (verticalAxis.isValueAxis()) {
          point.x = basicPoint.x;
          barBottomPoint.x = basicPoint.x;
        } else {
          point.y = basicPoint.y;
          barBottomPoint.y = basicPoint.y;
        }
        rect = calculateRect([point, barBottomPoint]);
        rect.x = rect.x + offset.x;
        rect.y = rect.y + offset.y;
        // 柱子与轴线像素区域重叠时，把贴轴一侧的边缘让到轴线边缘，并跳过该侧的描边，
        // 避免描边向外扩出导致柱子与轴线之间出现空隙。描边向外扩半个线宽，所以按 borderWidth / 2 判断
        const borderExtend = this.borderWidth / 2;
        if (rect && axisLineTrim && isHorizontalBar && rect.width > 0
          && isBarOverAxisLine(rect.x, rect.x + rect.width, axisLineTrim, borderExtend)) {
          const newLeft = axisLineTrim.max;
          const oldRight = rect.x + rect.width;
          rect.x = newLeft;
          // 柱子整体落在轴线绘制范围内（数值极小）时右边缘会跑到起点左侧，保留一个非零宽度，
          // 绘制时由 getMinSize 兜底成最小尺寸
          rect.width = oldRight > newLeft ? oldRight - newLeft : 0.001;
          hideLeftBorder = true;
        }
        if (rect && axisLineTrim && !isHorizontalBar && rect.height > 0
          && isBarOverAxisLine(rect.y, rect.y + rect.height, axisLineTrim, borderExtend)) {
          const newBottom = axisLineTrim.min;
          const oldTop = rect.y;
          // 同上：柱子整体落在轴线绘制范围内时上边缘会落到轴线上边缘之下，保留一个非零高度
          rect.height = newBottom > oldTop ? newBottom - oldTop : 0.001;
          hideBottomBorder = true;
        }
        rect = rectAddPaddings(rect, paddings);
      }
      // 如果value无效，point就是null
      points.push(point);
      const pointInfo = new PointInfo(point);
      pointInfo.setYValue(trueValue);
      pointInfo.setIndex(index + startIndex);
      pointInfo.setValue(value);
      pointInfo.setAdditionalDataByKey('barRect', rect);
      pointInfo.setAdditionalDataByKey('hideLeftBorder', hideLeftBorder);
      pointInfo.setAdditionalDataByKey('hideBottomBorder', hideBottomBorder);
      pointInfo.setAdditionalDataByKey('offset', offset);
      pointInfo.setAdditionalDataByKey('paddings', paddings);
      // 图例 / tooltip 色块 / 数值标签都读这个字段，必须和柱子走同一套解析
      pointInfo.setAdditionalDataByKey('color', this.resolveColor(pointInfo, index, this.getColor(index)));
      if (xAxis) {
        if (xAxis.data) {
          pointInfo.setXValue(xAxis.data[index + startIndex]);
        }
        if (xAxis.description) {
          pointInfo.setAdditionalDataByKey('description', xAxis.description[index + startIndex]);
        }

        if (xAxis.maxData) {
          let maxData = xAxis.maxData[index + startIndex];
          pointInfo.setAdditionalDataByKey('maxData', maxData);
          if (isNum(maxData)) {
            maxData = convertToNum(maxData);
            if (maxData > 0) {
              const maxDataPoint = pointMultiplyMatrix({ x: index, y: maxData }, matrix);
              pointInfo.setAdditionalDataByKey('maxDataPoint', maxDataPoint);
            }
          }
        }
      }
      return pointInfo;
    };
    const valueArray = get(this.areas, 'values', null);
    if (valueArray) {
      const len = this.endIndex - this.startIndex + 1;
      for (let i = 0; i < len && i < valueArray.length && i + this.startIndex < valueArray.length; i++) {
        const trueValue = this.valueArray[i + this.startIndex]; // 传进来的 series.data
        const value = valueArray[i + this.startIndex];
        point = null;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        footPoint = null;
        const pointInfo = buildPointInfo({
          index: i,
          value,
          trueValue,
          matrix: this.matrix,
          xAxis: axis,
          startIndex: this.startIndex,
        });
        pointInfoList.push(pointInfo);
      }
      this.footPoint = null;
      if (len == 1 && valueArray.length > this.startIndex) {
        // 拖动控件左值等于右值的情况(两个滑块贴在一起),计算该点到x轴的垂线。
        pointInfoList = [];
        points = [];
        let value = valueArray[0 + this.startIndex];
        const trueValue = this.valueArray[0 + this.startIndex];
        point = null;
        if (typeof value === 'string') {
          value = trim(value);
          if (value.length == 0 || isNaN(value)) {
            value = null;
          }
        }

        if (value != null) {
          point = pointRound(pointMultiplyMatrix({ x: 0, y: value }, this.matrix));
          // 垂足所在的点
          this.footPoint = pointRound(pointMultiplyMatrix({ x: 1 / 2, y: 0 }, this.matrix));
        }
        points.push(point);
        const pointInfo = buildPointInfo({
          index: 0,
          value,
          trueValue,
          matrix: this.matrix,
          xAxis: axis,
          startIndex: this.startIndex,
        });
        pointInfoList.push(pointInfo);
      } else {
        // 垂足所在的点
        this.footPoint = pointRound(pointMultiplyMatrix({ x: 0, y: 0 }, this.matrix));
      }
    }
    this.pointInfoList = pointInfoList;
    this.needCalculate = false;
    this.labelLocalElement?.dirtyItself();
    this.calculateTime = new Date().getTime() - beginTime;
  }
  /**
   * 获取坐标轴范围
   * @returns
   */
  public getCoordinateRect() {
    return this.getCoordinateInner()?.getCoordinateRect();
  }

  private labelLocalElement: IRenderItem;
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
    const coordinateRect = this.getCoordinateRect();
    const createTextRenders = (pointInfoList: Array<PointInfo>, pInterval) => {
      const array = [];
      // eslint-disable-next-line @typescript-eslint/keyword-spacing
      for (let i = 0; i < pointInfoList.length; i = i + pInterval) {
        const pointInfo: PointInfo = pointInfoList[i];
        const value = pointInfo.getYValue();
        let text = value;
        if (isFun(formatter)) {
          text = formatter(value, {
            value: pointInfo.getValue(),
            yValue: pointInfo.getYValue(),
            index: i,
          });
        }
        let barRect = pointInfo.getAdditionalDataByKey('barRect');
        const point = pointInfo.getPoint();
        if (showLabel
          && (isString(text) || isNum(text))
          && validateRect(barRect)
          && isInRect(coordinateRect, point.x, point.y)) {
          barRect = {
            x: barRect.x,
            y: barRect.y,
            width: this.getMinSize(barRect.width),
            height: this.getMinSize(barRect.height),
          };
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
          // 存储hover背景色配置，用于hover时动态切换
          textRender.setAdditionalData({
            normalBackgroundColor: backgroundColor || null,
            hoverBackgroundColor: hoverBackgroundColor || null,
            isHovered: false,
          });
          textRender.calculateSize();
          const textSize = textRender.getSize();
          let verticalAlign = VerticalAlign.MIDDLE;
          let horizontalAlign = HorizontalAlign.CENTER;
          if (VERTICAL_ALIGN_LIST.includes(position)) {
            verticalAlign = position;
          }
          if (HORIZONTAL_ALIGN_LIST.includes(position)) {
            horizontalAlign = position;
          }
          const rect = getRectFromAlign(barRect, textSize, horizontalAlign, verticalAlign);
          if (validateRect(rect)) {
            const pos = calculatePosition(rect, textSize, { horizontal: 'left', vertical: 'top' });
            textRender.setPosition(pos.x, pos.y, 'left', 'top', offset);
            array.push(textRender);
          }
        }
      }
      return array;
    };
    /**
     * 是否发生重叠
     * @param textRenders
     * @returns
     */
    const isCollision = (textRenders: Array<RotateTextRender>): boolean => {
      let rect;
      const collision = quicklyFindInArray(textRenders, (textRender: RotateTextRender) => {
        const tRect = textRender.getRect();
        if (validateRect(tRect) && validateRect(rect)) {
          if (isIntersect(tRect, rect)) {
            return true;
          }
        }
        rect = mergeRect(rect, tRect);
      });
      return !!collision;
    };
    const getIntervalTextRender = (pointInfoList: Array<PointInfo>) => {
      let start = 1;
      let end = pointInfoList.length;
      let mid;
      let textRendersResult: Array<RotateTextRender> = createTextRenders(pointInfoList, pointInfoList.length);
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

    const createTextWrapperForDashBoard = (pointInfoList: Array<PointInfo>) => {
      const result = [];
      quicklyForEach(pointInfoList, (pointInfo: PointInfo, i) => {
        const point = pointInfo.getPoint();
        if (!isInRect(coordinateRect, point.x, point.y)) {
          return;
        }
        const value = pointInfo.getYValue();
        let text = value;
        if (isFun(formatter)) {
          text = formatter(value, {
            value: pointInfo.getValue(),
            yValue: pointInfo.getYValue(),
            index: i,
          });
        }
        const textRender = new RotateTextRender(text, font, this.getColor());
        textRender.setTextBorder({
          textBorderColor,
          textBorderWidth,
          textBorderType,
        });
        textRender.calculateSize();
        const wrapper = new WrapperRotateRenderForBasicRender(textRender);
        const barRect = pointInfo.getAdditionalDataByKey('barRect');
        if (validateRect(barRect)) {
          const pos = calculatePosition(barRect, { width: 0, height: 0 }, { horizontal: 'middle', vertical: 'top' });
          if (checkPoint(pos)) {
            wrapper.setProps(['barConnect'], pos);
            // 数值标签也走 resolveColor，避免标签色与柱色不一致
            wrapper.setProps(['color'], this.resolveColor(pointInfo, 0, this.getColor()));
          }
        }
        result.push(wrapper);
      });
      return result;
    };

    if (position === 'dashboard') {
      return createTextWrapperForDashBoard(this.pointInfoList);
    }

    const localElement = new BasicRenderItem();
    let tRenders = [];
    if (interval1 >= 0) {
      tRenders = createTextRenders(this.pointInfoList, interval1 + 1);
    } else {
      tRenders = getIntervalTextRender(this.pointInfoList);
    }
    localElement.getRect = () => {
      let rect;
      quicklyForEach(tRenders, (textRender) => {
        const r = textRender.getRect();
        rect = mergeRect(r, rect);
      });
      return rect;
    };
    localElement.draw = (ctx) => {
      if (this.isVisible()) {
        tRenders.forEach((item) => {
          item.draw(ctx);
        });
      }
    };
    // 添加isInHover方法，用于检测鼠标是否在label上
    (localElement as any).isInHover = ({ x, y }: { x: number; y: number }) => {
      if (!this.isVisible()) {
        return false;
      }
      let hoveredRender: RotateTextRender | null = null;
      // 检查鼠标是否在某个label上
      for (const textRender of tRenders) {
        const rect = textRender.getRect();
        if (validateRect(rect) && isInRect(rect, x, y)) {
          hoveredRender = textRender;
          break;
        }
      }
      // 更新所有textRender的hover状态
      let hasChange = false;
      tRenders.forEach((textRender: RotateTextRender) => {
        const data = textRender.getAdditionalData();
        if (data?.hoverBackgroundColor) {
          const isCurrentlyHovered = textRender === hoveredRender;
          if (data.isHovered !== isCurrentlyHovered) {
            hasChange = true;
            data.isHovered = isCurrentlyHovered;
            // 根据hover状态设置背景色
            if (isCurrentlyHovered) {
              textRender.setBackgroundColor(data.hoverBackgroundColor);
            } else {
              textRender.setBackgroundColor(data.normalBackgroundColor);
            }
          }
        }
      });
      // 如果有hover状态变化，触发重绘
      if (hasChange) {
        this.labelLocalElement?.dirtyItself();
      }
      return !!hoveredRender;
    };
    this.labelLocalElement = localElement;
    return localElement;
  }

  /**
   * 展示动画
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
      this.animationCore = new AnimationCore(allTime, (timeFloat) => {
        let percent = timeFloat / allTime;
        if (percent > allTime) {
          percent = 1;
        }
        this.drawPercent = percent;
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
      });
    }
    return this.animationCore;
  }
  /**
 * 高亮
 * @param isHighLight
 */
  public highlight(isHighLight) {
    this.setVisible(!isHighLight);
  }
  public downplay() {
    this.setVisible(true);
  }
  /**
 * 销毁方法
 */
  public destroy() {
    if (this.animationCore) {
      this.animationCore.clear();
      this.animationCore = null;
    }
  }
}

defaultsManager.register(ChartBar);
