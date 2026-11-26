import {
  MultiLabelOption,
  TextStyle,
  SerieOption,
} from '../common';

/** 单层波浪配置。 */
interface LiquidFillSerieItemStyle {
  /**
   * 当前波浪颜色。
   * 默认自动使用色彩轮盘的第一个配色。
   * */
  color?: string;
  /**
   * 当前波浪透明度。
   * @defaultValue `1`
   * */
  opacity?: number;
}

/** 水波图边框配置 */
interface LiquidFillSerieOutlineItemStyle extends LiquidFillSerieItemStyle {
  /**
   * 边框的宽度。单位为 px
   * @defaultValue `4`
   * */
  borderWidth?: number;

  /**
   * 边框的阴影范围。
   * 一旦设置了内外都有阴影。
   * @defaultValue `1`
   * */
  shadowBlur?: number;

  /**
   * 边框的阴影颜色。
   * 默认无阴影。
   * */
  shadowColor?: string;

  /**
   * 边框颜色。
   * 默认自动使用色彩轮盘的第一个配色。
   * */
  borderColor?: string;
}

/** 水波图标签 */
interface LiquidFillSerieLabel {
  /**
   * 是否显示标签。
   * @defaultValue `true`
   * */
  show?: boolean;
  /**
   * 标签位置。
   * 暂只支持 center。
   * */
  position?: 'center';
  /** 标签样式 */
  textStyle?: TextStyle;
  /** 文本格式化函数 */
  formatters?: {
    normal?: (param: any) => MultiLabelOption[],
  }
}

/** 水波图数据配置 */
type LiquidFillSerieData = {
  /** 数据值 */
  value: number;
  /**
   * 当前数据映射的波浪的流向。
   *
   * 可选：
   * - left: 从左到右
   * - right: 从右到左
   */
  direction?: 'left' | 'right';
  /** 水波图标签 */
  label?: {
    normal?: LiquidFillSerieLabel;
    emphasis?: LiquidFillSerieLabel;
  }
  /** 波浪配置 */
  itemStyle?: {
    normal?: LiquidFillSerieItemStyle;
  };
};

/** 圆的边框样式 */
export interface LiquidOutlineData {
  /** 是否显示 */
  show?: boolean;

  /** 边框线与图表的距离 数字 */
  borderDistance?: number;

  /** 边框配置 */
  itemStyle?: LiquidFillSerieOutlineItemStyle;
}

/** 水波图配置 */
export interface LiquidFillSeries {
  /**
   * 水波图半径。
   * 支持绝对值和百分比值，传入具体数字则为对应长度值，单位 px；传入百分比字符串则表示为容器宽高较小值对应比例的长度值。
   * @defaultValue `'30%'`
   * */
  radius?: number | string;
  /**
   * 图表圆心位置。
   * 这是一个数组结构，第一个元素表示圆心 x 方向坐标，第二个则为 y 轴坐标。
   * 数组支持绝对值和百分比值，传入具体数字则为对应值，单位 px；传入百分比字符串则表示为对应方向尺寸对应比例值。
   */
  center?: Array<number | string>;

  /** 圆的边框样式 */
  outline?: LiquidOutlineData;

  /** 水波图数据配置 */
  data: LiquidFillSerieData[];
}

/** 水波图配置 */
export type LiquidFillSeriesOption = LiquidFillSeries & SerieOption<'liquidFill'>;
