import { ChartComponent } from '../common/chart';
import { ToolTipOptions, LegendOptions, GridOptions, Data } from '../_type';
import { ChartLiquidFillComponent, ChartCore } from 'tvision-charts';
export interface LiquidFillProps {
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
}
export default class LiquidFillChart extends ChartComponent<LiquidFillProps> {
  chartType = 'liquidFill';
  constructor(props) {
    super(props);
    ChartCore.use(ChartLiquidFillComponent);
  }
  getOptions() {
    const { title, grid, legend, tooltip, color, dataSource, theme } = this.props;
    const options = {
      title: title || '',
      legend: legend || {},
      tooltip,
      color,
      series: dataSource,
      grid,
      theme,
    };
    return options;
  }
}
