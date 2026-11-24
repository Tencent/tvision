import { SerieOption, TextStyle } from '../common';

/** 仪表盘刻度轴线配置 */
interface GaugeAxisLine {
  /**
   * 是否显示刻度轴线。
   * @defaultValue `true`
   * */
  show?: boolean;
  /**
   * 刻度轴线宽度。
   * 支持绝对值和百分比值，传入具体数字则为对应的宽度值，单位 px，传入百分比字符串则表示为 series.radius 定义下的半径的对应比例长度。
   * @defaultValue `'1%'`
   *
   * @example
   * ```JS
   * series: {
   *    name: '注册人数目标',
   *    type: 'gauge',
   *    min: 0,
   *    max: 100,
   *    detail: { show: true, unit: '%' },
   *    data: [{ name: '注册用户', value: 7 }],
   *    radius: ['65%', '80%'],
   *    axisLine: {
   *      width: '1%',
   *    }
   *  }
   * ```
   * 假如当前容器宽高是 800x500，此时 axisLine.width 得到的实际像素值为 500 * 0.8 * 0.01 = 4px。
   * */
  width?: number | string;
  /**
   * 刻度轴线和表盘的间距。
   * 支持绝对值和百分比值，不同类型的配置表现同仪表盘 series.axisLine.width。
   * */
  gapWidth?: string;
  /**
   * 轴线样式配置
   * */
  lineStyle?: {
    /**
     * 轴线颜色。
     * 默认使用轮盘的第一个颜色。
     * 支持传入一组颜色。在配置了 `series.threshold` 时，支持数据在不同的阈值范围时，使用对应的颜色。
     */
    color?: string[];
  }
}

/** 仪表盘刻度标签配置。 */
interface GaugeAxisLabel extends TextStyle {
  /**
   * 是否显示刻度标签。
   * @defaultValue `false`
   * */
  show?: boolean;
  /** 文字格式化函数。 */
  formatter?: (value: string) => string;
}

/** 仪表盘标题 */
interface GaugeTitle extends TextStyle {
  /**
   * 是否展示仪表盘标题。
   * @defaultValue `true`
   */
  show?: boolean;
}

/** 仪表盘中央文本配置 */
interface GaugeDetail extends TextStyle {
  /**
   * 是否展示中央文本。
   * @defaultValue `true`
   */
  show?: boolean;
  /**
   * 中央文本单位名称。
   */
  unit?: string;
  /** 文字格式化函数。 */
  formatter?: (value: string) => string;
}

/** 仪表盘配置 */
interface GaugeSeries {
  /**
   * 仪表盘半径。
   *
   * 由两个数组元素来定义表盘形状，第一个百分比表示内环相对于容器宽高较小者的比例，第二个百分比则为外环。
   *
   * 支持绝对值和百分比值，传入具体数字则为对应长度值，单位 px；传入百分比字符串则表示为容器宽高较小值对应比例的长度值。
   * @defaultValue `['65%', '80%']`
   * */
  radius?: Array<number | string>;
  /**
   * 仪表盘最小的数据值。
   * @defaultValue `0`
   * */
  min?: number;
  /**
   * 仪表盘最大的数据值
   * @defaultValue `100`
   */
  max?: number;
  /**
   * 仪表盘背景色。
   * @defaultValue `'rgba(24, 24, 24, 0.05)'`
   * */
  background?: string;
  /**
   * 仪表盘阈值设置。
   * 通过传入一组数值，在仪表盘两个最值定义的区间，划分成几个子区间。
   * 通过结合 `series.axisLine.lineStyle.color` 配置，实现自动根据数据所处阈值区间，将视觉效果自动设置为对应颜色。
   *
   * @example
   * ```js
   * {
   *    name: '年营业利润率',
   *    type: 'gauge',
   *    min: 0,
   *    max: 100,
   *    thresholds: [25, 50, 75],
   *    axisLine: {
   *      lineStyle: { color: ['#0052D9', '#2BA471', '#E37318', '#D54941'] },
   *    },
   *    data: [{ name: '年营业利润率', value: 80 }],
   *  }
   * ```
   * 这里通过 `threshold` 配置，将仪表盘划分成 0-25、25-50，50-75，75-100 几个区间。
   * 此时传入的数据是 80，那么它落在了第四个区间，因此会自动切换到最后一个颜色 `#D54941`
   * */
  threshold?: number[];
  /**
   * 仪表盘标题
   * */
  title?: GaugeTitle;
  /**
   * 仪表盘刻度轴线配置
   * */
  axisLine?: GaugeAxisLine;
  /**
   * 仪表盘刻度标签配置
   * */
  axisLabel?: GaugeAxisLabel;
  /**
   * 仪表盘中央文本配置
   * */
  detail?: GaugeDetail;
};

/** 仪表盘配置 */
export type GaugeSeriesOption = GaugeSeries & SerieOption<'gauge'>;
