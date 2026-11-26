// 预设主题-云监控主题

import { formatterAddDefaultTag } from '../../utils/fun-tag';
import { assign, isNum } from '../../utils/commonUtil';
import { DASHED, DEFAULT_THEME, NONE } from '../../utils/constant';
import { getDefaultOption, getDefaultColors, getDefaultTCloudFormatter } from '../default';
import { ThemeOption } from '../manager';

const FONT_FAMILY =  'Roboto,San Francisco,Helvetica Neue,Helvetica,Arial,PingFangSC-Light,Hiragina Sans GB,WenQuanYi Micro Hei,microsoft yahei ui,microsoft yahei,sans-serif';
/**
 * 公有云markline默认配置
 * @returns
 */
const getTCloudMarkLine = () => ({
  symbol: NONE,
  lineStyle: {
    normal: {
      // 线宽
      width: 1,
      // 透明度
      opacity: 1,
      // 虚线
      type: DASHED,
      color: '#BCC2C8',
    },
  },
  // 文字气泡样式
  bubble: {
    strokeStyle: '#F0F4F7',
    fillStyle: '#F0F4F7',
    fontColor: ' #000',
  },
});

/**
 * 公有云默认option配置
 * @returns
 */
const getTCloudOptions = (): ThemeOption => ({
  // padding
  grid: {
    top: 0,
    bottom: 10,
    left: 10,
    right: 10,
  },
  color: getDefaultColors(),
  // 饼图无数据时的占位色（对齐 v2 9cdf05c9）
  noDataColor: '#DCDCDC',
  // y轴配置
  yAxis: {
    // 轴样式
    axisLine: {
      show: false,
    },
    // 刻度样式
    axisTick: {
      show: false,
      inside: true,
    },
    // 轴文本样式
    axisLabel: {
      inside: true,
      color: '#888888',
      margin: 0,
    },
  },
  // x轴样式
  xAxis: {
    boundaryGap: false,
    axisLabel: {
      color: '#888',
    },
    // 横向网格样式
    splitLine: {
      show: true,
    },
  },
  // 图例
  legend: {
    textStyle: {
      color: '#000',
    },
    iconTextGap: 4,
    itemGap: 14,
  },
  tooltip: {
    styles: {
      backgroundColor: '#fff',
      font: `14px/24px ${FONT_FAMILY}`,
      color: '#000',
      border: 'solid 1px #ccc',
      boxShadow: '0px 4px 4px -2px rgba(208,208,208,0.7)',
    },
    formatter: formatterAddDefaultTag(params => getDefaultTCloudFormatter({ params, isDark: false })),
  },
  series: {
    markLine: getTCloudMarkLine(),
  },
  markLine: getTCloudMarkLine(),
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
      outline: {
        show: true,
        borderDistance: 10,
        itemStyle: {
          opacity: 1,
          borderWidth: 4,
          shadowBlur: 1,
        },
      },
      label: {
        formatters: {
          normal(param) {
            const value = isNum(param[0]) ? param[0] : param[0].value;
            return [
              { text: `${value * 100}%`, font: '35px', color: 'black' },
            ];
          },
        },
      },
    },
  },
  customs: {
    radar: {
      radar: {
        radius: '40%',
        name: {
          textStyle: {
            color: 'black',
          },
        },
        // 网格线样式
        splitLine: {
          lineStyle: {
            color: '#ccc',
          },
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: ['#F5F5F5', '#E6E6E6'],
          },
        },
        // 轴样式
        axisLine: {
          lineStyle: {
            color: '#ccc',
          },
        },
        lineStyle: {
          width: 1,
        },
      },
      tooltip: {
        formatter(params) {
          return getDefaultTCloudFormatter({ params, isDark: false });
        },
      },
    },
    hbar: {
      tooltip: {
        formatter(params) {
          return getDefaultTCloudFormatter({ params, isDark: false });
        },
      },
    },
  },
});

export const tcloudTheme = {
  name: DEFAULT_THEME,
  options: assign(getDefaultOption(), getTCloudOptions()),
};

