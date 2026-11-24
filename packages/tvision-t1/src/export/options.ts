import { TooltipOption } from './tooltip';
import { LegendOption } from './legend';
import { XAxis, YAxis } from './axis';
import { Grid } from './grid';
import { MarkLineOption } from './mark-line';
import { MarkAreaOption } from './mark-area';
import { RadarOption } from './radar';

import { LineSeriesOption } from './series/line';
import { ScatterSeriesOption } from './series/scatter';
import { BarSeriesOption } from './series/bar';
import { PieSeriesOption } from './series/pie';
import { RadarSeriesOption } from './series/radar';
import { LiquidFillSeriesOption } from './series/liquid-fill';
import { FunnelSeriesOption } from './series/funnel';
import { GaugeSeriesOption } from './series/gauge';
import { FlameSeriesOption } from './series/flame';
import { HbarSeriesOption } from './series/hbar';
import { HeatMapSeriesOption } from './series/heatmap';
import { SankeySeriesOption } from './series/sankey';
import { WordcloudSeriesOption } from './series/wordcloud';
import { MapSeriesOption } from './series/map';
import { NodeOption, LinkOption, HooksOption, HoverToggleOption } from './topo';
import { GeoOption } from './geo';


export interface BasicOption {
  /**
   * 图表标题
   */
  title?: ChartTitle;
  /**
   * 展示提示框区域
   */
  tooltip?: TooltipOption;

  /**
   * 绘线颜色
   */
  color?: string[];
  /**
   * 饼图无数据时占位圆环的颜色。
   * 不传时取当前主题的 `noDataColor`，主题也没配则兜底为 `#DCDCDC`。
   * @example
   * ```js
   * // 深色背景下改用深灰占位，避免浅灰过于刺眼
   * noDataColor: '#2C2C2C'
   * ```
   */
  noDataColor?: string;
  /**
   * 图表的padding
   */
  grid?: Grid;

  /**
   *是否开启动画效果
   */
  animation?: boolean;
}

type ChartSeriesOption = LineSeriesOption
| BarSeriesOption | PieSeriesOption
| RadarSeriesOption | LiquidFillSeriesOption
| FunnelSeriesOption | GaugeSeriesOption
| FlameSeriesOption | HbarSeriesOption
| HeatMapSeriesOption | SankeySeriesOption
| WordcloudSeriesOption | MapSeriesOption
| ScatterSeriesOption;

export interface ChartOption extends BasicOption {
  /**
   * 用于区域缩放
   */
  dataZoom?: any[];

  /**
   * 展示底部图例
   */
  legend?: LegendOption;
  /**
   * 图表x轴
   */
  xAxis?: XAxis;
  /**
   * 图表y轴
   */
  yAxis?: YAxis | YAxis[];

  /**
   * 图表的数据series
   */
  series: ChartSeriesOption | ChartSeriesOption[];
  /**
   * 图表标线
   */
  markLine?: MarkLineOption;
  /**
   * 图表标域
   */
  markArea?: MarkAreaOption;

  /**
   * 折线选中状态
   */
  pointSelectedAnimation?: boolean;

  /**
   * 雷达图配置
   */
  radar?: RadarOption;

  /**
   * 节点配置
   */
  node?: NodeOption;

  /**
   * 链路配置
   */
  link?: LinkOption;

  /**
   * 拓扑hooks
   */
  hooks?: HooksOption;
  /**
   * 拓扑 hover 联动配置（hover 节点/链路时高亮关联链路并播放蚂蚁线动画）
   */
  hoverToggle?: HoverToggleOption;
  /**
   * 地图配置
   */
  geo?: GeoOption;

  /**
   * 磁盘分区图（hBar）的图表级配置
   */
  hBar?: HBarOption;
}
export interface HBarVirtualScroll {
  /**
   * 是否开启虚拟滚动。
   *
   * 不传时按「内容是否超出可视区」自动判断：行数 × 行高超出可视高度就会开启。
   * 显式传 `false` 可强制关闭（大数据量下会退化为直接溢出画布）。
   *
   * @defaultValue `true`
   * */
  enabled?: boolean;
  /**
   * 是否展示滚动条
   *
   * @defaultValue `true`
   * */
  showScrollbar?: boolean;
  /**
   * 是否响应鼠标滚轮
   *
   * @defaultValue `true`
   * */
  mouseWheel?: boolean;
  /**
   * 是否自动隐藏滚动条：鼠标移入滚动区域才显示，移出即隐藏
   *
   * @defaultValue `false`
   * */
  autoHide?: boolean;
  /**
   * 滚动条样式。缺省走主题分流默认色（深色主题白色半透明 / 浅色主题黑色半透明），
   * 滑块宽 8px、胶囊圆角、无外层轨道。
   * */
  scrollbar?: HBarScrollbar;
}
export interface HBarScrollbar {
  /**
   * 滑块填充色，支持 rgba 半透明
   *
   * @defaultValue 深色主题 `'rgba(255, 255, 255, 0.45)'`，浅色主题 `'rgba(0, 0, 0, 0.2)'`
   * */
  color?: string;
  /**
   * 滑块 hover / 拖拽时的填充色
   *
   * @defaultValue 深色主题 `'rgba(255, 255, 255, 0.65)'`，浅色主题 `'rgba(0, 0, 0, 0.35)'`
   * */
  hoverColor?: string;
  /**
   * 滑块宽度，单位 px
   *
   * @defaultValue `8`
   * */
  barWidth?: number;
  /**
   * 滑块圆角，单位 px。不传时按短边一半取胶囊圆角
   * */
  radius?: number;
}
export interface HBarOption {
  /**
   * 虚拟滚动配置。行数很多（几百至上千行）时开启，X 轴与竖直网格线会固定在可视区底部，
   * 行内容裁剪在可视区内、随滚动条 / 滚轮上下滚动。
   *
   * 行高与行间距目前固定为 30 / 10 px，暂不支持配置。
   *
   * @example
   * ```ts
   * hBar: {
   *   virtualScroll: { enabled: true, showScrollbar: true, mouseWheel: true },
   * }
   * ```
   * */
  virtualScroll?: HBarVirtualScroll;
}
export interface ChartTitle {
  /** 是否显示标题 */
  show?: boolean;
  /** 标题文本 */
  text?: string;
  /** 标题样式 */
  textStyle?: {
    color?: string;
  };
}

