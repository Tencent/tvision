import { SerieLabel, SerieOption } from '../common';
import { ThresholdDecalStyle } from '../../utils/thresholdUtil';

/**
 * 柱状图柱子图形配置。
 */
interface BarSeriesItemStyle {
  /**
   * 柱子边框颜色。
   */
  barBorderColor?: string;
  /**
   * 柱子边框宽度（px）。
   * 以柱子边缘为中线向内外各扩半个线宽；`0` 表示不描边。
   *
   * @defaultValue `1`
   */
  barBorderWidth?: number;
  /**
   * 柱子颜色。
   *
   * 支持配置一个颜色字符串，或者一个颜色字符串数组。优先级大于 `option.color`。
   *
   * 配置一个字符串时，当前数据系列的柱子颜色都使用这个颜色；配置颜色数组时，会按顺序依次在数组中循环获取颜色。
   */
  color?: string | string[];
}

/**
  * 柱子背景配置
  */
interface BarSeriesBackgroundStyle {
  /**
   * 是否以间隔形式展示
   */
  interval?: boolean;
  /**
   * 背景颜色
   */
  color?: string;
}

/**
 * 阈值分档。
 * `value` 是分档的下界（含），`color` 是该档位的颜色。
 */
interface BarSeriesThresholdStep {
  /**
   * 分档数值，**下界（含）**。
   * 数值大于等于该值、且小于下一档时，命中本档位的颜色。
   *
   * 省略本项（或写 `null`）即为 **base 档（基础色）**，覆盖所有低于最小阈值的数据值。
   * base 档只允许一个，重复配置的会被忽略。
   *
   * 未配置 base 档时，**最小的那一档自动兼作基础色**。
   */
  value?: number | null;
  /**
   * 命中该档位时使用的颜色。
   */
  color: string;
}

/**
 * 阈值配置。
 *
 * 阈值既是一组「带颜色的分档数值」，也携带自己的渲染策略（`gradientMode`）。
 * 配置了 `thresholds` 即启用阈值着色；不配置则使用系列色 —— 因此不存在「配了但不生效」的组合。
 */
interface BarSeriesThresholds {
  /**
   * 阈值取值模式。
   * - `absolute`：`steps.value` 是绝对数值（默认）
   * - `percentage`：`steps.value` 是相对数值轴域的百分比（0-100）
   *
   * ⚠️ `percentage` 的分母是**数值轴的实际轴域**，不是这里显式配置的 `min` / `max`。
   * 轴自动缩放时阈值会随数据漂移，需要固定阈值请显式配置
   * `yAxis.min` / `yAxis.max`（横向柱状图则是 `xAxis.min` / `max`）。
   *
   * @defaultValue `'absolute'`
   */
  mode?: 'absolute' | 'percentage';
  /**
   * 阈值分档列表。无需按 value 排序，内部会自动升序归一化。
   */
  steps: BarSeriesThresholdStep[];
  /**
   * 阈值渐变模式。
   * - `none`：整根柱子使用命中的档位纯色（默认）
   * - `inside`：整张图共用一条色带，色带按数值轴域定位，柱子只作为「窗口」截取色带（Grafana `gradientMode = inside`）
   * - `bar`：色带压缩到每根柱子自身的 `[0, value]` 区间，每根柱子都完整展示一遍渐变
   *
   * @defaultValue `'none'`
   */
  gradientMode?: 'none' | 'inside' | 'bar';
  /**
   * 无障碍纹理。所有柱子共用**同一种**图案，使颜色不再是唯一的区分手段。
   * `false` / 不传关闭；`true` 等价于默认样式 `'diagonal'`；
   * 也可传预置样式名 `'diagonal' | 'backDiagonal' | 'cross' | 'dot'`。
   *
   * @defaultValue `false`
   */
  decal?: boolean | ThresholdDecalStyle;
}

/** 柱状图数据标签配置 */
interface BarSerieLabel extends SerieLabel {
  /**
   * 数据标签基于数据图形的定位。
   *
   * 可选：
   * - top: 数据图形外部上方
   * - middle: 数据图形中心
   * - bottom: 数据图形外部下方
   * - left: 数据图形外部左边
   * - right: 数据图形外部右边
   * - insideTop: 数据图形内部上边缘
   * - insideBottom: 数据图形内部下边缘
   * - insideLeft: 数据图形内部左边缘
   * - insideRight: 数据图形内部右边缘
   */
  position?: 'top' | 'middle' | 'bottom' | 'left' | 'right' | 'insideTop' | 'insideBottom' | 'insideLeft' | 'insideRight';
}

/**
 * Retro LCD 柱状图插件配置
 */
interface RetroLCDPluginConfig {
  /**
   * 条纹高度（像素）
   * @default 8
   */
  stripeHeight?: number;
  /**
   * 条纹间距（像素）
   * @default 2
   */
  stripeGap?: number;
  /**
   * 是否显示未填充的背景条纹
   * @default true
   */
  showBackground?: boolean;
  /**
   * 背景条纹颜色
   * @default 'rgba(128, 128, 128, 0.2)'
   */
  backgroundColor?: string;
  /**
   * 圆角半径
   * @default 2
   */
  borderRadius?: number;
  /**
   * 发光效果强度，0 表示关闭
   * @default 0
   */
  glowIntensity?: number;
  /**
   * 渐变模式
   * - 'none': 无渐变
   * - 'vertical': 垂直渐变（从下到上）
   * - 'horizontal': 水平渐变
   * @default 'none'
   */
  gradientMode?: 'none' | 'vertical' | 'horizontal';
}

/**
 * 柱状图插件配置
 */
interface BarSeriesPlugin {
  /**
   * 插件名称
   * - 'min_max': 最大最小值柱状图
   * - 'dash_bar': 虚线柱状图
   * - 'retro_lcd': Retro LCD 风格柱状图（类似 Grafana）
   */
  name: 'min_max' | 'dash_bar' | 'retro_lcd';
  /**
   * 自定义 tooltip 函数
   */
  getTooltip?: (param: any) => string;
  /**
   * 插件配置（目前仅 retro_lcd 支持）
   */
  config?: RetroLCDPluginConfig;
}

interface BarSeries {
  /** 柱状图数据标签配置 */
  label?: BarSerieLabel;
  /**
   * 柱子宽度。
   * 支持百分比和绝对值。
   * @defaultValue `'40%'`
   */
  barWidth?: number | string;
  /**
   * 柱子间距。
   * @defaultValue `2`
   */
  barGap?: number | string;
  /**
   * 柱子最大宽度
   *  @example
   *  ```js
   *  barWidth: '50%',
   *  barMaxWidth: 16,
   *  ```
   */
  barMaxWidth?: number;
  /**
   * 柱子最小高度
   * @example
   * ```js
   * 当数据较小的情况下，为了让用户更容易选中，可以设置一个最小像素
   * barMinHeight: 5,
   * ```
   */
  barMinHeight?: number;
  /**
   * 柱状图柱子图形配置。
   */
  itemStyle?: BarSeriesItemStyle;
  /**
   * 柱子高亮状态的样式定义
   */
  emphasis?: {
    itemStyle: Omit<BarSeriesItemStyle, 'barBorderWidth'>;
  };
  /**
   * 是否展示柱子背景
   * @defaultValue `false`
   */
  showBackground?: boolean;
  /**
   * 柱子背景配置
   */
  backgroundStyle?: BarSeriesBackgroundStyle;
  /**
   * 数据堆叠。
   * 同个类目轴上系列配置相同的 stack 值可以堆叠放置。
   *
   * @example
   * ```js
   * series: [
   *  {
   *    name: 'A',
   *    type: 'bar',
   *    data: [2.4, 2.6, 2.4, 2.8, 3.1, 3.5],
   *    stack: 'a',
   *  },
   *  {
   *    name: 'B',
   *    type: 'bar',
   *    data: [1.6, 1.8, 2.0, 2.5, 2.3, 2.4],
   *    stack: 'b',
   *  },
   *  {
   *    name: 'C',
   *    type: 'bar',
   *    data: [1.6, 1.8, 2.0, 2.5, 2.3, 2.4],
   *    stack: 'a',
   *  }
   * ]
   * ```
   * 此时会将 A 和 C 两组柱子堆叠在一起，B 不会。
   */
  stack?: string;
  /**
   * 自定义数据图形颜色。
   *
   * 支持配置一个颜色字符串，或者一个颜色字符串数组。优先级大于 `series.itemStyle.color`。
   *
   * 配置一个字符串时，当前数据系列的柱子颜色都使用这个颜色；配置颜色数组时，会按顺序依次在数组中循环获取颜色。
   */
  color?: string | string[];
  /**
   * 阈值配置（Grafana 风格）。
   *
   * 阈值本身只是一组带颜色的分档数值，柱子的着色 = **阈值解析**（命中哪一档）× **渐变模式**（`thresholds.gradientMode`）。
   * 配置了本项即启用阈值着色；不配置则使用 `series.color` 系列色。
   *
   * `steps[].value` 是**下界（含）**：数值 `>= value` 时命中该档。
   * 不写 `value` 的那一档是 base 档（基础色），覆盖所有低于最小阈值的数值。
   *
   * @example
   * ```js
   * // Grafana 截图里那种「同一条色带被柱长截取」的效果
   * thresholds: {
   *   mode: 'absolute',
   *   gradientMode: 'inside',
   *   steps: [
   *     { color: '#2BA471' },            // base 档：< 50 都是绿色
   *     { value: 50, color: '#E37318' }, // >= 50 橙色
   *     { value: 80, color: '#D54941' }, // >= 80 红色
   *   ],
   * }
   * ```
   */
  thresholds?: BarSeriesThresholds;
  /**
   * 柱状图插件配置。
   *
   * 可以使用字符串简写或完整配置对象。
   *
   * @example
   * ```js
   * // 使用字符串简写
   * plugin: 'retro_lcd'
   *
   * // 使用完整配置
   * plugin: {
   *   name: 'retro_lcd',
   *   config: {
   *     stripeHeight: 6,
   *     stripeGap: 2,
   *     borderRadius: 1
   *   }
   * }
   * ```
   */
  plugin?: string | BarSeriesPlugin;
}

/**
 * 柱状图数据序列配置
 */
export type BarSeriesOption = BarSeries & SerieOption<'bar'>;

/**
 * 导出 Retro LCD 插件配置类型、阈值配置类型
 */
export type { RetroLCDPluginConfig, BarSeriesPlugin, BarSeriesThresholds, BarSeriesThresholdStep };
