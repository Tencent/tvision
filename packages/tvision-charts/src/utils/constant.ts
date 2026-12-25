/*
 * @Date: 2022-07-28 10:46:54
 * @LastEditTime: 2022-07-28 10:47:32
 * @FilePath: \tvision-t1\packages\tvision-charts\src\utils\constant.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
export const LIQUID_DEFAULT_COLOR = '#31D78E';
// 默认字体族。对齐 v2 f51819a0「feat: 优化统计数字样式」：由 sans-serif 改为 PingFang SC
// （tcloud3 设计规范使用的字体）。
// 与 v2 字面值不同的一点：v2 写的是裸的 'PingFang SC'，没有任何兜底字体。PingFang SC 是
// Apple 平台字体，Windows / Linux 上不存在，栈里又没有后续 fallback，会退回浏览器默认字体
// （各平台表现不一致，且退化到的是非 sans-serif 的默认字体）。这里补上 sans-serif 兜底：
// Apple 平台渲染结果与 v2 完全一致，非 Apple 平台不会退化。
export const DEFAULT_FONT_FAMILY = 'PingFang SC, sans-serif';

// theme
export const DEFAULT_THEME = 'default';
export const DARK_THEME = 'dark';
export const TVISION_THEME = 'tvision';
export const TVISION_DARK_THEME = 'tvision.dark';
export const T_CLOUD_THEME = 'cloud';
export const T_CLOUD_DARK_THEME = 'cloud.dark';
export const T_CLOUD_THEME3 = 'cloud3';
export const T_CLOUD_DARK_THEME3 = 'cloud3.dark';

// 历史背景：v2 提交 b142bb06「feat: 支持tcloud3的皮肤」只加了上面两个主题名常量，
// 没有把它们加进 LIGHT_THEMES / DARK_THEMES。v2 的 setTheme() 会拿这两个数组做白名单校验
// （不在白名单内一律回退 DEFAULT_THEME），因此 v2 上 cloud3 主题虽然能通过
// mergeOption(option, theme) 生效（该函数用的是入参 theme，不是 this.theme），
// 但 optionManager.getTheme() 恒为 'default'、isDarkTheme() 恒为 false。
// master 上 isDarkTheme() 被 background / chartLine / chartPie / chartMap / chartRadar /
// chartFunnel / chartFlame / chartLiquidFill / chartTopo 等 12 处消费，漏掉会导致
// cloud3.dark 只换配色、不进入深色渲染分支。故这里补齐进白名单。
export const LIGHT_THEMES = [DEFAULT_THEME, TVISION_THEME, T_CLOUD_THEME, T_CLOUD_THEME3];
export const DARK_THEMES = [DARK_THEME, TVISION_DARK_THEME, T_CLOUD_DARK_THEME, T_CLOUD_DARK_THEME3];

export const DOTTED = 'dotted';
export const DASHED = 'dashed';
export const SOLID = 'solid';
// 虚线配置
export const DASH_CONFIG = {
  [DOTTED]: [4, 4],
  [DASHED]: [6, 3],
};

export const CIRCLE = 'circle';
// 默认原形的半径
export const DEFAULT_CIRCLE_RADIUS = 3;
// 默认三角形的边长
export const DEFAULT_TRIANGLE_SIDE_LENGTH = 3;
export const TRIANGLE = 'triangle';
export const NONE = 'none';
export const DEFAULT_FONT_SIZE = '12px';
export const DEFAULT_FONT = `${DEFAULT_FONT_SIZE} ${DEFAULT_FONT_FAMILY}`;
export const AXIS_TYPE = {
  VALUE: 'value',
  CATEGORY: 'category',
};
// 绘制坐标轴时底层画布的整体像素平移：canvas 的整数坐标落在像素中心，宽度为 1 的线会跨两个像素，
// 平移 0.5 后才能对齐像素（见 CoordinateControl.drawCoordinate）。
// 依赖轴线实际绘制范围的计算（如柱子避让轴线）必须使用同一个值，否则会与轴线错位。
export const AXIS_DRAW_PIXEL_OFFSET = 0.5;

export const FLOAT = {
  LEFT: 'left',
  RIGHT: 'right',
};

export const TWO_PI = Math.PI * 2;

export const SERIE_SHOW_TYPE = {
  LINE: 'line',
  BAR: 'bar',
  SCATTER: 'scatter',
  SCATTER_TRIANGLE: 'scatter-triangle',
};

export const TEXT_ALIGN = {
  LEFT: 'LEFT',
  RIGHT: 'RIGHT',
  CENTER: 'CENTER',
};

export const TCHARTS_EVENT_ID_STRING = '_tchart_event_instanceId';
export const VISUAL_MAP_COLOR_ARRAY = ['yellow', 'orangered'];

export const CONNECT_NULLS = 'connectNulls';
export const FULL_NULLS = 'fullNulls';

/** 文字描边类型 */
export const TEXT_BORDER_TYPE = {
  SOLID: 'solid',
  DASHED: 'dashed',
  DOTTED: 'dotted',
};

export enum HorizontalAlign {
  LEFT = 'left',
  RIGHT = 'right',
  CENTER = 'center',
  INSIDE_LEFT = 'insideLeft',
  INSIDE_RIGHT = 'insideRight',
}

export enum VerticalAlign {
  TOP = 'top',
  BOTTOM = 'bottom',
  MIDDLE = 'middle',
  INSIDE_TOP = 'insideTop',
  INSIDE_BOTTOM = 'insideBottom',
}

export enum Direction {
  LEFT = 'left',
  RIGHT = 'right',
  TOP = 'top',
  BOTTOM = 'bottom',
}

export enum ComparedResult {
  GT = 'GT',
  EQ = 'EQ',
  LT = 'LT',
  ERROR = 'ERROR'
}

export enum TopoElementType {
  link = 'link',
  node = 'node',
}

export const ABSOLUTE_STR = 'absolute';
export const RELATIVE_STR = 'relative';

export const HORIZONTAL_ALIGN_LIST = [
  HorizontalAlign.LEFT,
  HorizontalAlign.RIGHT,
  HorizontalAlign.INSIDE_LEFT,
  HorizontalAlign.INSIDE_RIGHT,
];

export const VERTICAL_ALIGN_LIST = [
  VerticalAlign.TOP,
  VerticalAlign.BOTTOM,
  VerticalAlign.INSIDE_TOP,
  VerticalAlign.INSIDE_BOTTOM,
];

export enum ChartTypeEnum {
  line = 'line',
  pie = 'pie',
  heatMap = 'heatMap',
  bar = 'bar',
  liquidFill = 'liquidFill',
  radar = 'radar',
  swimLane = 'swimLane',
  gauge = 'gauge',
  funnel = 'funnel',
  sankey = 'sankey',
  map = 'map',
  flame = 'flame',
  wordcloud = 'wordcloud',
  wordcloudShape = 'wordcloudShape',
  HBar = 'HBar',
  pieGroup = 'pieGroup',
  treemap = 'treemap',
  scatter = 'scatter'
}

/**
 * 把系列 type 归一为标准写法（忽略大小写），例如 'hBar' -> 'HBar'。
 * 优先级：与已注册绘制器的类型名精确一致 > 内置类型（ChartTypeEnum）忽略大小写 > 已注册类型名忽略大小写。
 * registeredTypes 为已注册绘制器的类型名，精确命中时原样返回，避免与内置类型仅大小写不同的自定义类型被改写。
 * 未登记的类型原样返回。
 */
export function normalizeChartType(type: string | undefined, registeredTypes: ReadonlyArray<string> = []): string | undefined {
  if (typeof type !== 'string' || registeredTypes.includes(type)) {
    return type;
  }
  const lowerType = type.toLowerCase();
  const matched = Object.values(ChartTypeEnum).find((chartType) => chartType.toLowerCase() === lowerType)
    || registeredTypes.find((chartType) => chartType.toLowerCase() === lowerType);
  return matched || type;
}

export enum EventNameEnum {
  xAxisChange = 'xAxisChange',
  sizeChange = 'sizeChange',
  coordinateChange = 'coordinateChange',
  dirtyAll = 'dirtyAll'
}

export const PI = Math.PI;
export const HALF_PI = PI / 2;
export const DEGREES = 180 / PI;
export const RADIANS = PI / 180;

/*  font */
export const FONT_SIZE_STR = 'fontSize';
export const FONT_WEIGHT_STR = 'fontWeight';
export const FONT_VARIANT_STR = 'fontVariant';
export const FONT_FAMILY_STR = 'fontFamily';
export const FONT_STYLE = 'fontStyle';
export const COLOR_STR = 'color';

export const FONT_STYLE_PROPERTIES = [
  FONT_SIZE_STR,
  FONT_WEIGHT_STR,
  FONT_VARIANT_STR,
  FONT_FAMILY_STR,
  FONT_STYLE,
  COLOR_STR,
];

export const DISPLAY_STR = 'display';
export const FLEX_DIRECTION = 'flexDirection';

export const FLEX_ROW = 'row';
export const FLEX_COLUMN = 'column';

/* background */
export const BACKGROUND_COLOR_STR = 'backgroundColor';
export const BACKGROUND_IMAGE_STR = 'backgroundImage';
export const BACKGROUND_SIZE_STR = 'backgroundSize';
export const BACKGROUND_POSITION_STR = 'backgroundPosition';
export const BACKGROUND_POSITION_X = 'backgroundPositionX';
export const BACKGROUND_POSITION_Y = 'backgroundPositionY';

/* background property */
export const BACKGROUND_STYLE_PROPERTIES = [
  BACKGROUND_COLOR_STR,
  BACKGROUND_IMAGE_STR,
  BACKGROUND_SIZE_STR,
  BACKGROUND_POSITION_STR,
  BACKGROUND_POSITION_X,
  BACKGROUND_POSITION_Y,
];

// border
export const BORDER_COLOR_STR = 'borderColor';
export const BORDER_WIDTH_STR = 'borderWidth';

// border property
export const BORDER_STYLE_PROPERTIES = [
  BORDER_COLOR_STR,
  BORDER_WIDTH_STR,
];

// align
export const TEXT_ALIGN_STR = 'textAlign';
export const VERTICAL_ALIGN_STR = 'verticalAlign';
export const TEXT_BASELINE_STR = 'textBaseline';
export const LINE_HEIGHT_STR = 'lineHeight';

// align property
export const ALIGN_STYLE_PROPERTIES = [
  TEXT_ALIGN_STR,
  VERTICAL_ALIGN_STR,
  TEXT_BASELINE_STR,
  LINE_HEIGHT_STR,
];

// size
export const WIDTH_STR = 'width';
export const HEIGHT_STR  = 'height';
export const MAX_WIDTH_STR  = 'maxWidth';
export const MAX_HEIGHT_STR  = 'maxHeight';
export const MIN_WIDTH_STR = 'minWidth';
export const MIN_HEIGHT_STR = 'minHeight';

// padding
export const PADDING_STR = 'padding';

export const PADDING_TOP_STR = 'paddingTop';
export const PADDING_RIGHT_STR = 'paddingRight';
export const PADDING_BOTTOM_STR = 'paddingBottom';
export const PADDING_LEFT_STR = 'paddingLeft';

// size property
export const SIZE_STYLE_PROPERTIES = [
  WIDTH_STR,
  MIN_WIDTH_STR,
  MAX_WIDTH_STR,
  HEIGHT_STR,
  MIN_HEIGHT_STR,
  MAX_HEIGHT_STR,
];

// padding property
export const PADDING_STYLE_PROPERTIES = [
  PADDING_TOP_STR,
  PADDING_RIGHT_STR,
  PADDING_BOTTOM_STR,
  PADDING_LEFT_STR,
  PADDING_STR,
];

// margin
export const MARGIN_LEFT_STR = 'marginLeft';

export const MARGIN_STYLE_PROPERTIES = [
  MARGIN_LEFT_STR,
];

// radius
export const BORDER_TOP_LEFT_RADIUS_STR = 'borderTopLeftRadius';
export const BORDER_TOP_RIGHT_RADIUS_STR = 'borderTopRightRadius';
export const BORDER_BOTTOM_LEFT_RADIUS_STR = 'borderBottomLeftRadius';
export const BORDER_BOTTOM_RIGHT_RADIUS_STR = 'borderBottomRightRadius';
export const BORDER_RADIUS_STR = 'borderRadius';

// border radius property
export const BORDER_RADIUS_PROPERTIES = [
  BORDER_TOP_LEFT_RADIUS_STR,
  BORDER_TOP_RIGHT_RADIUS_STR,
  BORDER_BOTTOM_LEFT_RADIUS_STR,
  BORDER_BOTTOM_RIGHT_RADIUS_STR,
  BORDER_RADIUS_STR,
];

// inheritable property
export const  INHERITABLE_PROPERTIES = [
  FONT_SIZE_STR,
  FONT_WEIGHT_STR,
  FONT_VARIANT_STR,
  FONT_FAMILY_STR,
  FONT_STYLE,
  TEXT_ALIGN_STR,
  VERTICAL_ALIGN_STR,
  TEXT_BASELINE_STR,
  LINE_HEIGHT_STR,
  COLOR_STR,
];

export const OPACITY_STR = 'opacity';

// shadow
export const H_SHADOW_STR = 'hShadow';
export const V_SHADOW_STR = 'vShadow';
export const SHADOW_BLUR_STR = 'blur';
export const SHADOW_SPREAD_STR = 'spread';
export const SHADOW_COLOR_STR = 'color';

export const BOX_SHADOW_STR = 'boxShadow';

export const WHITE_SPACE_STR = 'whiteSpace';

export const TEXT_OVERFLOW_STR = 'textOverflow';

export const NOWRAP_STR = 'nowrap';
export const ELLIPSIS_STR = 'ellipsis';

export enum WhiteSpace {
  Nowrap = 'nowrap',
}

export enum TextOverflow {
  Ellipsis = 'ellipsis',
}

// shadow property
export const SHADOW_PROPERTIES = [
  H_SHADOW_STR,
  V_SHADOW_STR,
  SHADOW_BLUR_STR,
  SHADOW_SPREAD_STR,
];

// all property
export const ALL_SUPPORT_PROPERTIES = [
  ...FONT_STYLE_PROPERTIES,
  ...BACKGROUND_STYLE_PROPERTIES,
  ...ALIGN_STYLE_PROPERTIES,
  ...BORDER_STYLE_PROPERTIES,
  ...SIZE_STYLE_PROPERTIES,
  ...PADDING_STYLE_PROPERTIES,
  ...MARGIN_STYLE_PROPERTIES,
  DISPLAY_STR,
  FLEX_DIRECTION,
  OPACITY_STR,
  BOX_SHADOW_STR,
  ...BORDER_RADIUS_PROPERTIES,
  ...SHADOW_PROPERTIES,
  WHITE_SPACE_STR,
  TEXT_OVERFLOW_STR,
];

export const INHERIT_STYLE_STR = 'inheritStyle';
export const STYLE_STR = 'style';

export const SELECTED_STYLE_STR = 'selectedStyle';
export const INHERIT_SELECTED_STYLE_STR = 'inheritSelectedStyle';

export const HOVER_STYLE_STR = 'hoverStyle';
export const INHERIT_HOVER_STYLE_STR = 'inheritHoverStyle';

export const COMPUTED_STYLE_STR = 'computedStyle';

export const IS_FLEX_STR = 'isFlex';

export const CANVAS_SIZE_STR = 'canvasSize';

export const SHADOW_INST_STR = 'inst';

// node style status
export enum NodeStyleStatus {
  Hover = 'Hover',
  Selected = 'Selected',
  Normal = 'Normal',
}

export enum AlignItems {
  stretch = 'stretch',
  center = 'center',
  flexStart = 'flex-start',
  flexEnd = 'flex-end',
}

// eslint-disable-next-line no-unused-vars
export const enum BubblePosition {
  // eslint-disable-next-line no-unused-vars
  TOP_RIGHT = 'TOP_RIGHT',
  // eslint-disable-next-line no-unused-vars
  TOP_LEFT = 'TOP_LEFT',
  // eslint-disable-next-line no-unused-vars
  BUTTON_LEFT = 'BUTTON_LEFT',
  // eslint-disable-next-line no-unused-vars
  BUTTON_RIGHT = 'BUTTON_RIGHT',
}
