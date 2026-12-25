import { SerieLabel, SerieOption, AreaStyle, LineStyle, LineSymbolType } from '../common';
import { MarkLineOption } from '../mark-line';

interface LineSerieLabel extends SerieLabel {
  /**
   * 数据标签基于数据图形的定位。
   *
   * 可选：
   * - top: 数据图形外部上方
   * - middle: 数据图形中心
   * - bottom: 数据图形外部下方
   */
  position?: 'top' | 'middle' | 'bottom';
}

interface LineAreaStyle extends AreaStyle {
  /**
   * 是否设置为渐变样式。
   * 设置后，会自动根据当前折线的颜色，在区域包围盒内绘制一个自上而下、
   * 由系列色（15% 不透明度）过渡到全透明的线性渐变背景，透明度再乘以 `opacity`。
   * @defaultValue `false`
   */
  gradient?: boolean;
}

interface LineSeries {
  /**
   * 是否开启平滑曲线
   * @defaultValue `false`
   * */
  smooth: boolean;
  /**
   * 是否开启大数据优化
   * @defaultValue `false`
   * */
  sampling: boolean;
  /**
   * 数据堆叠。
   * 同个类目轴上系列配置相同的 stack 值可以堆叠放置。
   *
   * @example
   * ```js
   * series: [
   *  {
   *    name: 'A',
   *    type: 'line',
   *    data: [2.4, 2.6, 2.4, 2.8, 3.1, 3.5],
   *    stack: 'a',
   *  },
   *  {
   *    name: 'B',
   *    type: 'line',
   *    data: [1.6, 1.8, 2.0, 2.5, 2.3, 2.4],
   *    stack: 'b',
   *  },
   *  {
   *    name: 'C',
   *    type: 'line',
   *    data: [1.6, 1.8, 2.0, 2.5, 2.3, 2.4],
   *    stack: 'a',
   *  }
   * ]
   * ```
   * 此时会将 A 和 C 两组折线堆叠在一起，B 不会。
   */
  stack?: string;
  /**
   * 区域填充样式。
   * 设置后显示成区域面积图。
   * */
  areaStyle?: LineAreaStyle;
  /**
   * 自定义某个曲线的颜色。
   * */
  color?: string;
  /**
   * 坐标轴的索引。
   * 当配置了多个 yAxis 时，通过这个配置可以指定折线基于哪一个 y 轴进行绘制。0: 左y轴，1: 右y轴。
   * */
  yAxisIndex?: number;
  /**
   * 配置线的粗细，颜色和透明度等样式
   * */
  lineStyle?: LineStyle;
  /** 展示样式, 数组中可以包含 line ,bar, scatter | scatter-triangle */
  showType?: string[];
  /** 开启阶梯折线图 */
  step?: string | boolean;
  /**
   * 是否连接空数据
   * 当connectNulls配置为true, 如果两个数据点之间存在null的节点的情况，两个数据点会直接连接，修复断点的情况
   * */
  connectNulls: false,
  /**
   * 是否自动填充空数据为0
   * 当fullNulls为true，如果非null点之间的null数据填充为0。
   * */
  fullNulls: false,
  /** 线上显示label */
  label?: LineSerieLabel;
  /** 标识线配置 */
  markLine?: MarkLineOption;
  /** 折现坐标点上的固定symbol */
  symbol?: LineSymbolType | boolean;
  /**
   * 高亮状态行为。配置后 hover 该系列 / 图例 hover 该系列时，
   * 其他同样开启 `focus: 'series'` 的折线会被按 `0.15 × baseOpacity` 淡化；
   * 命中的本系列保持原 `baseLineOpacity` 不变，移出复位。
   *
   * - `'none'`：不启用联动淡化（等同未配置）
   * - `'series'`：命中该系列时淡化其他开启同策略的折线
   *
   * **当前子集说明**：ECharts 支持 `'self' / 'series'` 以及 `blurScope`、`blur.lineStyle` 等，
   * TCharts 当前仅实现 `'series'`；`'self'` 的"命中本系列加亮"语义可通过 `lineSelectedAnimation` 实现。
   */
  emphasis?: {
    /** 高亮联动范围 */
    focus?: LineEmphasisFocus;
  };
}

/** 折线 emphasis.focus 支持取值（TCharts 当前子集）。 */
export type LineEmphasisFocus = 'none' | 'series';

export type LineSeriesOption = LineSeries & SerieOption<'line'>;

