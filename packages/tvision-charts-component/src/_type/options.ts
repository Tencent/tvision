export interface LegendOptions {
  /**
   * 是否展示图例文本
   */
  show?: boolean;
  /**
   * 图例的数据数组。数组项通常为一个字符串，每一项代表一个系列的 name
   */
  data?: Array<any>;
  /**
   * 用来格式化图例文本，支持字符串模板和回调函数两种形式。
   */
  formatter?: string | Function;
}

export interface AxisOptions {
  /**
   * 是否显示 x/y 轴
   */
  show?: boolean;
  /**
   * 坐标轴类型。
   *
   * 'value' 数值轴，适用于连续数据。
   * 'category' 类目轴，适用于离散的类目数据。
   * 'time' 时间轴，适用于连续的时序数据。
   * 'log' 对数轴。适用于对数数据。
   */
  type?: string;
  /**
   * 坐标轴名称。
   */
  name?: string;
  /**
   * 坐标轴两边留白
   */
  boundaryGap?: boolean;
  /**
   * 坐标轴刻度标签设置
   */
  axisLabel?: AxisLabelOptions;
  /**
   * 类目数据
   */
  data?: Array<any>;
}

export interface ToolTipOptions {
  /**
   * 触发类型
   * 'item' 数据项图形触发，主要在散点图，饼图等无类目轴的图表中使用。
   * 'axis' 坐标轴触发，主要在柱状图，折线图等会使用类目轴的图表中使用。
   * 'none' 不触发。
   */
  trigger?: string;
  /**
   * 是否显示提示框
   */
  show?: boolean;
  /**
   * 坐标轴指示器，坐标轴触发有效
   * 'line' 直线指示器
   * 'shadow' 阴影指示器
   * 'none' 无指示器
   * 'cross' 十字准星指示器。其实是种简写，表示启用两个正交的轴的 axisPointer
   */
  axisPointer?: {
    type?: string; // 默认为直线
    shadowStyle?: React.CSSProperties;
  };
  /**
   *  提示框浮层内容格式器，支持字符串模板和回调函数两种形式。
   */
  formatter?: string | Function;

  /**
   * 提示框标题格式化函数。
   *
   * 用于时间序列等场景：x 轴存的是时间戳等原始值，需要在 tooltip 标题上展示为可读时间，
   * 但不影响坐标轴自身的刻度文案。
   *
   * 入参为当前 tooltip 对应的类目轴标签，返回格式化后的标题文本。
   *
   * @example
   * ```tsx
   * <BasicLine
   *   tooltip={{ titleFormatter: (label) => new Date(Number(label) * 1000).toLocaleString() }}
   * />
   * ```
   */
  titleFormatter?: (axisValueLabel: string) => string;

  /**
   * 是否支持鼠标悬停
   */
  enterable?: boolean;
}

export interface AxisLabelOptions {
  /**
   * 是否显示刻度标签
   */
  show?: boolean;
  /**
   * 刻度标签是否朝内
   * @default true
   */
  inside?: boolean;
  /**
   * 是否自动隐藏x轴起止刻度
   * @default true
   * @version v0.1.42
   */
  autoHidden?: boolean;
  /**
   * 刻度标签旋转的角度
   */
  rotate?: number;
  /**
   * 刻度标签的内容格式
   */
  formatter?: string | Function;
}

export interface ZoomOptions {
  /**
   * 重置按钮的文本
   */
  resetText?: string;
}

/**
 * 直角坐标系内绘图网格，单个 grid 内最多可以放置上下两个 X 轴，左右两个 Y 轴。可以在网格上绘制折线图，柱状图，散点图（气泡图）。
 */
export interface GridOptions {
  /**
   * 组件 ID。默认不指定。指定则可用于在 option 或者 API 中引用组件。
   */
  id?: string;

  /**
   * 是否显示直角坐标系网格。
   */
  show?: boolean;
  /**
   * grid 组件离容器左侧的距离。
   */
  left?: string | number;
  /**
   * grid 组件离容器上侧的距离。
   */
  top?: string | number;
  /**
   * grid 组件离容器右侧的距离。
   */
  right?: string | number;
  /**
   * grid 组件离容器下侧的距离。
   */
  bottom?: string | number;
  /**
   * 是否包含文字
   */
  containLabel?: boolean;
}

/**
 * 交互事件类型
 */
export type InteractionType = 'element-select' | 'element-hover' | 'zoom' | 'brush';

/**
 * 交互事件类型选项
 */
export type InteractionOptions = {
  [type in InteractionType]?: {
    [option: string]: ZoomOptions | any;
  };
};

/**
 * 拓扑 hover 联动配置（hover 节点/链路时高亮关联链路并播放蚂蚁线动画）。
 *
 * 注意：只接受对象形式，不接受 `hoverToggle: true`。
 * 运行时按 `hoverToggle.enable` 取值，传布尔值会静默失效。
 */
export interface HoverToggleOptions {
  /**
   * 是否开启 hover 联动动画。默认不开启
   */
  enable?: boolean;
  /**
   * 蚂蚁线虚线样式，等价于 canvas 的 lineDash：
   * 数组元素依次为「实线像素、间隔像素」，如 `[4, 2]`。
   *
   * @defaultValue `[10, 5]`
   */
  dotted?: number[];
}

/**
 * 图表标线。
 */
export interface MarkLineOptions {
  /**
   * 标线两端的标记类型
   */
  symbol?: string | Array<any>;
  /**
   * 标线的样式
   */
  lineStyle?: {
    normal?: {
      /**
       * 线的颜色。
       */
      color?: string;
      /**
       * 线宽。
       */
      width?: number;
      /**
       * 线的类型。
       */
      type?: string;
      /**
       * 图形透明度。支持从 0 到 1 的数字，为 0 时不绘制该图形。
       */
      opacity?: number;
    };
  };
}

/**
 * 图表标域。
 */
export interface MarkAreaOptions {
  /**
   * 标域的数据数组。每个数组项是一个两个项的数组，分别表示标域左上角和右下角的位置，每个项支持通过下面几种方式指定自己的位置
   */
  data: Array<any>;
}

/**
 * 雷达图坐标系组件，只适用于雷达图。
 */
export interface RadarOptions {
  /**
   * 组件 ID。默认不指定。
   */
  id?: string;
  /**
   * 雷达图绘制类型，支持 'polygon' 和 'circle'。
   */
  shape?: string;
  /**
   * 雷达图每个指示器名称的配置项。
   */
  name?: Object;
  /**
   * 坐标轴在 grid 区域中的分隔线。
   */
  splitLine?: Object;
  /**
   * 坐标轴在 grid 区域中的分隔区域，默认不显示。
   */
  splitArea?: Object;
  /**
   * 坐标轴轴线相关设置。
   */
  axisLine?: Object;
}

/**
 * 用于区域缩放
 */
export interface DataZoomOptions {
  /**
   * 是否展示缩放栏
   * @default false
   */
  show?: boolean;
  /**
   * 是否启用
   */
  enable?: boolean;
  /**
   * 是否显示重置按钮
   */
  showResetBtn?: boolean;
  /**
   * 重置按钮的文本
   */
  resetText?: string;
  /**
   * type: 'inside',
   */
  type?: string;
  /**
   * 描边颜色
   * @default #D6DEE7
   */
  strokeColor?: string
  /**
   * 填充颜色
   * @default #D6DEE7
   */
  fillColor?: string
  /**
   * 填充透明度
   * @default 0.5
   */
  fillOpacity?: number
  /**
   * 高度
   * @default 40
   */
  height?: number
  /**
   * 左右按钮描边颜色
   * @default #CCC
   */
  btnStrokeColor?: string
  /**
   * 左右按钮填充颜色
   * @default #FFF
   */
  btnFillColor?: string
}
