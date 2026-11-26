/**
 * 缩放配置项
 */

/** dataZoom[i].brushLabel 文字样式。 */
export interface BrushLabelStyle {
  /** 文本颜色，默认 `'#FFFFFF'` */
  color?: string;
  /** 字号 px，默认 `12` */
  fontSize?: number;
  /** 字重，默认 `600` */
  fontWeight?: 'normal' | 'bold' | number;
  /** 背景色，默认 `'#2174FF'` */
  backgroundColor?: string;
  /** 背景圆角 px，默认 `2` */
  borderRadius?: number;
  /** 内边距 `[vertical, horizontal]`，默认 `[4, 4]` */
  padding?: [number, number];
}

/**
 * dataZoom[1].brushLabel：框选拖拽时，在起止位置显示 x 轴 label。
 *
 * 仅当配置为非空对象时启用（`show !== false`）。TCharts 扩展字段，无 ECharts 等价项。
 */
export interface BrushLabelOption {
  /** 是否显示，默认当配置了 brushLabel 对象即为 `true` */
  show?: boolean;
  /**
   * 相对坐标区的位置
   * @defaultValue `'bottom'`
   */
  position?: 'top' | 'bottom';
  /**
   * 距坐标区边缘的间距 px
   * @defaultValue `6`
   */
  offset?: number;
  /**
   * 自定义格式化函数。
   *
   * 入参 `x` 为「反算得到的轴上值」：
   * - 类目轴：窗口内相对下标（`0` 为当前可见起点，可用 `xData[x + startIndex]` 取原始类目）
   * - 数值轴 / 时间轴：数据值
   *
   * 未配置时按坐标轴 `axisLabel.formatter`（若有）→ 原始值依次回退。
   */
  formatter?: (x: any) => string;
  /** 文字与背景样式 */
  style?: BrushLabelStyle;
}

/** dataZoom 单项配置。 */
export interface DataZoomItem {
  /** 类型 */
  type?: 'slider' | 'inside';
  /** 作用轴维度 */
  xAxisIndex?: number | number[];
  yAxisIndex?: number | number[];
  /** 窗口起始百分比 */
  start?: number;
  /** 窗口终止百分比 */
  end?: number;
  /** 窗口起始数据下标 */
  startValue?: number | string;
  /** 窗口终止数据下标 */
  endValue?: number | string;
  /** 禁用交互 */
  disabled?: boolean;
  /**
   * 框选拖拽时的起止标签配置（TCharts 扩展）。
   * 仅在 `dataZoom[1]` 上识别。
   */
  brushLabel?: BrushLabelOption;
  /** 允许透传其他未在此枚举的字段 */
  [key: string]: any;
}

export type DataZoomOption = DataZoomItem[];
