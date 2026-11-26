/* eslint-disable max-len */
import { LineStyle, WithShadow } from './common';

/**
 * Tooltip formatter param 的通用字段
 */
export interface CommonTooltipFormatterParam {
  /** 数据系列类型 */
  seriesType: string;
  /** 系列在传入的 option.series 中的 index	 */
  seriesIndex: number;
  /** 数据系列名称 */
  seriesName: string;
  /**
   * 数据名、类目名。如：x轴的值。一般为string
   * 特别地，磁盘分区图的name是一组name集合，
   * 此时相应的，value、color、marker都是数组
   */
  name: string | string[];
  /** 数据在传入的 data 数组中的 index */
  dataIndex: number;
  /** 传入的原始数据项 */
  data: Object;
  /** 传入的数据值 */
  value: number | Array<any> | Object;
  /** 数据图形的颜色 */
  color: string | string[];
  /** tooltip 数据标记的 html */
  marker: string | string[];
};

export interface GraphTooltipFormatterParam extends CommonTooltipFormatterParam {
  /** 当前数据的百分比	用于饼图、漏斗图等，没有百分比概念的图表就没有这个key */
  // percent?: number;
  /** 传入的数据最大值，用于磁盘分区图 */
  // maxValue?: number[];
  /**
   * 标题格式化函数。由 `tooltip.titleFormatter` 透传而来，
   * 未配置时为 `undefined`。自定义 formatter 可用它来格式化 tooltip 标题。
   */
  titleFormatter?: (axisValueLabel: string) => string;
  [key: string]: any;
}

/**
 * 数据提示框样式配置
 */
export interface TooltipStyle {
  /**
   * 数据提示框背景色
   * @defaultValue `'rgba(255, 255, 255, 0.95)'`
   */
  backgroundColor?: string;
  // borderWidth?: string; // FIXME: 能不能支持number
  // borderColor?: string;
  /**
   * 数据提示框边框圆角值
   * @defaultValue `'4px'`
   */
  borderRadius?: string; // FIXME: 同上
  /**
   * 数据提示框边框样式。格式同 css 样式一致。
   * @example `border: '1px solid #000'`
   */
  border?: string; // FIXME: 历史问题，重复了（但目前是取这个配置）
  /**
   * 数据提示框文本颜色
   * @defaultValue `'rgba(0, 0, 0, 0.6)'`
   */
  color?: string;
  /**
   * 数据提示框整体字体配置。
   * @defaultValue `'12px/20px -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol'`
   */
  font?: string;
  /**
   * 数据提示框内填充值。
   * @defaultValue `'16px'`
   */
  padding?: string;
  /**
   * 数据提示框阴影。格式与 css 阴影样式一致。
   */
  boxShadow?: string;
  /**
   * 数据提示框显示类型。格式与 css display 样式一致，一般可以不填。
   * @defaultValue `'block'`
   */
  display?: string;
}

/**
 * 数据提示器。
 * 是一个基于坐标轴来指示当前刻度的交互组件。当用户鼠标悬停在图表视图的数据点上时，该组件会自动出现。
 * 默认是通过指示线的形式来展示。
 */
export interface TooltipAxisPointer {
  /**
   * 是否展示数据指示器。
   * @defaultValue `true`
   */
  show?: boolean;
  /**
   * 指示器类型。
   *
   * 可选：
   * - `line` 直线指示器
   * - `shadow` 阴影指示器
   *
   * @defaultValue `'line'`(条形图默认为 `shadow`)
   */
  type?: 'line' | 'shadow';
  /**
   * 阴影数据指示器图形样式。当 `type=shadow` 时生效。
   */
  shadowStyle?: WithShadow & {
    color?: string;
    opacity?: number;
  };
  /**
   * 直线数据指示器图形样式。当 `type=line` 时生效。
   */
  lineStyle?: WithShadow & LineStyle & {
    opacity?: number;
  };
}

/** 提示框配置 */
export interface TooltipOption {
  /**
   * 是否显示数据提示框。
   * 除了不支持 tooltip 的图表类型，均默认展示。
   * @defaultValue `true`
   */
  show?: boolean;
  /**
   * 数据提示框样式配置。
   */
  styles?: TooltipStyle;
  /**
   * 数据提示器配置。
   */
  axisPointer?: TooltipAxisPointer;
  /**
   * 数据提示框内容格式化函数。
   * 最后返回的是一段 HTML 代码。
   */
  formatter?: (params: GraphTooltipFormatterParam[]) => string;
  /**
   * 内置排序表格的列名定制。
   * 未配置自定义 `formatter` 时，tooltip 以内置表格展示数据；
   * 通过该配置可替换表格两列表头（默认为「名称」/「值」）。
   *
   * @example
   * ```js
   * tooltip: {
   *   columns: [
   *     { key: 'name', header: '实例' },
   *     { key: 'value', header: 'CPU 利用率' }
   *   ]
   * }
   * ```
   */
  columns?: Array<{
    /** 列标识：`name` 为名称列，`value` 为数值列 */
    key: 'name' | 'value';
    /** 替换后的表头文案 */
    header: string;
  }>;
  /**
   * 数据提示框标题格式化函数。
   *
   * 主要用于时间序列场景：x 轴存的是时间戳等原始值，需要在 tooltip 标题上
   * 展示为可读的时间文本，而不影响坐标轴自身的刻度文案。
   *
   * 入参为当前 tooltip 对应的类目轴标签（即 `axisValueLabel`），返回格式化后的标题文本。
   * 目前在默认 formatter（各 tCloud 主题预置的 formatter）中对 `line` 系列生效。
   * 若使用了自定义 `formatter`，该函数会以 `titleFormatter` 字段透传到每个 param 上，
   * 由自定义 formatter 自行决定是否调用。
   *
   * @example
   * ```ts
   * tooltip: {
   *   titleFormatter: (axisValueLabel) => new Date(Number(axisValueLabel) * 1000).toLocaleString(),
   * }
   * ```
   */
  titleFormatter?: (axisValueLabel: string) => string;
  /**
   * tooltip 指示箭头配置。用于把浮层与其命中的数据点在视觉上关联（对齐 v2 1060ee2f）。
   *
   * - `false`：强制关闭箭头
   * - `true`：开启箭头（尺寸/颜色取默认值）
   * - 对象：开启箭头并定制 `size`（三角尺寸，默认 8）与 `color`（三角颜色，
   *   默认继承浮层背景色）
   * - 未配置：仅在可进入表格模式（`enterable: true` 且 `sortable: true`）下默认开启，
   *   其他模式默认关闭
   *
   * 自定义渲染模式（配置了 `tooltip.render`）下不注入箭头。
   *
   * @example
   * ```js
   * tooltip: {
   *   enterable: true,
   *   sortable: true,
   *   arrow: { size: 10, color: '#ffffff' },
   * }
   * ```
   */
  arrow?: boolean | {
    /** 三角尺寸（外接半宽），默认 8 */
    size?: number;
    /** 三角填充色，默认继承浮层背景色 */
    color?: string;
  };
  /**
   * tooltip 触发方式。
   *
   * - `'mousemove'`：鼠标移动触发（当前默认，与 TCharts 历史行为保持兼容；ECharts 默认为 `'mousemove|click'`）
   * - `'click'`：点击触发并常驻高亮，再次点击坐标区外 / 移出图表（移入 tooltip 可保活）时关闭
   * - `'mousemove|click'`：**当前实现等同 `'mousemove'`**，click 不额外触发常驻（TCharts 子集）
   * - `'none'`：hover 与 click 都不触发；仍可通过手动调用 API 显示
   *
   * 兼容数组写法 `['mousemove', 'click']`（与字符串 `'mousemove|click'` 等价），
   * 以及旧简写 `triggerOnClick: true`。
   *
   * @defaultValue `'mousemove'`
   */
  triggerOn?: TooltipTriggerOn | TooltipTriggerOn[];
  /**
   * 旧版「点击触发」开关，等价于 `triggerOn: 'click'`。
   * @deprecated 请使用 `triggerOn` 替代
   */
  triggerOnClick?: boolean;
}

/** tooltip 触发方式。 */
export type TooltipTriggerOn = 'mousemove' | 'click' | 'mousemove|click' | 'none';

