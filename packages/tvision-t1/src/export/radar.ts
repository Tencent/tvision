import { LineStyle, TextStyle } from './common';

/** 雷达图指示器配置 */
interface RadarIndicator {
  /** 雷达图维度名称。 */
  name: string;
  /** 雷达图维度最大值。 */
  max: number;
}

/**
 * 雷达图配置
 */
export interface RadarOption {
  /**
   * 维度singleDimension false-默认 true-仅显示单一维度
   * @defaultValue false
   */
  singleDimension?: boolean;
  /**
   * 雷达图图表的半径大小。
   * 暂仅支持百分比字符串。
   * @defaultValue `'64%'`
   */
  radius?: string;
  /**
   * 雷达图坐标系形状。
   * 可选：
   * - `circle`，圆形坐标系
   * - 其他值为多边形
   */
  shape?: string;
  /**
   * 雷达图指示器配置。
   *
   * 用于设置雷达图中不同的数据维度。
   *
   * 用户可以通过 `radar.indicator` 来自定义指示器的相关属性，包括指示器的名称、最大值。
   */
  indicator: RadarIndicator[];
  /**
   * 雷达图指示器名称标签的样式配置。
   */
  name?: {
    textStyle?: TextStyle;
  };
  /**
   * 雷达图维度名称和坐标轴间距
   * @defaultValue `8`
   */
  nameGap?: number;
  /**
   * 雷达图坐标系分隔线。
   * 连接两个轴线，在轴间区域中的分隔线。
   */
  splitLine?: {
    /**
     * 是否显示雷达图坐标系分隔线
     * @defaultValue `true`
     */
    show?: boolean;
    /** 雷达图坐标系分隔线样式 */
    lineStyle?: LineStyle;
  };
  /**
   * 雷达图坐标系分隔区域。
   * 用于呈现斑马纹的效果。
   */
  splitArea?: {
    /**
     * 是否显示雷达图坐标系分隔区域
     * @defaultValue `true`
     */
    show?: boolean;
    /** 雷达图坐标系分隔区域样式 */
    areaStyle?: {
      color?: string[];
    };
  };
  /** 雷达图坐标轴轴线 */
  axisLine?: {
    /**
     * 是否显示雷达图坐标轴轴线
     * @defaultValue `true`
     */
    show?: boolean;
    /** 雷达图坐标轴轴线样式 */
    lineStyle?: LineStyle;
  };
  /** 雷达图线性数据图形的样式 */
  lineStyle?: LineStyle;
  /** 雷达图数据图形的填充样式 */
  areaStyle?: {
    opacity?: number;
  };
}
