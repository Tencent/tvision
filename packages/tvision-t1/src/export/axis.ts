/* eslint-disable max-len */
import { LineStyle, TextStyle } from '../export/common';


/** 坐标轴轴线设置 */
interface AxisLine {
  /**
   * 是否显示坐标轴轴线。
   * @defaultValue x轴默认为`true`，y轴默认为`false`。
   */
  show?: boolean;
  /** 坐标轴轴线样式 */
  lineStyle?: LineStyle;
}

/** 坐标轴标签设置 */
interface AxisLabel extends TextStyle {
  /**
   * 是否显示坐标轴标签
   * @defaultValue `true`
   */
  show?: boolean;
  /**
   * 坐标轴标签是否展示在象限grid内，默认为否，展示在外面
   * @defaultValue `false`
   */
  inside?: boolean;
  /**
   * 坐标轴标签与轴线的间距
   * @defaultValue `8`
   */
  margin?: number;
  /**
   * 是否显示坐标轴起点（min 侧）label。
   *
   * - `false`：隐藏起点 label 以及对应 `axisTick`
   *   - value 轴：按相同数值连带隐藏（相邻 label 同值时一并隐藏）
   *   - category 轴：仅隐藏起点一项
   * - `undefined` / `true`：按既有自动采样规则显示
   *
   * @defaultValue `undefined`
   */
  showMinLabel?: boolean;
  /**
   * 是否显示坐标轴终点（max 侧）label。规则同 `showMinLabel`。
   *
   * @defaultValue `undefined`
   */
  showMaxLabel?: boolean;
}

/** 坐标轴刻度设置 */
interface AxisTick {
  /**
   * 是否显示坐标轴刻度。
   * @defaultValue `true`
   */
  show?: boolean;
  /**
   * 坐标轴刻度是否展示在象限内，默认为否，展示在外面。
   * @defaultValue `false`
   */
  inside?: boolean;
  /**
   * 坐标轴刻度长度。
   * @defaultValue `4`
   */
  length?: number;
  /** 坐标轴刻度样式。 */
  lineStyle?: LineStyle;
}

/** 坐标轴在象限grid区域内的分隔线。 */
interface AxisSplitLine {
  /**
   * 是否显示坐标轴分隔线。
   * @defaultValue x轴默认为`false`，y轴默认为`true`
   */
  show?: boolean;
  /** 坐标轴分隔线样式。 */
  lineStyle?: Omit<LineStyle, 'color'> & { // NOTE: splitLine的颜色支持数组
    color?: string[];
  }
}

/** 坐标轴标题 */
interface AxisTitle {
  /** 坐标轴标题文本。 */
  text?: string;
  /**
   * 坐标轴标题的位置。
   * 可选：
   * - default: 旧版本默认的位置，这里做兼容
   * - bottom: 旧版本底部位置，这里做兼容
   * - start: 坐标轴起点
   * - middle: 坐标轴中点
   * - end: 坐标轴终点
   * @defaultValue `'end'`
   */
  position?: 'default' | 'bottom' | 'start' | 'middle' | 'end';
  /** 坐标轴标题样式 */
  textStyle?: TextStyle & {
    align?: 'left' | 'middle' | 'right';
  };
  /**
   * 坐标轴标题与轴线之间的距离。
   * @defaultValue `12`
   */
  gap?: number;
  /**
   * 坐标轴标题旋转角度。
   * @defaultValue `0`
   */
  rotate?: number;
  /**
   * 坐标轴标题区域的内填充
   * @defaultValue `[4, 0, 0, 0]`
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
}

/** 坐标轴 */
export interface Axis {
  /**
   * 是否显示坐标轴。
   * @defaultValue `true`
   */
  show?: boolean;
  /**
   * 坐标轴类型：
   * - 'category' 类目轴，通常显示分组或分类信息。通常是横轴，用于沿着横向方向分隔数据类别，每个项目通常对应一个矩形或点，矩形或点之间的距离是一致的，表示类别之间的区分。
   * - 'value' 数值轴，适用于表示数据的大小和变化程度。通常是纵轴，用于沿着纵向方向显示数量的大小或变化趋势。
   */
  type: 'category' | 'value';
  /**
   * 坐标轴类目数据配置。
   * 只能在类目轴（即配置 `type: 'category'`）中使用。
   *
   * 比如：
   * 图表 xAxis 配置如下：
   * ```js
   * xAxis = {
   *    type: 'category',
   *    data: ['周一', '周二', '周三', '周四', '周五'],
   *    // ...
   * }
   * ```
   * 此时 data 的内容就会在 x 轴作为轴标签展示
   */
  data?: string[];
  /**
   * 是否反转坐标轴。
   * @defaultValue `false`
   */
  inverse?: boolean;
  /**
   * 坐标轴两边留白策略。`true`标识两边留白，以折线图为例，此时折线两端不会触碰到象限边缘
   * @defaultValue `true`
   */
  boundaryGap?: boolean;
  /** 坐标轴的分割段数 */
  splitNumber?: number;
  /** 坐标轴标题 */
  title?: AxisTitle;
  /** 坐标轴轴线 */
  axisLine?: AxisLine;
  /** 坐标轴标签 */
  axisLabel?: AxisLabel;
  /** 坐标轴刻度 */
  axisTick?: AxisTick;
  /** 坐标轴在象限中的分隔线 */
  splitLine?: AxisSplitLine;
}

export type XAxis = Axis;

export interface YAxis extends Axis {
  /**
   * 阈值设置。仅用于折线图。
   * 通过配置阈值上限和下限，将图表分为两个区域：阈值范围内和范围外，不同区域的折线会有不同的颜色展示。
   * 当折线处于阈值范围外时，它们将显著突出。
   */
  threshold?: {
    /** 阈值上限值，数量和顺序对齐x轴数据 */
    upperBoundValue?: number[];
    /** 阈值下限值，数量和顺序对齐x轴数据 */
    lowerBoundValue?: number[];
    /** 阈值范围区域的背景色 */
    backgroundColor?: string;
  }
}
