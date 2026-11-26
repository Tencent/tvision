import {
  LineStyle,
  MultiLabelOption,
  SerieLabel,
  SerieOption,
} from '../common';

/**
 * 扇区配置
 */
interface PieSerieItemStyle {
  /**
   * 扇区边框宽度。
   * 单位 px。
   */
  borderWidth?: number;
  /**
   * 扇区边框颜色。
   */
  borderColor?: string;
  /**
   * 扇区圆角。
   * 格式: [内环圆角, 外环圆角]。
   * 饼图无效，内环设置为0有问题。
   */
  borderRadius?: number[];
}

interface PieSerieLabel extends SerieLabel {
  /**
   * 数据标签布局方式。
   *
   * 可选：
   * - `outer` 标签分布在扇形外围
   * - `inner` 标签集中在饼图中心展示，只展示当前悬停扇区对应的数据
   *
   * @defaultValue `'outer'`
   */
  layout?: 'outer' | 'inner';
  /** formatter 优先于 formatters.normal */
  formatters?: {
    normal?: (param: any) => MultiLabelOption[],
    hover?: (param: any) => MultiLabelOption[],
  }
}

interface PieSerieLabelLine {
  /**
   * 是否显示标签连线
   * @defaultValue `true`
   * */
  show?: boolean;
  /**
   * 标签连线样式
   * */
  lineStyle?: LineStyle;
}

export interface PieSeries {
  type: 'pie';
  /** 标签样式 */
  label?: PieSerieLabel;
  /**
   * 饼图半径。
   *
   * 由两个数组元素来定义饼图形状，第一个百分比表示内环相对于容器宽高较小者的比例，第二个百分比则为外环；如果只传入一个数组值，则表示扇形的半径值。
   *
   * 支持绝对值和百分比值，传入具体数字则为对应长度值，单位 px；传入百分比字符串则表示为容器宽高较小值对应比例的长度值。
   *
   * @defaultValue `['60%']`
   * */
  radius?: Array<number | string>;
  /**
   * 饼图圆心坐标。
   *
   * 数组第一项为圆心的横坐标，第二项为纵坐标。支持绝对值和百分比值：传入具体数字则为相对
   * 饼图容器左上角的偏移长度，单位 px；传入百分比字符串则表示为容器宽 / 高对应比例的长度值。
   *
   * 圆心同时决定了中心 label（`label.layout: 'inner'`）的展示位置，label 会跟着圆心走。
   *
   * @example
   * ```ts
   * // 圆心左移到容器宽度的 30% 处
   * center: ['30%', '50%']
   * ```
   *
   * @defaultValue `['50%', '50%']`
   * */
  center?: Array<number | string>;
  /** 扇区样式 */
  itemStyle?: PieSerieItemStyle;
  /** 标签连线样式 */
  labelLine?: {
    normal?: PieSerieLabelLine;
  };
  /**
   * 是否开启自动合并数据功能
   * @defaultValue `false`
   * */
  autoMerge?: boolean;
  /**
   * 自动合并的数据占比阈值。
   * 小于当前百分比的数据会被自动合并。这里的阈值需要在 (0, 50) 的区间内，不满足的阈值会被修正为默认值。
   * @defaultValue `1`
   * */
  autoMergePercent?: number;
  /**
   * 自动合并的数据扇形展示的别名。
   * 也就是说，合并得到的扇区，在图例、数据提示框等组件展示的标题都是以这个别名来展示。
   * @defaultValue `'其他'`
   * */
  mergeItemName?: string;
  /**
   * roseType 玫瑰图类型。
   *
   * 可选：
   * - `radius` 扇区圆心角展现数据的百分比，半径展现数据的大小。
   * - `area` 所有扇区圆心角相同，仅通过半径展现数据大小。
   */
  roseType?: 'area' | 'radius';
  /**
   * 扇区悬停时的放大值。单位为px。
   * @defaultValue `5`
   * */
  scaleSize?: number;
}


export type PieSeriesOption = PieSeries & SerieOption<'pie'>;


