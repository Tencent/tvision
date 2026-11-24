/** 标域样式 */
interface MarkAreaItemStyle {
  /** 标域填充颜色 */
  color?: string;
  /** 标域填充区透明度 */
  opacity?: number;
}

/** 自由定位标域的配置 */
interface MarkAreaLocationData {
  /** 基于画布原点的x方向坐标 */
  x?: number;
  /** 基于画布原点的y方向坐标 */
  y?: number;
  /** 标域样式 */
  itemStyle?: MarkAreaItemStyle;
}

/** 基于画布自由定位绘制的标域 */
interface FreeLocatedMarkAreaOption {
/** 自由定位标域的配置 */
  data: MarkAreaLocationData[];
}

/** 坐标轴值标域的配置 */
interface MarkAreaAxisData {
  /** 指定为x轴某个值的标域 */
  xAxis?: string | number;
  /** 指定为y轴某个值的标域 */
  yAxis?: string | number;
  /** 标域样式 */
  itemStyle?: MarkAreaItemStyle;
}

/** 基于坐标轴上的值绘制的标域 */
interface AxisMarkAreaOption {
  /** 坐标轴值标域的配置 */
  data: MarkAreaAxisData[];
}

/**
 * 图表标域。
 * 图表中的一个图形标记组件，用于绘制数据区域标记。它可以将一段连续的区域用矩形或者圆角矩形标记出来，方便用户对图表中的数据进行快速的观察和分析。
 */
export interface MarkAreaOption {
  /**
   * 图表标域的数据数组。每个数组项都是一个单独的标域配置。
   *
   * 目前支持两种类型的标域配置：
   * - 自由定位标域。是基于画布自由定位，在坐标系中绘制的区域。
   * - 坐标轴值标域。是基于 x 轴或者 y 轴上的值的位置，来得到一个区域。
   *
   * 注意：无论使用哪种类型，标域配置里的 `data` 都需要传入两个配置对象。
   *
   * @example
   * 假如想要以画布的 (100, 150) 的位置绘制一个标域，可以使用自由定位标域：
   * ```
   * // 此时表示在以点 (100, 150) 作为左上角和点 (200, 200) 作为右下角所得到的区域
   * data: [
   *    {
   *      data: [
   *        { x: 100, y: 150 },
   *        { x: 200, y: 200, itemStyle: { color: 'rgba(255, 0, 0, 0.1)' } },
   *      ]
   *    }
   * ]
   * ```
   * 如果希望基于坐标轴上的值来绘制标域，可以使用坐标轴值标域：
   * ```
   * // 此时表示从 y=80 的位置开始，直到 y 轴终点值，绘制一个标域。
   * // 如果希望是在 80~90(非终点值)绘制标域，则可以在 data 的第二个数组元素中设置 `yAxis: 90`
   * data: [
   *    {
   *      data: [
   *        { yAxis: 80 },
   *        { itemStyle: { color: 'rgba(255,0,0,0.1)' } }
   *      ]
   *    }
   * ]
   * ```
   */
  data: Array<FreeLocatedMarkAreaOption | AxisMarkAreaOption>;
}
