/**
 * 辅助线
 */

import { LineStyle, TextStyle } from '../export/common';

/** 标线端点类型 */
type MarkLineSymbol = 'circle';

interface MarkLineStyle extends LineStyle {
  opacity: number;
}

interface MarkLineLabel extends TextStyle {
  /** 标线标签自定义格式化 */
  formatter?: (params: any[]) => string;
}

/** 最大值标线 */
interface MarkLineMaxTypeData {
  type: 'max';
  /** 标线标签 */
  name?: string;
  /** y轴序号，用于双y轴时指定标线相对哪个y轴的值来绘制 */
  yAxisIndex?: number;
}

interface MarkLineValueTypeData {
  /** 标线端点类型 */
  symbol?: MarkLineSymbol | MarkLineSymbol[];
  /** y轴序号，用于双y轴时指定标线相对哪个y轴的值来绘制 */
  yAxisIndex?: number;
  /** 标线基于y轴的哪个值来绘制 */
  yAxis?: number;
  /** 标线基于x轴的哪个值来绘制 */
  xAxis?: number | string;
  // label?: {
  //   position: 'middle' // FIXME: 只能middle？
  // }
}

/** 标线配置 */
type MarkLineData = MarkLineMaxTypeData | MarkLineValueTypeData;


/**
 * 图表标线
 */
export interface MarkLineOption {
  /** 标线气泡样式 */
  bubble?: {
    strokeStyle?: string;
    fillStyle?: string;
    /** 气泡文字颜色 */
    fontColor?: string;
  };
  /** 标线端点类型 */
  symbol?: MarkLineSymbol;
  lineStyle?: {
    normal?: MarkLineStyle;
  };
  /**
   * 标线配置
   */
  data?: MarkLineData[];
  // silent: boolean;
  /** 标线标签展示数据时的精度 */
  precision?: number;
  label?: MarkLineLabel;
}
