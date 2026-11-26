import { ChartComponent, ChartProps } from '../common/chart';
import { addBasicFlameOption, calculateFlameActHeight } from '../common/optionsHelp';
import { ToolTipOptions, ChartRef, Data, GridOptions } from '../_type';
import { ChartFlameComponent, ChartCore } from 'tvision-charts';

export interface FlameProps {
  /**
   * 图表宽度
   */
  width?: number | string;
  /**
   * 图表高度，不传则默认将根据火焰图数据进行高度自适应计算
   */
  height: number | string;
  /**
   * 图表标题
   */
  title?: {
    show?: boolean;
    text?: string;
    textStyle?: {
      color?: string,
    }
  };
  /**
   * 展示提示框区域
   */
  tooltip?: ToolTipOptions;
  /**
   * 主题
   */
  theme?: string;
  /**
   * 图表的数据，可以是任意类型
   */
  dataSource: Data[];
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
  /**
   * 颜色
   */
  color?: string[];
  /**
   * 直角坐标系内绘图网格，单个 grid 内最多可以放置上下两个 X 轴，左右两个 Y 轴。
   */
  grid?: GridOptions;
}

// 火焰图
abstract class Flame<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'flame';
  constructor(props) {
    super(props);
    ChartCore.use(ChartFlameComponent);
  }
}
export default class BasicFlame extends Flame<FlameProps> {
  getHeight(props) {
    return calculateFlameActHeight(props || this.props);
  }
  getOptions(props) {
    return addBasicFlameOption(props || this.props);
  }
}
