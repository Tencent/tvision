// 预设主题-TCloud3 主题

import { formatterAddDefaultTag } from '../../../utils/fun-tag';
import { DASHED, DEFAULT_FONT_FAMILY, NONE, T_CLOUD_THEME3 } from '../../../utils/constant';
import { assign } from '../../../utils/commonUtil';
import { RecursivePartial } from '../../../interface/common';
import { Axis } from '../../../export/axis';
import { getDefaultOption, getDefaultTCloudFormatter } from '../../default';
import { ThemeOption } from '../../manager';

const FONT_FAMILY = 'Roboto,San Francisco,Helvetica Neue,Helvetica,Arial,PingFangSC-Light,Hiragina Sans GB,WenQuanYi Micro Hei,microsoft yahei ui,microsoft yahei,sans-serif';

// TCloud3 调色板
const getCloud3Colors = () => [
  '#246DE6',
  '#34D5ED',
  '#44BF9A',
  '#FABC1E',
  '#F88437',
  '#D7A1FF',
  '#916DFF',
  '#F7A8CC',
  '#99A4B8',
  '#ABD907',
];

const getTCloudMarkLine = () => ({
  symbol: NONE,
  // 线条样式
  lineStyle: {
    // 历史背景：v2 提交 b142bb06 最初把标线样式写成扁平的 `lineStyle: { width, opacity, ... }`
    // （与同提交的兄弟主题 tCloud2 的 `normal` 嵌套写法不一致），标线组件只从
    // `lineStyle.normal` 读样式，扁平写法会被整体忽略、退回默认红色虚线。
    // v2 在后续提交 f54f6c97 里自己也改成了 normal 嵌套 —— 与这里一致。
    normal: {
      // 线宽
      width: 1,
      // 透明度（v2 f54f6c97「优化markline的配色」：1 -> 0.5，让标线更淡）
      opacity: 0.5,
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
  // 仪表盘底环颜色（对齐 v2 be3ff283「调整仪表盘的样式」：#ebf4ff -> #F0F1F5）
  background: '#F0F1F5',
  axisLine: {
    show: true,
    // 刻度线阈值（比例）和每个区间的颜色，不传则默认绿色
    // （对齐 v2 be3ff283：换用 tcloud3 新调色板，且明度整体下调）
    // （对齐 v2 8d1ebbe7：色序倒置为低值绿 -> 高值告警红的方向）
    lineStyle: {
      color: ['#44BF9A', '#FABC1E', '#F06C6C', '#246DE6'],
    },
    // 刻度线宽度 4% -> 1%、间隔 2% -> 1%（对齐 v2 be3ff283：刻度环更细）
    width: '1%', // 刻度线宽度，支持百分比字符串或数字
    gapWidth: '1%', // 刻度线与扇形间的间隔，支持百分比字符串或数字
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
  // 是否展示
  show: false,
  // 文本样式
  textStyle: {
    // 字体颜色
    color: '#444444',
  },
});

// TCloud3 的 x/y 轴公共配置，两个轴只有 type 与 label 的 margin 不同
const getTcloud3AxisOption = (type: 'category' | 'value', axis: 'xAxis' | 'yAxis'): RecursivePartial<Axis> => ({
  show: true,
  type,
  // 是否反向坐标轴
  inverse: false,
  // 轴线配置
  axisLine: {
    show: true,
    lineStyle: {
      color: '#f2f2f2',
      width: 1,
      type: 'solid',
    },
  },
  // 刻度配置
  axisTick: {
    show: false,
    // 刻度是否朝内
    inside: false,
    // 刻度长度
    length: 5,
    lineStyle: {
      color: '#f2f2f2',
      width: 1,
      type: 'solid',
    },
  },
  // 标签配置
  axisLabel: {
    show: true,
    // 标签是否朝内
    inside: false,
    color: 'rgba(0, 0, 0, 0.3)',
    fontStyle: 'normal',
    fontWeight: 'normal',
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: '12',
    // 标签与轴线的间距，x 轴留 2px、y 轴贴边
    margin: axis === 'xAxis' ? 2 : 0,
  },
  // 分隔线配置
  splitLine: {
    show: true,
    lineStyle: {
      color: ['#EEF1F8'],
      width: 1,
      type: 'solid',
    },
  },
});

const getTCloud3Options = (): ThemeOption => ({
  // 调色板
  color: getCloud3Colors(),
  // 饼图无数据时的占位色（对齐 v2 9cdf05c9）
  // 历史背景：v2 提交 9cdf05c9 把这行误加进了 `getTcloud3AxisOption`（轴配置函数），
  // 结果它变成 xAxis.noDataColor / yAxis.noDataColor，根级 `option.noDataColor` 取不到，
  // chartPie 只能走 '#DCDCDC' 兜底。这里按提交意图放回根级。
  noDataColor: '#DCDCDC',
  // y轴配置
  yAxis: getTcloud3AxisOption('value', 'yAxis'),
  // x轴配置
  xAxis: getTcloud3AxisOption('category', 'xAxis'),
  // 拓扑节点配置（对齐 v2 3e2170a9：节点主题色）
  node: {
    style: {
      color: '#407EE4',
    },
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
    // 历史背景：v2 提交 b142bb06 在 tooltip 下挂了 `visualMap` 和 `markLine` 两个子配置。
    // master 的 TooltipOption 没有这两个字段；v2 / master 两侧的 visualMap 组件只读根级
    // `option.visualMap`、标线组件（remark/markLine）只读根级 `option.markLine`，
    // tooltip 下的同名配置无任何消费方（死配置）。v2 在 f54f6c97 里也删掉了 tooltip.markLine，与这里一致。
    formatter: formatterAddDefaultTag(params => getDefaultTCloudFormatter({ params, isDark: false })),
  },
  // 历史背景：v2 提交 f54f6c97 把 `series.markLine` 也删了，只保留根级 markLine。
  // 主题的 markLine 配置里没有 `data`，而折线管线的 drawMarkLine（chartLine.ts:959）
  // 要求 `markLine.data` 存在才绘制，所以 series 里这份一直是空转的重复配置；
  // 真正生效的是下面根级的 markLine。
  series: {
    ...getTCloudMap(),
  },
  // 仪表盘配置走 chartSeries（主题的图表独有 series，合并优先级最高）。
  // 历史背景：v2 一直把 gauge 配置展开在公共 series 里（tCloud2 也是这个写法），但 master 的
  // optionManager 合并 series 时，ChartGauge.defaultSerie（schema 默认值）的优先级高于主题公共
  // series —— 实测主题的 background 会被 defaultSerie.background（tvision-token 的
  // CHART_GAUGE_BAR_BACKGROUND）覆盖，width/gapWidth 同理被覆盖成 1%/1%，主题值根本到不了
  // gauge 组件，只有 lineStyle.color 因 defaultSerie 未定义而幸存。
  // chartSeries.gauge 是 master 为「主题定义的图表独有 series」设计的最高优先级通道
  // （tCloud2 / tCloud2Dark 等主题已用它配 bar/line/liquidFill），放这里才能让
  // be3ff283 的背景色等调整真正生效（v2 没有 defaultSerie 机制，不存在此问题）。
  // 顺带把 gauge 配置从公共 series 挪走后，也不再往 line/bar/pie 等无关 series 里
  // 注入 stray 的 background/axisLine 键（全仓库只有 gauge 组件消费这两个键，无副作用）。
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
  markLine: getTCloudMarkLine(),
  visualMap: getVisualMapOption(),
});

export const tcloud3Theme = {
  name: T_CLOUD_THEME3,
  options: assign(getDefaultOption(), getTCloud3Options()),
};
