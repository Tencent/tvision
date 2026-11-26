import { LineStyle, SerieOption, TextStyle } from '../common';

export interface FunnelLabelStyle extends TextStyle {
  /**
   * 漏斗图标签颜色。
   * 设置为 `auto` 时，标签会自动根据所在图形背景色的深浅度设置明暗色
   * @defaultValue `'auto'`
   */
  color?: string;
  /**
   * 文字描边宽度。
   * 当未设置该配置和 `textBorderColor` 时，会默认设置 `1px` 的描边宽度。用于展示默认的描边效果。
   */
  textBorderWidth?: number;
  /**
   * 文字描边颜色。
   * 默认为空，此时会根据标签所在的漏斗块背景色来作为描边色。
   */
  textBorderColor?: string;
}

export interface FunnelLabelLine {
  /**
   * 是否展示标签连线。
   * @defaultValue `false`
   */
  show?: boolean;
  /**
   * 标签连线样式配置。
   */
  lineStyle?: LineStyle;
}

/**
 * 转化率标签配置。
 */
interface FunnelConversionLabelStyle extends TextStyle {
  /**
   * 转化率文本格式化函数。
   * @example
   * ```js
   * {
   *  formatter: (value) => `ConversionRate: ${value}%`
   * }
   * ```
   * 假如 value=85，此时转化率文本会展示 ConversionRate: 85%。
   * */
  formatter?: (value: number) => string;
  /**
   * 保留小数的位数
   * @defaultValue `2`
   */
  fixed?: number;
}

/**
 * 转化率功能配置。
 */
export interface FunnelConversion {
  /**
   * 是否显示转化率标签
   * @defaultValue `false`
   * */
  show?: boolean;
  /** 转化率标签文本配置 */
  label?: FunnelConversionLabelStyle
  /** 转化率标签连线配置 */
  labelLine?: FunnelLabelLine;
}

export interface FunnelSeries {
  /**
   * 指定的数据最小值
   */
  min?: number;
  /**
   * 指定的数据最大值
   */
  max?: number;
  /**
   * 数据最小值 min 映射的宽度
   */
  minSize?: string;
  /**
   * 数据最大值 max 映射的宽度
   * @defaultValue `'80%'`
   */
  maxSize?: string;
  /**
   * 数据图形间距
   */
  gap?: number;
  /**
   * 漏斗图组件离容器上侧的距离
   * @defaultValue `50`
   */
  top?: number;
  /**
   * 漏斗图组件离容器下侧的距离
   * @defaultValue `65`
   */
  bottom?: number;
  /**
   * 漏斗图组件离容器左侧的距离
   * @defaultValue `0`
   */
  left?: number;
  /**
   * 漏斗图组件离容器右侧的距离
   * @defaultValue `0`
   */
  right?: number;
  /**
   * 漏斗图图形上的文本标签，可用于说明图形的一些数据信息，比如值，名称等
   */
  label?: FunnelLabelStyle;
  /**
   * 高亮样式，如标签等
   */
  emphasis?: {
    label?: TextStyle;
    /**
     * 动画时长。单位毫秒。
     * @defaultValue `200`
     */
    animationDuration?: number;
  };
  /** 转化率配置 */
  conversion?: FunnelConversion;
}

export type FunnelSeriesOption = FunnelSeries & SerieOption<'funnel'>;
