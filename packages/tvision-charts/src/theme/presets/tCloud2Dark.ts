// 预设主题-云控制台深色主题

import {
  AXIS_GRID_COLOR,
  LABEL_BORDER_COLOR,
  LABEL_COLOR,
  LABEL_FONT_SIZE,
  LABEL_LINEHEIGHT,
} from 'tvision-token/esm/dark';
import { assign, isNum } from '../../utils/commonUtil';
import { SOLID, NONE, T_CLOUD_DARK_THEME } from '../../utils/constant';
import { getDefaultOption, getDefaultTCloudFormatter } from '../default';
import { ThemeOption } from '../manager';
import { formatterAddDefaultTag } from '../../utils/fun-tag';

const getCloud2DarkColors = () => [
  '#3A95FF',
  '#30E0A1',
  '#FFDD77',
  '#8066FF',
  '#00E9EA',
  '#FC5A5A',
  '#FF9245',
  '#9CE266',
  '#FF52A8',
  '#A768E6',
];

const getDarkMarkLine = () => ({
  symbol: NONE,
  lineStyle: {
    normal: {
      color: '#5C7699',
      width: 1,
      type: SOLID,
      opacity: 1,
    },
  },
  bubble: {
    strokeStyle: '#373E52',
    fillStyle: '#373E52',
    fontColor: ' #ffffff',
  },
  axisLine: {
    show: true,
    // 刻度线阈值（比例）和每个区间的颜色，不传则默认绿色
    lineStyle: {
      color: ['#3A95FF', '#FC5A5A', '#FF9245', '#30E0A1'],
    },
    width: '4%', // 刻度线宽度，支持百分比字符串或数字
    gapWidth: '2%', // 刻度线与扇形间的间隔，支持百分比字符串或数字
  },
});

const getTCloudGauge = () => ({
  background: '#262A38',
  axisLine: {
    show: true,
    // 刻度线阈值（比例）和每个区间的颜色，不传则默认绿色
    lineStyle: {
      color: ['#3A95FF', '#FC5A5A', '#FF9245', '#30E0A1'],
    },
    width: '4%', // 刻度线宽度，支持百分比字符串或数字
    gapWidth: '2%', // 刻度线与扇形间的间隔，支持百分比字符串或数字
  },
});

const getTCloudMap = () => ({
  backgroundColor: '#292E3D',
  itemStyle: {
    // 边框宽度
    borderWidth: 1,
    // 边框颜色
    borderColor: 'rgba(255,255,255,0.15)',
    // 填充颜色
    areaColor: '#292E3D',
    // 边框类型
    borderType: 'solid',
  },
});

const getVisualMapOption = () => ({
  // 是否展示
  show: false,
  // 文本配置
  textStyle: {
    // 文本颜色
    color: '#ffffff',
  },
});

const getTCloud2DarkOptions = (): ThemeOption => ({
  // 标题配置
  title: {
    // 文本样式
    textStyle: {
      color: '#FFF',
    },
  },
  grid: {
    top: 0,
    bottom: 10,
    left: 10,
    right: 10,
  },
  // 调色板
  color: getCloud2DarkColors(),
  yAxis: {
    // 轴线配置
    axisLine: {
      show: false,
      lineStyle: {
        color: '#262E38',
      },
    },
    // 刻度线配置
    axisTick: {
      show: false,
      inside: true,
      lineStyle: {
        color: '#262E38',
      },
    },
    // 文本配置
    axisLabel: {
      inside: true,
      color: '#81868C',
      margin: 0,
    },
    // 分隔线配置
    splitLine: {
      lineStyle: {
        color: ['#262E38'],
      },
    },
  },
  // x轴配置
  xAxis: {
    boundaryGap: false,
    // 轴线配置
    axisLine: {
      lineStyle: {
        color: '#262E38',
      },
    },
    // 刻度线配置
    axisTick: {
      lineStyle: {
        color: '#262E38',
      },
    },
    axisLabel: {
      color: '#81868C',
    },
    // 分隔线配置
    splitLine: {
      lineStyle: {
        color: ['#262E38'],
      },
    },
  },
  // 图例配置
  legend: {
    color: '#81868C',
    textStyle: {
      color: '#81868C',
    },
    iconTextGap: 4,
    itemGap: 14,
  },
  // toolitp配置
  tooltip: {
    styles: {
      backgroundColor: '#373E52',
      color: '#fff',
      font: '14px/24px "sans-serif"',
      border: 'solid 1px #252F3D',
    },
    axisPointer: {
      lineStyle: {
        color: '#5C7699',
      },
    },
    formatter: formatterAddDefaultTag(params => getDefaultTCloudFormatter({ params, isDark: true })),
  },
  series: {
    markLine: getDarkMarkLine(),
    label: {
      fontSize: LABEL_FONT_SIZE,
      lineHeight: LABEL_LINEHEIGHT,
      color: LABEL_COLOR,
      textBorderColor: LABEL_BORDER_COLOR,
    },
    ...getTCloudGauge(),
    ...getTCloudMap(),
  },
  markLine: getDarkMarkLine(),
  visualMap: getVisualMapOption(),
  chartSeries: {
    bar: {
      barWidth: '70%',
      barGap: 10,
    },
    line: {
      lineStyle: {
        width: 2,
      },
    },
    liquidFill: {
      label: {
        formatters: {
          normal(param) {
            const value = isNum(param[0]) ? param[0] : param[0].value;
            return [
              { text: `${value * 100}%`, font: '35px', color: '#ffffff' },
            ];
          },
        },
      },
    },
  },
  customs: {
    radar: {
      radar: {
        // 雷达图配置
        radius: '40%',
        // 分隔带配置
        splitArea: {
          show: true,
          areaStyle: {
            color: ['#242424', '#282828'],
          },
        },
        // 线的样式
        lineStyle: {
          width: 1,
        },
        name: {
          // 文本样式
          textStyle: {
            color: LABEL_COLOR,
            fontSize: LABEL_FONT_SIZE,
            lineHeight: LABEL_LINEHEIGHT,
          },
        },
        // 分隔线配置
        splitLine: {
          lineStyle: {
            width: 1,
            color: AXIS_GRID_COLOR,
          },
        },
        // 轴线配置
        axisLine: {
          lineStyle: {
            color: AXIS_GRID_COLOR,
          },
        },
      },
      // tooltiip配置
      tooltip: {
        formatter(params) {
          return getDefaultTCloudFormatter({ params, isDark: true });
        },
      },
    },
  },
});

export const tcloud2DarkTheme = {
  name: T_CLOUD_DARK_THEME,
  options: assign(getDefaultOption(), getTCloud2DarkOptions()),
};
