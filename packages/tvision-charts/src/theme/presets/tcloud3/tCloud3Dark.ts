// 预设主题-TCloud3 深色主题

import { formatterAddDefaultTag } from '../../../utils/fun-tag';
import { SOLID, NONE, T_CLOUD_DARK_THEME3 } from '../../../utils/constant';
import { assign } from '../../../utils/commonUtil';
import { getDefaultOption, getDefaultTCloudFormatter } from '../../default';
import { ThemeOption } from '../../manager';

// TCloud3 深色调色板
const getCloud3DarkColors = () => [
  '#1C67E5',
  '#55BECF',
  '#3BAB73',
  '#DBAC44',
  '#D97426',
  '#BD95E5',
  '#7B5ED0',
  '#C25685',
  '#8190AB',
  '#A2C30E',
];

const getDarkMarkLine = () => ({
  symbol: NONE,
  // 线条样式
  lineStyle: {
    // 历史背景：v2 提交 b142bb06 最初把标线样式写成扁平的 `lineStyle: { color, width, ... }`，
    // 而标线组件只从 `lineStyle.normal` 读样式（见 src/export/mark-line.ts 的 MarkLineOption），
    // 扁平写法会被整体忽略、退回默认红色虚线。v2 在后续提交 f1ad2d8e 里自己也改成了 normal 嵌套
    // —— 与这里一致。
    normal: {
      // 线的颜色
      color: '#5C7699',
      // 线宽
      width: 1,
      // 线的类型
      type: SOLID,
      // 透明度（v2 f1ad2d8e「修改markline的样式」：1 -> 0.5，让标线更淡）
      opacity: 0.5,
    },
  },
  bubble: {
    // 边框颜色
    strokeStyle: '#373E52',
    // 填充颜色
    fillStyle: '#373E52',
    // 文字颜色
    fontColor: ' #ffffff',
  },
  // 与 master 的 tCloud2Dark 一致：仪表盘刻度线配置历史上被合并在 markLine 里，此处沿用。
  // 颜色对齐 v2 be3ff283（换成 tcloud3 新调色板）、宽度 4% -> 1%、间隔 2% -> 1%
  axisLine: {
    show: true,
    // 刻度线阈值（比例）和每个区间的颜色，不传则默认绿色
    // （对齐 v2 8d1ebbe7：色序倒置为低值绿 -> 高值告警红的方向）
    lineStyle: {
      color: ['#3BAB73', '#DBAC44', '#D14B4B', '#1C67E5'],
    },
    width: '1%', // 刻度线宽度，支持百分比字符串或数字
    gapWidth: '1%', // 刻度线与扇形间的间隔，支持百分比字符串或数字
  },
});

// 仪表盘深色样式（对齐 v2 be3ff283：dark 主题此前没有任何 gauge 配置，本次新增）
const getTCloudGauge = () => ({
  // 仪表盘底环颜色
  background: '#262A38',
  axisLine: {
    show: true,
    // 刻度线阈值（比例）和每个区间的颜色，不传则默认绿色
    // （对齐 v2 8d1ebbe7：色序倒置为低值绿 -> 高值告警红的方向）
    lineStyle: {
      color: ['#3BAB73', '#DBAC44', '#D14B4B', '#1C67E5'],
    },
    width: '1%', // 刻度线宽度，支持百分比字符串或数字
    gapWidth: '1%', // 刻度线与扇形间的间隔，支持百分比字符串或数字
  },
});

const getTCloud3DarkOptions = (): ThemeOption => ({
  // 标题配置
  title: {
    // 文本样式
    textStyle: {
      color: 'rgba(255, 255, 255, 0.5)',
    },
  },
  // 调色板
  color: getCloud3DarkColors(),
  // 饼图无数据时的占位色（对齐 v2 9cdf05c9）
  noDataColor: '#2C2C2C',
  // 节点文字颜色（对齐 v2 c7425648「topo图dark主题适配」）：dark 主题下节点 label
  // 默认黑色不可读，统一改为 90% 白
  node: {
    textStyle: {
      color: 'rgba(255, 255, 255, 0.90)',
    },
    // 节点主题色与填充色（对齐 v2 3e2170a9：topo 深色模式适配）
    style: {
      color: '#2174FF',
      fillColor: 'rgb(67, 69, 73)',
    },
  },
  // 链路 label 文字颜色（对齐 v2 68662598「链路支持深色模式」：
  // dark 主题下链路文字默认黑不可读，与 node 同款 90% 白）
  link: {
    textStyle: {
      color: 'rgba(255, 255, 255, 0.90)',
    },
  },
  // y轴配置
  yAxis: {
    // 轴线配置
    axisLine: {
      show: false,
      lineStyle: {
        color: '#333333',
      },
    },
    // 刻度配置
    axisTick: {
      show: false,
      inside: true,
      lineStyle: {
        color: '#333333',
      },
    },
    // 标签配置
    axisLabel: {
      inside: false,
      color: 'rgba(255, 255, 255, 0.35)',
      // 标签与轴线的间距
      margin: 6,
    },
    // 分隔线配置
    splitLine: {
      lineStyle: {
        color: ['#333333'],
      },
    },
  },
  // x轴配置
  xAxis: {
    // 轴线配置
    axisLine: {
      lineStyle: {
        color: '#262E38',
      },
    },
    // 刻度配置
    axisTick: {
      show: false,
      lineStyle: {
        color: '#333333',
      },
    },
    // 标签配置
    axisLabel: {
      color: 'rgba(255, 255, 255, 0.35)',
      // 标签与轴线的间距
      margin: 2,
    },
    // 分隔线配置
    splitLine: {
      // NOTE: 分隔线颜色只认数组（见 src/export/axis.ts 的 AxisSplitLine），
      // v2 此处写的是字符串 '#333333'，按 master 既有写法改成数组
      lineStyle: {
        color: ['#333333'],
      },
    },
  },
  // 图例配置
  legend: {
    textStyle: {
      color: 'rgba(255, 255, 255, 0.5)',
    },
  },
  // tooltip配置
  tooltip: {
    styles: {
      backgroundColor: '#373E52',
      color: '#fff',
      font: '14px/24px "sans-serif"',
      border: 'solid 1px #252F3D',
    },
    // 历史背景：v2 提交 b142bb06 在 tooltip 下挂了 `visualMap` 和 `markLine` 两个子配置。
    // master 的 TooltipOption 没有这两个字段；v2 / master 两侧的 visualMap 组件只读根级
    // `option.visualMap`、标线组件（remark/markLine）只读根级 `option.markLine`，
    // tooltip 下的同名配置无任何消费方（死配置）。master 的 tCloud2 / tCloud2Dark 也已去掉，故这里不保留。
    // 指示线配置
    axisPointer: {
      lineStyle: {
        color: '#5C7699',
      },
      // 阴影数据指示器背景色（对齐 v2 390ac1c5：cloud3.dark 下 bar 图 hover 的
      // shadow 型 axisPointer 用深灰，替代默认浅灰——浅灰在深色主题下过亮）
      shadowStyle: {
        color: '#555555',
      },
    },
    formatter: formatterAddDefaultTag(params => getDefaultTCloudFormatter({ params, isDark: true })),
  },
  // v2 提交 f1ad2d8e 只改了深色主题的标线样式，没有像 light 主题（f54f6c97）那样
  // 顺手删掉 series.markLine，这里保持与 v2 一致：两份都留着。
  series: {
    markLine: getDarkMarkLine(),
  },
  // 仪表盘深色样式挂 chartSeries.gauge。v2 be3ff283 把 getTCloudGauge() 展开进公共 series，
  // 但 master 上公共 series 会被 ChartGauge.defaultSerie 遮蔽（background/width/gapWidth
  // 均被 schema 默认值覆盖，详见 light 主题 tCloud3.ts 里 chartSeries 处的说明），
  // 故与 light 一致挂到最高优先级的 chartSeries 通道。
  chartSeries: {
    gauge: getTCloudGauge(),
    // 折线默认线宽为 1。必须走 chartSeries：ChartLine.defaultSerie 自带 lineStyle.width: 3，
    // 其优先级高于主题公共 series，放在 series 里会被覆盖回 3。
    line: {
      lineStyle: {
        width: 1,
      },
    },
  },
  markLine: getDarkMarkLine(),
  // 历史背景：v2 提交 b142bb06 在根级写了 `backgroundColor: '#181B24'`。
  // master 的 BaseOption 没有 backgroundColor 字段，且渲染链路不消费根级 backgroundColor
  // （仅 chart-core 的公开方法 setBackgrounColor() 会读写它），master 的深色预设
  // tCloud2Dark / tvisionDark 也都已去掉该字段，故这里不保留。
});

export const tcloud3DarkTheme = {
  name: T_CLOUD_DARK_THEME3,
  options: assign(getDefaultOption(), getTCloud3DarkOptions()),
};
