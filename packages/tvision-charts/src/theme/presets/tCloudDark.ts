// 预设主题-云监控深色主题

import {
  AXIS_GRID_COLOR,
  LABEL_BORDER_COLOR,
  LABEL_COLOR,
  LABEL_FONT_SIZE,
  LABEL_LINEHEIGHT,
} from 'tvision-token/esm/dark';
import { assign, isNum } from '../../utils/commonUtil';
import { SOLID, NONE, DARK_THEME } from '../../utils/constant';
import { getDefaultColors, getDefaultOption, getDefaultTCloudFormatter } from '../default';
import { ThemeOption } from '../manager';
import { formatterAddDefaultTag } from '../../utils/fun-tag';

const getDarkMarkLine = () => ({
  symbol: NONE,
  // markline样式
  lineStyle: {
    normal: {
      // 线颜色
      color: '#5C7699',
      // 线宽
      width: 1,
      type: SOLID,
      // 透明度
      opacity: 1,
    },
  },
  // 气泡配置
  bubble: {
    // 边框颜色
    strokeStyle: '#373E52',
    // 填充颜色
    fillStyle: '#373E52',
    // 文字颜色
    fontColor: ' #ffffff',
  },
});


const getTCloudDarkOptions = (): ThemeOption => ({
  // 节点文字颜色（对齐 v2 c7425648「topo图dark主题适配」：dark 主题下节点 label
  // 默认黑色不可读，统一改为 90% 白）
  node: {
    textStyle: {
      color: 'rgba(255, 255, 255, 0.90)',
    },
    // 节点填充色（对齐 v2 3e2170a9：深色主题下不再是白色）
    style: {
      fillColor: 'rgb(67, 69, 73)',
    },
  },
  // 链路 label 文字颜色（对齐 v2 64d3aeae「另外一套深色皮肤也设置默认label样式」：
  // 与 cloud3.dark 保持一致，dark 主题下链路文字默认黑不可读）
  link: {
    textStyle: {
      color: 'rgba(255, 255, 255, 0.90)',
    },
  },
  // 标题配置
  title: {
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
  color: getDefaultColors(),
  // 饼图无数据时的占位色（对齐 v2 9cdf05c9）
  noDataColor: '#2C2C2C',
  // y轴配置
  yAxis: {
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
    // label配置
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
    // 文本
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
    // 文本颜色
    color: '#81868C',
    textStyle: {
      // 文本颜色
      color: '#81868C',
    },
    iconTextGap: 4,
    itemGap: 14,
  },
  // tooltip配置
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
  },
  markLine: getDarkMarkLine(),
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
      // TODO: 云监控主题之前没有支持雷达图的暗色模式，这里用的是tv部分
      radar: {
        // 雷达图版配置
        radius: '40%',
        // 分隔带配置
        splitArea: {
          // 是否展示
          show: true,
          areaStyle: {
            color: ['#242424', '#282828'],
          },
        },
        lineStyle: {
          width: 1,
        },
        name: {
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
      tooltip: {
        formatter(params) {
          return getDefaultTCloudFormatter({ params, isDark: true });
        },
      },
    },
  },
});

export const tcloudDarkTheme = {
  name: DARK_THEME,
  options: assign(getDefaultOption(), getTCloudDarkOptions()),
};
