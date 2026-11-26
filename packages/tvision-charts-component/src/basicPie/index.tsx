import { ChartComponent, ChartProps } from '../common/chart';
import { addBasicPieOption } from '../common/optionsHelp';
import { ToolTipOptions, LegendOptions, ChartRef, GridOptions, Data } from '../_type';
import { ChartPieComponent, ChartCore } from 'tvision-charts';
export interface PieProps {
  /**
   * 图表宽度
   */
  width?: number | string;
  /**
   * 图表高度
   */
  height: number | string;
  /**
   * 图表标题
   */
  title?: {
    show?: boolean;
    text?: string;
    subtext?: string;
    textStyle?: {
      color?: string;
      fontSize?: number;
    };
    subtextStyle?: {
      color?: string;
      fontSize?: number;
    }
  };
  /**
   * 展示提示框区域
   */
  tooltip?: ToolTipOptions;
  /**
   * 展示底部图例
   */
  legend?: LegendOptions;
  /**
   * 主题
   */
  theme?: string;
  /**
   * 图表的数据，可以是任意类型
   */
  dataSource: Data[];
  /**
   * 绘线颜色
   */
  color?: string[];
  /**
   * 直角坐标系内绘图网格，单个 grid 内最多可以放置上下两个 X 轴，左右两个 Y 轴。
   */
  grid?: GridOptions;
  /**
   * 单位
   */
  unit?: string | string[];
  /**
   * 精度
   */
  precision?: number;
  /**
   * 是否显示动画
   */
  animation?: boolean;
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
}

// 饼图
abstract class Pie<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'pie';
  constructor(props) {
    super(props);
    ChartCore.use(ChartPieComponent);
  }
}

export default class BasicPie extends Pie<PieProps> {
  getOptions(props) {
    // let newProps = this.addExtendInfo(props || this.props)
    return addBasicPieOption(props || this.props);
  }
  addExtendInfo(props) {
    const extendsParam = {};
    const { chartRef } = props;
    if (chartRef) {
      (extendsParam as any).chartRef = chartRef;
    }
    return {
      ...props,
      ...extendsParam,
    };
  }
}
