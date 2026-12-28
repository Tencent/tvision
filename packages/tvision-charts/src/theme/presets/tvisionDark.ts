
/**
 * 预设主题-TVision深色主题
 */
import { TVISION_DARK_THEME } from '../../utils/constant';
import {
  AXIS_GRID_COLOR,
  AXIS_POINTER_LINE_COLOR,
  AXIS_POINTER_LINE_WIDTH,
  AXIS_POINTER_SHADOW_COLOR,
  AXIS_X_BORDER_COLOR,
  AXIS_X_LABEL_COLOR,
  AXIS_X_TITLE_COLOR,
  AXIS_Y_BORDER_COLOR,
  AXIS_Y_LABEL_COLOR,
  AXIS_Y_TITLE_COLOR,
  CHART_FONT_FAMILY,
  CHART_GAUGE_BAR_BACKGROUND,
  LABEL_BORDER_COLOR,
  LABEL_COLOR,
  COLOR_NEUTRAL_8,
  MARKLINE_LABEL_COLOR,
  MARKLINE_WIDTH,
  LABEL_FONT_SIZE,
  LABEL_LINEHEIGHT,
  LEGEND_COLOR,
  LEGEND_COLOR_INACTIVE,
  COLOR_SERIE_1,
  COLOR_SERIE_2,
  COLOR_SERIE_3,
  COLOR_SERIE_4,
  COLOR_SERIE_5,
  COLOR_SERIE_6,
  COLOR_SERIE_7,
  COLOR_SERIE_8,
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
  VALUE_BIG_COLOR,
  VALUE_BIG_FONT_SIZE,
  CHART_RADAR_LINE_WIDTH,
  TOOLTIP_TITLE_COLOR,
  TOOLTIP_TEXT_NUMBER_COLOR,
  CHART_TITLE_COLOR,
  CHART_FUNNEL_CONVERSION_LABEL_COLOR,
  CHART_FUNNEL_CONVERSION_LABELLINE_COLOR,
  TOOLTIP_TEXT_MARGIN,
  LABEL_LINE_COLOR,
} from 'tvision-token/esm/dark';
import { LegendOption } from '../../export/legend';
import { Axis } from '../../export/axis';
import { get, isNum } from '../../utils/commonUtil';
import { getDefaultTooltipFormatter, getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';
import { getTooltipFormatterData } from '../../option/base';
import { formatterAddDefaultTag } from '../../utils/fun-tag';

const getRadarOption = () => ({
  // 圆角大小
  radius: '32%',
  // label配置
  name: {
    textStyle: {
      // 颜色
      color: LABEL_COLOR,
      // 字体大小
      fontSize: LABEL_FONT_SIZE,
      // 行高
      lineHeight: LABEL_LINEHEIGHT,
    },
  },
  // 分隔线
  splitLine: {
    lineStyle: {
      // 线宽
      width: 1,
      // 颜色
      color: AXIS_GRID_COLOR,
    },
  },
  // 分隔带
  splitArea: {
    // 是否可见
    show: false,
    // 填充样式
    areaStyle: {
      // 不能使用透明颜色
      color: ['#242424', '#282828'],
    },
  },
  axisLine: {
    lineStyle: {
      // 颜色
      color: AXIS_GRID_COLOR,
    },
  },
  /**
   * 雷达图线条样式控制
   */
  lineStyle: {
    width: CHART_RADAR_LINE_WIDTH,
  },
});

/** 图表色盘颜色列表 */
type ColorOption = string[];

const getDefaultColors = (): ColorOption => [
  COLOR_SERIE_1, COLOR_SERIE_2, COLOR_SERIE_3, COLOR_SERIE_4,
  COLOR_SERIE_5, COLOR_SERIE_6, COLOR_SERIE_7, COLOR_SERIE_8,
];

/** 浅色主题的tooltip formatter */
export const getDefaultDarkTooltipFormatter = getDefaultTooltipFormatter.bind(null, {
  titleColor: TOOLTIP_TITLE_COLOR,
  textColor: TOOLTIP_TEXT_COLOR,
  valueColor: TOOLTIP_TEXT_NUMBER_COLOR,
});
/**
 * tooltip的css样式
 * @returns
 */
const getDefaultTooltip = () => ({
  styles: {
    // 背景色
    backgroundColor: TOOLTIP_BACKGROUND_COLOR,
    // 阴影
    boxShadow: TOOLTIP_SHADOW,
    // 边框的宽度
    borderWidth: `${TOOLTIP_BORDER_WIDTH}px`,
    // 边框的颜色
    borderColor: `${TOOLTIP_BORDER_COLOR}`,
    // 边框圆角
    borderRadius: `${TOOLTIP_BORDER_RADIUS}px`,
    // 字体颜色
    color: `${TOOLTIP_TEXT_COLOR}`,
    // 字体
    font: `${TOOLTIP_TEXT_FONT_SIZE}px/${TOOLTIP_TEXT_LINEHEIGHT}px ${CHART_FONT_FAMILY}`,
    padding: `${TOOLTIP_PADDING_TOP}px ${TOOLTIP_PADDING_RIGHT}px ${TOOLTIP_PADDING_BOTTOM}px ${TOOLTIP_PADDING_LEFT}px`,
    display: 'block',
  },
  axisPointer: {
    shadowStyle: {
      opacity: 0.5,
      color: `${AXIS_POINTER_SHADOW_COLOR}`,
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
    },
    // 线条的配置
    lineStyle: {
      // 透明度
      opacity: 1,
      // 颜色
      color: `${AXIS_POINTER_LINE_COLOR}`,
      // 阴影的模糊范围
      shadowBlur: 0,
      //  阴影在x方向偏移
      shadowOffsetX: 0,
      // 阴影在y方向的偏移
      shadowOffsetY: 0,
      width: AXIS_POINTER_LINE_WIDTH,
    },
  },
  formatter: formatterAddDefaultTag(params => getDefaultDarkTooltipFormatter(getTooltipFormatterData(params))),
});

const getDefaultAxis = (isXAxis = false) => ({
  // 是否可见
  show: true,
  // 轴的类型
  type: (isXAxis ? 'category' : 'value') as Axis['type'],
  title: {
    textStyle: {
      color: isXAxis ? AXIS_X_TITLE_COLOR : AXIS_Y_TITLE_COLOR,
    },
  },
  // 分隔线
  axisLine: {
    // 线条配置
    lineStyle: {
      // 颜色
      color: isXAxis ? AXIS_X_BORDER_COLOR : AXIS_Y_BORDER_COLOR,
      // 线宽
      width: 1,
      type: 'solid' as Axis['axisLine']['lineStyle']['type'],
    },
  },
  // 刻度配置
  axisTick: {
    // 刻度线条配置
    lineStyle: {
      // 颜色
      color: isXAxis ? AXIS_X_BORDER_COLOR : AXIS_Y_BORDER_COLOR,
      // 刻度的线宽
      width: 1,
    },
  },
  axisLabel: {
    // label的颜色
    color: isXAxis ? AXIS_X_LABEL_COLOR : AXIS_Y_LABEL_COLOR,
  },
  // 分隔线配置
  splitLine: {
    // 分隔线样式
    lineStyle: {
      // 颜色
      color: [AXIS_GRID_COLOR],
      type: 'solid' as Axis['axisLine']['lineStyle']['type'],
    },
  },
});

/**
 * 获取legend的默认配置
 * @returns
 */
const getDefaultLegend = () => ({
  // icon类型
  icon: 'rect' as LegendOption['icon'],
  inactiveColor: LEGEND_COLOR_INACTIVE,
  // label的样式
  textStyle: {
    // 颜色
    color: LEGEND_COLOR,
  },
});

/**
 * 获取暗黑主题配置
 */
export const tvisionDarkTheme = {
  name: TVISION_DARK_THEME,
  options: {
    // title配置
    title: {
      // label的样式
      textStyle: {
        // 颜色
        color: CHART_TITLE_COLOR,
      },
    },
    // 颜色板
    color: getDefaultColors(),
    // 拓扑图节点与链路文字
    node: {
      textStyle: { color: CHART_TITLE_COLOR },
    },
    link: {
      textStyle: { color: LABEL_COLOR },
    },
    tooltip: getDefaultTooltip(),
    markLine: {
      lineStyle: {
        normal: {
          // markLine 渲染未使用 lineStyle.normal.opacity，需将透明度放在颜色里
          color: COLOR_NEUTRAL_8,
          width: MARKLINE_WIDTH,
          type: 'dashed',
        },
      },
      bubble: {
        fontColor: MARKLINE_LABEL_COLOR,
      },
    },
    // x轴配置
    xAxis: getDefaultAxis(true),
    // y轴配置
    yAxis: getDefaultAxis(),
    // 图例配置
    legend: getDefaultLegend(),
    series: {
      label: {
        // 字体大小
        fontSize: LABEL_FONT_SIZE,
        // 行高
        lineHeight: LABEL_LINEHEIGHT,
        // 颜色
        color: LABEL_COLOR,
        // 边框颜色
        textBorderColor: LABEL_BORDER_COLOR,
      },
    },
    chartSeries: {
      // 仪表盘配置
      gauge: {
        background: CHART_GAUGE_BAR_BACKGROUND,
        axisLabel: {
          // label颜色
          color: LABEL_COLOR,
        },
        // title配置
        title: { color: LABEL_COLOR },
      },
      // 水球图配置
      liquidFill: {
        label: {
          formatters: {
            normal(param) {
              const value = isNum(param[0]) ? param[0] : param[0].value;
              return [
                // param 克隆自option.series[0].data
                {
                  text: `${value * 100}%`,
                  font: `${VALUE_BIG_FONT_SIZE}px/${VALUE_BIG_FONT_SIZE}px`,
                  color: VALUE_BIG_COLOR,
                },
              ];
            },
          },
        },
      },
      funnel: {
        conversion: {
          // label配置
          label: {
            color: CHART_FUNNEL_CONVERSION_LABEL_COLOR,
          },
          // label连线的配置
          labelLine: {
            // 线条样式
            lineStyle: {
              // 颜色
              color: CHART_FUNNEL_CONVERSION_LABELLINE_COLOR,
            },
          },
        },
      },
      // 饼图配置
      pie: {
        label: {
          formatters: {
            normal(param) {
              return [
                {
                  text: `${param.percent}%`,
                  font: `${LABEL_FONT_SIZE}px/${LABEL_LINEHEIGHT}px`,
                  color: LABEL_COLOR,
                },
              ];
            },
          },
        },
        labelLine: {
          normal: {
            lineStyle: {
              color: LABEL_LINE_COLOR,
            },
          },
        },
      },
    },
    customs: {
      radar: {
        radar: getRadarOption(),
        tooltip: {
          formatter(params) {
            const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'radar') || [];
            if (!legalSeries.length) return '';
            return getDefaultDarkTooltipFormatter({
              header: `${legalSeries[0].marker}${legalSeries[0].seriesName}`,
              list: legalSeries.map(param => [
                param.name,
                param.value,
              ]),
            });
          },
        },
      },
      hbar: {
        xAxis: {
          axisLine: {
            lineStyle: {
              color: AXIS_GRID_COLOR,
            },
          },
          axisLabel: {
            color: AXIS_Y_LABEL_COLOR,
          },
        },
        yAxis: {
          axisLabel: {
            color: AXIS_X_LABEL_COLOR,
          },
        },
        tooltip: {
          formatter(params) {
            const legalSeries = params?.filter?.(({ seriesType }) => seriesType.toLowerCase() === 'hbar') || [];
            if (legalSeries.length !== 1) return '';
            const [param] = legalSeries;
            return getDefaultDarkTooltipFormatter({
              header: param.seriesName,
              list: param.name.map((name: string, index: number) => {
                const value = param.value[index];
                let maxValue = param.maxValues[index];
                if (param.values.length === 1 && isNum(param.values[0]) && maxValue === '') {
                  maxValue = param.values[0];
                }
                if (value > maxValue || +maxValue === 0) {
                  return [
                    param.marker[index],
                    name,
                    `${value}${param.unit ? ` ${param.unit}` : ''}`,
                  ];
                }
                return [
                  param.marker[index],
                  name,
                  `${value}/${maxValue}${param.unit ? ` ${param.unit}` : ''}`,
                ];
              }),
            });
          },
        },
      },
      funnel: {
        tooltip: {
          formatter(params) {
            const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'funnel') || [];
            const [param] = legalSeries;
            const header = '';
            const list = [];
            const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`;
            list.push([
              param.marker,
              param.name,
              `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>`,
            ]);
            return getDefaultDarkTooltipFormatter({
              header,
              list,
            });
          },
        },
      },
      pie: {
        tooltip: {
          formatter(params) {
            const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'pie') || [];
            const [param] = legalSeries;
            let header = '';
            let list = [];
            if (get(param, 'merged')) {
              header = get(param, 'name', '');
              list = param.merged.map((data) => {
                const value = `${data.value}${data.percent ? ` (${data.percent}%)` : ''}`;
                return [
                  getDefaultTooltipMarker({
                    seriesType: 'pie',
                    color: data.color,
                  }),
                  data.name,
                  `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>`,
                ];
              });
            } else {
              const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`;
              list.push([
                param.marker,
                param.name,
                `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>`,
              ]);
            }
            return getDefaultDarkTooltipFormatter({
              header,
              list,
            });
          },
        },
      },
    },
  },
};


