/**
 * 图表基础配置
 */
import {
  DEFAULT_FONT_FAMILY,
} from '../utils/constant';
import { Axis } from '../export/axis';
import { Grid } from '../export/grid';
import { TooltipOption } from '../export/tooltip';
import {
  AXIS_GRID_COLOR,
  AXIS_LABEL_FONT_SIZE,
  AXIS_POINTER_LINE_COLOR,
  AXIS_POINTER_LINE_WIDTH,
  AXIS_POINTER_SHADOW_COLOR,
  AXIS_TICK_LENGTH,
  AXIS_TITLE_FONT_SIZE,
  AXIS_X_BORDER_COLOR,
  AXIS_X_LABEL_COLOR,
  AXIS_X_LABEL_MARGIN,
  AXIS_X_TITLE_MARGIN,
  AXIS_Y_BORDER_COLOR,
  AXIS_Y_LABEL_COLOR,
  AXIS_Y_LABEL_MARGIN,
  AXIS_Y_TITLE_MARGIN,
  CHART_CONTAINER_PADDING_BOTTOM,
  CHART_CONTAINER_PADDING_LEFT,
  CHART_CONTAINER_PADDING_RIGHT,
  CHART_CONTAINER_PADDING_TOP,
  CHART_FONT_FAMILY,
  CHART_TITLE_COLOR,
  CHART_TITLE_FONT_SIZE,
  LABEL_BORDER_COLOR,
  LABEL_COLOR,
  LABEL_FONT_SIZE,
  LABEL_LINEHEIGHT,
  LEGEND_COLOR,
  LEGEND_COLOR_INACTIVE,
  LEGEND_ITEM_MARGIN_HORIZONTAL,
  LEGEND_TEXT_MARGIN,
  COLOR_SERIE_QUEUE,
  TOOLTIP_BACKGROUND_COLOR,
  TOOLTIP_BORDER_COLOR,
  TOOLTIP_BORDER_RADIUS,
  TOOLTIP_BORDER_WIDTH,
  TOOLTIP_PADDING_BOTTOM,
  TOOLTIP_PADDING_LEFT,
  TOOLTIP_PADDING_RIGHT,
  TOOLTIP_PADDING_TOP,
  TOOLTIP_SHADOW,
  TOOLTIP_TEXT_COLOR,
  TOOLTIP_TEXT_FONT_SIZE,
  TOOLTIP_TEXT_LINEHEIGHT,
  TOOLTIP_TEXT_MARGIN,
  AXIS_Y_TITLE_COLOR,
  AXIS_X_TITLE_COLOR,
  LEGEND_MARGIN_VERTICAL,
} from 'tvision-token';
import { LegendOption } from '../export/legend';
import { getDefaultLightTooltipFormatter } from '../component/tooltip/tooltipFormatter';
import { TextStyle } from '../export/common';


/** 图表色盘颜色列表 */
type ColorOption = string[];

const getDefaultColors = (): ColorOption => [...COLOR_SERIE_QUEUE];

/** 整理formatter的数据 */
export const getTooltipFormatterData = (params) => {
  // 支持 tooltip 的图表类型
  const SERIES_WITH_TOOLTIP = [
    'pie',      // 饼图
    'line',     // 折线图
    'bar',      // 柱状图
    'heatMap',  // 热力图
    'flame',    // 火焰图
    'map',      // 地图
    'funnel',   // 地图
    'swimLane', // 泳道图（待优化）
    'wordcloud', // 词云
    'scatter',  // 散点图
  ];
  const legalSeries = params?.filter?.(({ seriesType }) => SERIES_WITH_TOOLTIP.includes(seriesType)) || [];
  let header = '';
  let list = [];
  if (!legalSeries.length) return '';
  if (legalSeries.length === 1) {
    const [param] = legalSeries;
    if (Array.isArray(param.name)) {
      header = param.seriesName;
      list = param.name.map((name, index) => [
        param.marker[index],
        name,
        `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${param.value[index]}<span>`,
      ]);
    } else {
      const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`;
      list.push([
        param.marker,
        param.name,
        `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>`,
      ]);
    }
  } else {
    const [firstParam] = legalSeries;
    header = firstParam.name;
    list = legalSeries.map((param) => {
      const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`;
      return [
        param.marker,
        param.seriesName,
        `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>`,
      ];
    });
  }
  return {
    header,
    list,
  };
};

/**
 * 获取tooltip ccs样式
 * @returns
 */
const getDefaultTooltip = (): TooltipOption => ({
  show: true,
  styles: {
    // 背景色
    backgroundColor: TOOLTIP_BACKGROUND_COLOR,
    // 阴影
    boxShadow: TOOLTIP_SHADOW,
    // borderWidth: `${TOOLTIP_BORDER_WIDTH}px`,
    // borderColor: `${TOOLTIP_BORDER_COLOR}`,
    borderRadius: `${TOOLTIP_BORDER_RADIUS}px`,
    // 边框设置
    border: `${TOOLTIP_BORDER_WIDTH}px solid ${TOOLTIP_BORDER_COLOR}`,
    // 颜色
    color: `${TOOLTIP_TEXT_COLOR}`,
    // 字体
    font: `${TOOLTIP_TEXT_FONT_SIZE}px/${TOOLTIP_TEXT_LINEHEIGHT}px ${CHART_FONT_FAMILY}`,
    // padding
    padding: `${TOOLTIP_PADDING_TOP}px ${TOOLTIP_PADDING_RIGHT}px ${TOOLTIP_PADDING_BOTTOM}px ${TOOLTIP_PADDING_LEFT}px`,
    display: 'block',
  },
  axisPointer: {
    show: true,
    type: 'line',
    shadowStyle: {
      // 透明度
      opacity: 0.5,
      // 颜色
      color: `${AXIS_POINTER_SHADOW_COLOR}`,
      // 阴影模糊范围
      shadowBlur: 0,
      // 阴影x方向偏移
      shadowOffsetX: 0,
      // 阴影y方向偏移
      shadowOffsetY: 0,
    },
    // 线条样式
    lineStyle: {
      // 透明度
      opacity: 1,
      // 颜色
      color: `${AXIS_POINTER_LINE_COLOR}`,
      // 阴影
      shadowBlur: 0,
      // 阴影x方向的偏移
      shadowOffsetX: 0,
      // 阴影y方向的偏移
      shadowOffsetY: 0,
      // 线的宽度
      width: AXIS_POINTER_LINE_WIDTH,
      type: 'dashed',
    },
  },
  formatter(params) {
    return getDefaultLightTooltipFormatter(getTooltipFormatterData(params));
  },
});

/**
 * 获取轴的默认配置
 * @param isXAxis
 * @returns
 */
const getDefaultAxis = (isXAxis = false): Axis => ({
  // 是否可见
  show: true,
  // 逆序
  inverse: false,
  // // 分隔数量
  // splitNumber: 5,
  boundaryGap: true,
  // 类型
  type: isXAxis ? 'category' : 'value',
  // 标题
  title: {
    // 位置
    position: 'end',
    // 文本样式
    textStyle: {
      // 颜色
      color: isXAxis ? AXIS_X_TITLE_COLOR : AXIS_Y_TITLE_COLOR,
      // 字体大小
      fontSize: AXIS_TITLE_FONT_SIZE,
      fontWeight: 'normal',
      fontStyle: 'normal',
      // 字体
      fontFamily: CHART_FONT_FAMILY,
      align: 'left',
    },
    gap: isXAxis ? AXIS_X_TITLE_MARGIN : AXIS_Y_TITLE_MARGIN,
    // 避免默认纵轴标题的顶部 padding 与图表主标题间距叠加。
    padding: [isXAxis ? 4 : 0, 0, 0, 0],
  },
  // 轴线配置
  axisLine: {
    // 是否可见
    show: isXAxis,
    // 线的样式
    lineStyle: {
      // 颜色
      color: isXAxis ? AXIS_X_BORDER_COLOR : AXIS_Y_BORDER_COLOR,
      // 线宽
      width: 1,
      type: 'solid',
    },
  },
  // 刻度
  axisTick: {
    show: isXAxis,
    // 刻度是否朝内
    inside: false,
    // 刻度线长度
    length: AXIS_TICK_LENGTH,
    lineStyle: {
      // 颜色
      color: isXAxis ? AXIS_X_BORDER_COLOR : AXIS_Y_BORDER_COLOR,
      // 线宽
      width: 1,
      // 线的类型
      type: 'solid',
    },
  },
  // label配置
  axisLabel: {
    // 是否可见
    show: true,
    // 是否展示在内部
    inside: false,
    // 颜色
    color: isXAxis ? AXIS_X_LABEL_COLOR : AXIS_Y_LABEL_COLOR,
    fontStyle: 'normal',
    fontWeight: 'normal',
    // 字体
    fontFamily: DEFAULT_FONT_FAMILY,
    // 字体大小
    fontSize: AXIS_LABEL_FONT_SIZE,
    margin: isXAxis ? AXIS_X_LABEL_MARGIN : AXIS_Y_LABEL_MARGIN,
  },
  splitLine: {
    show: !isXAxis,
    lineStyle: {
      // 颜色
      color: [AXIS_GRID_COLOR],
      // 线宽
      width: 1,
      // 线的类型
      type: 'solid',
    },
  },
});

/**
 * 获取legend默认配置
 * @returns
 */
const getDefaultLegend = (): LegendOption => ({
  // icon类型
  icon: 'rect',
  // 间隔
  itemGap: LEGEND_ITEM_MARGIN_HORIZONTAL,
  // icon和文本之间的间隔
  iconTextGap: LEGEND_TEXT_MARGIN,
  inactiveColor: LEGEND_COLOR_INACTIVE,
  // 文本配置
  textStyle: {
    // 颜色
    color: LEGEND_COLOR,
  },
  // padding
  padding: [LEGEND_MARGIN_VERTICAL, 0, 0, 0],
});

const getDefaultGrid = () => ({
  top: CHART_CONTAINER_PADDING_TOP,
  bottom: CHART_CONTAINER_PADDING_BOTTOM,
  left: CHART_CONTAINER_PADDING_LEFT,
  right: CHART_CONTAINER_PADDING_RIGHT,
  // containLabel: true, // NOTE: 没有用到这个配置？搜不到
});

const getDefaultSeries = () => ({
  label: {
    // 字体大小
    fontSize: LABEL_FONT_SIZE,
    lineHeight: LABEL_LINEHEIGHT,
    color: LABEL_COLOR,
    // textBorderWidth: LABEL_BORDER_WIDTH,
    textBorderColor: LABEL_BORDER_COLOR,
  },
});

export interface BaseOption {
  title: {
    show?: boolean;
    textStyle: TextStyle;
  };
  color: ColorOption;
  tooltip: TooltipOption; // 是否默认展示？
  xAxis: Axis;
  yAxis: Axis;
  grid: Grid;
  legend: LegendOption;
  series?: any;
}
type BaseOptionFn = () => BaseOption;

const getBaseOption: BaseOptionFn = () => ({
  title: {
    textStyle: {
      fontSize: CHART_TITLE_FONT_SIZE,
      color: CHART_TITLE_COLOR,
      fontFamily: CHART_FONT_FAMILY,
      fontStyle: 'normal',
      fontWeight: 'bold',
    },
  },
  color: getDefaultColors(),
  tooltip: getDefaultTooltip(),
  xAxis: getDefaultAxis(true),
  yAxis: getDefaultAxis(),
  grid: getDefaultGrid(),
  legend: getDefaultLegend(),
  series: getDefaultSeries(),
});

export {
  getBaseOption,
};
