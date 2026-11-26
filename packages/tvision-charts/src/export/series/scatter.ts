import { SerieOption } from '../common';

/** 散点的标记样式 */
export interface ScatterItemStyle {
  /** 填充色，缺省时使用系列颜色 */
  color?: string;
  /** 描边色，缺省时不描边 */
  borderColor?: string;
  /** 描边宽度 */
  borderWidth?: number;
  /** 透明度 */
  opacity?: number;
}

/**
 * 散点的单个数据项。
 * 支持 `[x, y]` 数对，或用 `{ value: [x, y] }` 包装。
 */
export type ScatterDataItem = [number | string, number | string] | { value: [number | string, number | string] };

interface ScatterSeries {
  /**
   * 数据项，每项为一个 `[x, y]` 数对。
   *
   * @example
   * ```js
   * series: [
   *   {
   *     type: 'scatter',
   *     symbolSize: 20,
   *     data: [[10.0, 8.04], [8.07, 6.95], [13.0, 7.58]],
   *   },
   * ]
   * ```
   */
  data: ScatterDataItem[];
  /**
   * 标记点的直径，单位为像素。
   * @defaultValue `10`
   */
  symbolSize?: number;
  /** 标记点样式 */
  itemStyle?: ScatterItemStyle;
  /** 使用的 x 轴索引 */
  xAxisIndex?: number;
  /** 使用的 y 轴索引 */
  yAxisIndex?: number;
}

/**
 * 散点图数据系列配置。
 *
 * 散点图要求 x 轴与 y 轴均为数值轴。缺省情况下 `type: 'scatter'` 会把 x 轴默认类型
 * 翻转为 `value`；若图表中散点系列不是 `series[0]`，需显式配置 `xAxis: { type: 'value' }`。
 *
 * 首版不支持 dataZoom、markLine、markArea 与自定义 symbol 形状。
 */
export type ScatterSeriesOption = ScatterSeries & Omit<SerieOption<'scatter'>, 'data'>;
