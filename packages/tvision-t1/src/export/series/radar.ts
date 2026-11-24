import {
  SerieOption,
} from '../common';

/** 数据系列 */
interface RadarSerieData {
  /**
   * 数据系列名称。
   * */
  name: string;
  /**
   * 数据系列的数据
   * */
  value: number[];
  /** 数据图形填充样式 */
  areaStyle?: RadarSerieAreaStyle;
  /** 数据图形线条样式 */
  lineStyle?: RadarSerieLineStyle;
}

/** 雷达图区域样式配置。 */
interface RadarSerieAreaStyle {
  /**
   * 当前数据系列围成的区域背景色。
   * 没有配置则不展示面积区域效果。
   */
  color?: string;
  /**
   * 当前数据系列围成的区域透明度。
   */
  opacity?: number;
}

/** 数据系列的线条样式配置 */
interface RadarSerieLineStyle {
  /**
   * 数据图形的线条宽度。优先级大于 `option.radar.lineStyle.width`。
   */
  width?: number;
}

/** 雷达图数据配置 */
interface RadarSeries {
  /** 数据系列 */
  data: RadarSerieData[];
}


export type RadarSeriesOption = RadarSeries & SerieOption<'radar'>;

