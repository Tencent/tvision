import { ChartComponent, ChartProps } from '../common/chart';
import { ToolTipOptions, GridOptions, ChartRef, Data } from '../_type';
import { ChartSankeyComponent, ChartCore } from 'tvision-charts';

export interface SankeyProps {
  /**
   * 图表宽度
   */
  width?: number | string;
  /**
   * 图表高度
   */
  height: number | string;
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
   * 直角坐标系内绘图网格，单个 grid 内最多可以放置上下两个 X 轴，左右两个 Y 轴。
   */
  grid?: GridOptions;
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
}


abstract class Sankey<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'sankey';
  constructor(props) {
    super(props);
    ChartCore.use(ChartSankeyComponent);
  }
}

export default class BasicSankey extends Sankey<SankeyProps> {
  getOptions(props) {
    const options = props || this.props;
    const newOptions = {
      ...options,
      series: options.dataSource,
    };
    return newOptions;
  }
}
