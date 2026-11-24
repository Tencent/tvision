// 预设主题-云控制台主题

import { formatterAddDefaultTag } from '../../utils/fun-tag';
import { assign, isNum } from '../../utils/commonUtil';
import { DASHED, NONE, T_CLOUD_THEME } from '../../utils/constant';
import { getDefaultOption, getDefaultTCloudFormatter } from '../default';
import { ThemeOption } from '../manager';

const FONT_FAMILY =  'Roboto,San Francisco,Helvetica Neue,Helvetica,Arial,PingFangSC-Light,Hiragina Sans GB,WenQuanYi Micro Hei,microsoft yahei ui,microsoft yahei,sans-serif';

const getCloud2Colors = () => [
  '#006EFF',
  '#29CC85',
  '#FFBB00',
  '#655CE6',
  '#1FC0CC',
  '#F54E4E',
  '#FF9C19',
  '#7DD936',
  '#E63984',
  '#9741D9',
];

const getTCloudMarkLine = () => ({
  symbol: NONE,
  // 线条样式
  lineStyle: {
    normal: {
      // 线宽
      width: 1,
      // 透明度
      opacity: 1,
      // 线的类型
      type: DASHED,
      // 颜色
      color: '#BCC2C8',
    },
  },
  bubble: {
    // 边框颜色
    strokeStyle: '#F0F4F7',
    // 填充颜色
    fillStyle: '#F0F4F7',
    // 文字颜色
    fontColor: ' #000',
  },
});

const getTCloudGauge = () => ({
  background: '#ebf4ff',
  axisLine: {
    show: true,
    // 刻度线阈值（比例）和每个区间的颜色，不传则默认绿色
    lineStyle: {
      color: ['#006EFF', '#F54E4E', '#FF9C19', '#29CC85'],
    },
    width: '4%', // 刻度线宽度，支持百分比字符串或数字
    gapWidth: '2%', // 刻度线与扇形间的间隔，支持百分比字符串或数字
  },
});

const getTCloudMap = () => ({
  backgroundColor: '#C6DAFF',
  itemStyle: {
    // 边框宽度
    borderWidth: 1,
    // 边框颜色
    borderColor: 'rgba(255,255,255,1)',
    // 填充颜色
    areaColor: '#C6DAFF',
    // 边框类型
    borderType: 'solid',
  },
});

const getVisualMapOption = () => ({
  show: false,
  textStyle: {
    // 字体颜色
    color: '#444444',
  },
});

const getTCloud2Options = (): ThemeOption => ({
  grid: {
    top: 0,
    bottom: 10,
    left: 10,
    right: 10,
  },
  color: getCloud2Colors(),
  // y轴配置
  yAxis: {
    axisLine: {
      show: false,
    },
    axisTick: {
      show: false,
      inside: true,
    },
    axisLabel: {
      inside: true,
      color: '#888888',
      margin: 0,
    },
  },
  // x轴配置
  xAxis: {
    axisLabel: {
      color: '#888',
    },
  },
  // 图例配置
  legend: {
    textStyle: {
      color: '#000',
    },
    iconTextGap: 4,
    itemGap: 14,
  },
  // tooltip配置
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
    ...getTCloudGauge(),
    ...getTCloudMap(),
  },
  markLine: getTCloudMarkLine(),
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
    // 水球图配置
    liquidFill: {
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
    hbar: {
      tooltip: {
        formatter(params) {
          return getDefaultTCloudFormatter({ params, isDark: false });
        },
      },
    },
    radar: {
      radar: {
        // 雷达图半径
        radius: '40%',
        name: {
          textStyle: {
            color: 'black',
          },
        },
        // 轴线配置
        axisLine: {
          lineStyle: {
            color: '#ccc',
          },
        },
        // 分隔线配置
        splitLine: {
          lineStyle: {
            color: '#ccc',
          },
        },
        // 分隔带配置
        splitArea: {
          show: true,
          areaStyle: {
            color: ['#F5F5F5', '#E6E6E6'],
          },
        },
        // 线样式
        lineStyle: {
          // 线宽
          width: 1,
        },
      },
      tooltip: {
        formatter(params) {
          return getDefaultTCloudFormatter({ params, isDark: false });
        },
      },
    },
  },
});

export const tcloud2Theme = {
  name: T_CLOUD_THEME,
  options: assign(getDefaultOption(), getTCloud2Options()),
};
