import { TextStyle } from './common';

/**
 * 图例设置
 */
export interface LegendOption {
  /** 图例颜色（兼容旧配置） */
  color?: string;
  /**
   * 是否显示图例。
   * @defaultValue `true`
   */
  show?: boolean;
  /**
   * 图例的数据数组。
   * 默认为空。也可以作为字符串数组，数组每一项对应数据系列的 name 字段。
   *
   * 如果 data 没有设置，则自动展示所有数据系列。
   *
   * 如果传入了具体数据系列的 name，则只展示数组中各项对应的数据系列。
   *
   * @example
   * 假如 series 传入数据：
   * ```js
   * [
   *    { type: 'line', name: 'serie1', ... },
   *    { type: 'line', name: 'serie2', ... },
   * ];
   * ```
   * 图例配置：
   * ```
   * legend.data = ['serie1']
   * ```
   * 此时图例只会展示 serie1。
   */
  data?: string[];
  /**
   * 图例整体的内填充。
   * @defaultValue `[12, 0, 0, 0]`
   * @example
   * 支持传入单个数值，或者一个数字数组
   * ```js
   * // 设置四个方向的内填充为 4
   * padding: 4
   * // 设置上下方向的内填充为 4，左右方向的内填充为 8
   * padding: [4, 8]
   * // 设置上内填充为 4，下内填充为 8，左右方向内填充为 12
   * padding: [4, 12, 8]
   * // 根据“上-右-下-左”的顺序，分别设置四个方向的内填充
   * padding: [4, 8, 12, 8]
   * ```
   */
  padding?: number | number[];
  /**
   * 图例图标类型。
   * 可选：
   * - `rect` - 矩形
   * - `square` - 正方形（宽高均取 `iconWidth` 的值)
   * - `round` - 圆形（宽高均取 `iconWidth` 的值)
   */
  icon?: 'rect' | 'square' | 'round';
  /** 图例图标宽度 */
  iconWidth?: number;
  /** 图例图标高度 */
  iconHeight?: number;
  /**
   * 图例图标和标签的间距
   * @defaultValue `8`
   */
  iconTextGap?: number;
  /**
   * 图例每项之间的间距（纵向则为纵向的间距）
   * @defaultValue `16`
   */
  itemGap?: number;
  /** 图例关闭时的颜色 */
  inactiveColor?: string;
  /** 图例关闭时图例标签文字的颜色。没有配置则默认取 `inactiveColor` */
  inactiveTextColor?: string;
  textStyle?: LegendTextStyle;
  /**
   * 滚动条图例（`type: 'scrollBar'`）的滑块样式。
   * 未配置时按主题取默认值：深色主题白色半透明，浅色主题黑色半透明。
   */
  scrollbar?: LegendScrollbarOption;
}

export interface LegendScrollbarOption {
  /** 滑块普通状态颜色 */
  color?: string;
  /** 滑块悬停及拖拽状态颜色 */
  hoverColor?: string;
  /** 滑块宽度，默认 `8` */
  barWidth?: number;
  /** 滑块圆角，缺省为胶囊圆角（短边一半） */
  radius?: number;
}

export interface LegendTextStyle extends TextStyle {
  fontVariant?: string; // NOTE: legacy
  // padding: [number, number, number, number];
}

