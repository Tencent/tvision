import {
  LEGEND_ICON_CIRCLE_HEIGHT,
  LEGEND_ICON_CIRCLE_WIDTH,
  LEGEND_ICON_RECT_HEIGHT,
  LEGEND_ICON_RECT_WIDTH,
  LEGEND_ICON_SQUARE_HEIGHT,
  LEGEND_ICON_SQUARE_WIDTH,
} from 'tvision-token';
import { LegendOption } from '../export/legend';
import { get, isNum } from '../utils/commonUtil';
import {
  CIRCLE,
  DASHED,
  DEFAULT_FONT_FAMILY,
  LIQUID_DEFAULT_COLOR,
} from '../utils/constant';
import { floatToString } from '../utils/numberSerie';

const getDefaultToolBoxOption = () => ({
  feature: {
    dataZoom: {
      title: {
        zoom: '区域缩放',
        back: '区域缩放还原',
      },
      // 图标配置
      iconStyle: {
        // 颜色
        color: '#0000ff',
        // 边框颜色
        borderColor: undefined,
        // 边框的宽度
        borderWidth: 1,
        // 阴影模糊范围
        shadowBlur: 0,
        // 阴影颜色
        shadowColor: undefined,
        // 阴影的x方向偏移
        shadowOffsetX: 0,
        // 阴影的y方向偏移
        shadowOffsetY: 0,
        // 透明度
        opacity: 1,
        // 对齐方式
        align: 'right',
      },
    },
  },
});

const getDefaultAxisOption = (type: 'category' | 'value') => ({
  // 是否可见
  show: true,
  // 类型
  type,
  // 轴是否逆序
  inverse: false,
  // // 分隔的数量
  // splitNumber: 5,
  // 轴线配置
  axisLine: {
    // 轴是否可见
    show: true,
    // 线的配置
    lineStyle: {
      // 颜色
      color: '#f2f2f2',
      // 线的宽度
      width: 1,
      // 线的类型
      type: 'solid',
    },
  },
  // 刻度配置
  axisTick: {
    // 是否可见
    show: true,
    // 刻度是否在内部
    inside: false,
    // 刻度长度
    length: 5,
    // 线的样式
    lineStyle: {
      // 颜色
      color: '#f2f2f2',
      // 线的宽度
      width: 1,
      // 线的样式
      type: 'solid',
    },
  },
  // label配置
  axisLabel: {
    // 是否可见
    show: true,
    // 是否在坐标轴内部
    inside: false,
    // 颜色
    color: '#000',
    // 文字样式
    fontStyle: 'normal',
    fontWeight: 'normal',
    fontFamily: DEFAULT_FONT_FAMILY,
    // 字体大小
    fontSize: '12',
    margin: 8,
  },
  // 分隔线配置
  splitLine: {
    // 是否就配置
    show: true,
    // 线条配置
    lineStyle: {
      // 颜色
      color: ['#f2f2f2'],
      // 线宽
      width: 1,
      // 线的样式
      type: 'solid',
    },
  },
});


const getDefaultTooltipOption = () => ({
  // tooltip是否显示
  show: true,
  // tooltip css样式
  styles: {
    // 背景色
    backgroundColor: 'rgba(50, 50, 50, 0.7)',
    // 边框宽度
    borderWidth: '0px',
    // 边框的颜色
    borderColor: '#333',
    // 边框的圆角尺寸
    borderRadius: '4px',
    color: '#fff',
    // 字体
    font: '14px/24px "sans-serif"',
    padding: '5px',
    // 边框阴影
    boxShadow: 'none',
    display: 'block',
  },
  axisPointer: {
    show: true,
    type: 'line',
    // 阴影配置
    shadowStyle: {
      // 透明度
      opacity: 0.5,
      // 颜色
      color: '#e5e5e5',
      // 阴影的模糊范围
      shadowBlur: 0,
      // 阴影在x方向偏移
      shadowOffsetX: 0,
      // 阴影在y方向的偏移
      shadowOffsetY: 0,
    },
    lineStyle: {
      // 透明度
      opacity: 1,
      // 颜色
      color: '#bbbbbb',
      // 阴影的模糊范围
      shadowBlur: 0,
      // 阴影在x方向偏移
      shadowOffsetX: 0,
      // 阴影在y方向的偏移
      shadowOffsetY: 0,
      // 宽度
      width: 2,
      // 线的类型
      type: 'solid',
    },
  },
});

const getDefaultMarkLineOption = () => ({
  symbol: CIRCLE,
  lineStyle: {
    normal: { color: '#e54545', width: 1, type: DASHED, opacity: 0.8 },
  },
});

const getDefaultSeriesOption = () => ({
  markLine: getDefaultMarkLineOption(),
});

const getDefaultOption = () => ({
  toolbox: getDefaultToolBoxOption(),
  xAxis: getDefaultAxisOption('category'),
  yAxis: getDefaultAxisOption('value'),
  tooltip: getDefaultTooltipOption(),
  series: getDefaultSeriesOption(),
  markLine: getDefaultMarkLineOption(),
});

const getDefaultColors = () => [
  '#529DFF',
  '#78BD6D',
  '#63CDD6',
  '#DBBA37',
  '#7269F0',
  '#37BF86',
  '#FF7F47',
  '#F54E4E',
  '#A463D6',
  '#DB4B8E',
];


const getLiquidFillOption = () => ({
  series: {
    // 半径
    radius: '40%',
    // 中心
    center: ['50%', '50%'],
    // 背景样式
    backgroundStyle: {
      // 边框的颜色
      borderColor: LIQUID_DEFAULT_COLOR,
      // 边框的宽度
      borderWidth: 4,
      // 阴影的颜色
      shadowColor: 'rgba(0, 0, 0, 0.4)',
      // 阴影的模糊范围
      shadowBlur: 20,
    },
    waveAnimation: true,
  },
});

const getDefaultTCloudFormatter = ({ params, isDark }) => {
  const fontColor = isDark ? '#fff' : '#000';
  const firstFontFamily = 'PingFangSC-Regular';
  const secondFontFamily = 'PingFangSC-Semibold';
  // console.log('[tooltip.formatter]', params);

  // 支持 tooltip 的图表类型
  const SERIES_WITH_TOOLTIP = [
    'pie',      // 饼图
    'line',     // 折线图
    'bar',      // 柱状图
    'radar',    // 雷达图
    'hbar',     // 磁盘分区图
    'heatMap',  // 热力图
    'flame',    // 火焰图
    'wordcloud', // 词云
    'wordcloudShape', // 形状词云
    'scatter',  // 散点图
  ];

  // tooltip 中带颜色的圆点
  const getTooltipDot = (color: string) => `
    <span style="display:inline-block;
      margin-right:10px;
      border-radius:10px;
      width:10px;
      height:10px;
      background-color:${color};"
    ></span>
  `;

  // tooltip 中一行 serie 的数据
  const buildTR = (
    label = '',
    value = '',
    hasDot = false, // 默认不展示小圆点
    dotColor = 'transparent', // 小圆点的颜色
    isSelected = false,
  ) => `
    <tr>
      <td>
        ${hasDot ? getTooltipDot(dotColor) : ''}
        <span style="color:${fontColor};font-family:${firstFontFamily};font-weight:${isSelected ? 'bold' : 'normal'};">
          ${label}
        </span>
      </td>
      <td>
      <span style="padding-left:1em;color:${fontColor};font-family:${secondFontFamily};font-weight:${isSelected ? 'bold' : 'normal'};">
          ${floatToString(value)}
        <span>
      </td>
    </tr>
  `;

  // tooltip 的头部描述
  const buildTipHeader = (label: string, hasDot = false, dotColor = 'transparent') => `
    <tr>
      <td colspan="2">
        ${hasDot ? getTooltipDot(dotColor) : ''}
        <span style="color:${fontColor};">${label}</span>
      </td>
    </tr>
  `;

  // tooltip 主要内容
  const getTipContent = () => {
    const legalSeries = params?.filter?.(({ seriesType }) => SERIES_WITH_TOOLTIP.includes(seriesType)) || [];
    let header = '';
    const content = legalSeries.map((param) => {
      switch (param.seriesType) {
        case 'line': {
          header = buildTipHeader(param.titleFormatter
            ? param.titleFormatter(param.axisValueLabel)
            : param.axisValueLabel);
          return buildTR(param.seriesName, param.value, true, param.color);
        }
        case 'bar': {
          header = buildTipHeader(param.axisValueLabel);
          return buildTR(param.seriesName, param.value, true, param.color, param.isSelected);
        }
        case 'pie': {
          // 是否为合并数据的集合
          header = buildTipHeader(get(param, 'seriesName', ''));
          if (get(param, 'merged')) {
            return param.merged.map(data => buildTR(data.name, `${data.value}(${data.percent}%)`, true, data.color)).join('');
          }
          return buildTR(param.name, `${param.value}(${param.percent}%)`, true, param.color);
        }
        case 'radar': {
          header = buildTipHeader(param.seriesName);
          return buildTR(param.label, param.value, true, param.color);
        }
        case 'hbar': {
          header = buildTipHeader(param.seriesName);
          return param.info.map(([color, name, value, max = '']) => {
            let maxValue = max;
            if (param.values.length === 1 && isNum(param.values[0]) && max === '') {
              maxValue = param.values[0];
            }
            if (value > maxValue || +maxValue === 0) {
              return buildTR(name, `${value} ${param.unit || ''}`, true, color);
            }
            return buildTR(name, `${value}/${maxValue} ${param.unit || ''}`, true, color);
          }).join('');
        }
        case 'heatMap': {
          header = buildTipHeader(param.axisValue, true, param.color);
          return buildTR('buckets', `${param.items[0].buckets[0]}-${param.items[0].buckets[1]}`) + buildTR('count', `${param.items[0].count}`);
        }
        case 'flame': {
          header = buildTipHeader(get(param, 'seriesName', ''));
          return buildTR(param.name, `${param.value} (${param.percent}%)`, true, param.actFillColor);
        }
        case 'wordcloud':
        case 'wordcloudShape': {
          header = buildTipHeader(get(param, 'seriesName', ''));
          return buildTR(param.name, param.value, true, param.color);
        }
        case 'scatter': {
          // 散点的 x、y 都是数值，标题用系列名，内容按 x/y 两行给出
          header = buildTipHeader(get(param, 'seriesName', ''), true, param.color);
          return buildTR('x', param.name) + buildTR('y', param.value);
        }
        default: {
          return undefined;
        }
      }
    }).join('');
    return `${header}${content}`;
  };
  const tip = getTipContent();
  return tip && `
    <table style="font-family:Roboto,San Francisco,Helvetica Neue,Helvetica,Arial,PingFangSC-Light,Hiragina Sans GB,WenQuanYi Micro Hei,microsoft yahei ui,microsoft yahei,sans-serif">
      <tbody>
        ${tip}
      </tbody>
    </table>
  `;
};

const getDefaultFlameTheme = (isDark = false) => ({
  // 矩形高度
  rectHeight: 20,
  // 开始的颜色
  startColor: '#FFF5E4',
  // 停止的颜色
  stopColor: '#FFFFFF',
  // 颜色
  color: isDark ? '#fff' : '#333',
  // 矩形的padding
  rectPadding: 1,
  // 动画的持续时间
  animationTime: 200,
  minRectTextShow: 14,
  // 字体大小
  textSize: 12,
  // 文字padding
  textPadding: 20,
  // 颜色数组
  defaultColors: ['#FFF8B8', '#FFE478', '#FBCA25', '#EBB105', '#EEA312', '#EF961D', '#EF8826', '#ED7B2F', '#EE6E3A', '#EC6245', '#E9574F', '#E34D59', '#C93043', '#B01531', '#960022'],
  coldColors: ['#A9E8CD', '#8AD9D6', '#74CDDC', '#5EC2E2', '#48B7E8', '#32ABEE', '#1CA0F4', '#0594FA', '#0586EF', '#0477E2', '#0468D7', '#0359CA', '#024ABE', '#023CB3', '#0026A1'],
});

const getWordcloudDefaultTheme = () => ({
  sizeRange: [12, 40] as [number, number],
  spiralDistance: 1,
  radianStep: 0.1,
  initialDistance: 0,
  animationTime: 200,
});


const getLegendItemOption = (icon: LegendOption['icon']) => {
  switch (icon) {
    case 'square':
      return {
        iconWidth: LEGEND_ICON_SQUARE_WIDTH,
        iconHeight: LEGEND_ICON_SQUARE_HEIGHT,
      };
    case 'round':
      return {
        iconWidth: LEGEND_ICON_CIRCLE_WIDTH,
        iconHeight: LEGEND_ICON_CIRCLE_HEIGHT,
      };
    default:
      return {
        iconWidth: LEGEND_ICON_RECT_WIDTH,
        iconHeight: LEGEND_ICON_RECT_HEIGHT,
      };
  }
};

export {
  getDefaultOption,
  getDefaultColors,
  getLiquidFillOption,
  getDefaultTCloudFormatter,
  getDefaultFlameTheme,
  getWordcloudDefaultTheme,
  getLegendItemOption,
};
