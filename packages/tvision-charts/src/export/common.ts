
/**
 *  serie配置
 */
export interface SerieLike {
  type: string;
  [key: string]: any;
}

/**
 * 多行文本标签配置
 */
export interface MultiLabelOption {
  text: string;
  textStyle?: TextStyle;
  color?: string;
}

/**
 * 数据标签
 */
export interface SerieLabel extends TextStyle {
  show?: boolean;
  formatter?: (value: string) => string | MultiLabelOption[];
}

/**
 * 数据系列基础配置
 */
export interface SerieOption<ChartType> {
  /** 图表类型 */
  type: ChartType;
  /** 当前系列中的数据 */
  data: unknown;
  /** 当前数据系列名称 */
  name?: string;
  label?: SerieLabel;
}

/** 线条样式类型 */
export type LineType = 'solid' | 'dashed' | 'dotted';

/** 线条配置 */
export interface LineStyle {
  /** 线的颜色*/
  color?: string;
  /** 线的宽度 */
  width?: number;
  /** 线的类型*/
  type?: LineType;
  /** 线的透明度 */
  opacity?: number;
}

/** 文本配置 */
export interface TextStyle {
  /** 文字颜色 */
  color?: string;
  /** 文字样式 */
  fontStyle?: string;
  /** 文字字重 */
  fontWeight?: string;
  /** 文字字体 */
  fontFamily?: string;
  /** 文字字号 */
  fontSize?: number | string;
}

/** 区域填充样式。设置后显示成区域面积图。 */
export interface AreaStyle {
  /** 填充颜色 */
  color?: string;
  /** 填充区透明度 */
  opacity?: number;
}

/** 阴影配置 */
export interface WithShadow {
  /** 阴影模糊值 */
  shadowBlur?: number;
  /** 阴影x方向的偏移值 */
  shadowOffsetX?: number;
  /** 阴影y方向的偏移值 */
  shadowOffsetY?: number;
}

/**
   * 折现坐标点上的固定symbol
   */
export interface LineSymbolType {
  /**
     * 圆圈的半径，默认为5
     */
  radius?: number;
  /**
     * 圆心的颜色,默认为白色
     */
  color?: string;
  /**
     * 圆圈的颜色,，默认和折线同色
     */
  lineColor?: string;
  /**
     * 空心时，圆圈的线宽，，默认为3
     */
  lineWidth?: number;
}

