import { ChartComponent, ChartProps } from '../common/chart';
import { addHeatMapOption } from '../common/optionsHelp';
import { ToolTipOptions, AxisOptions, GridOptions, ChartRef, Data, LegendOptions } from '../_type';
import { ChartHeatMapComponent, ChartCore } from 'tvision-charts';
export interface HeatMapProps {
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
   * 图表x轴
   */
  xAxis?: AxisOptions;
  /**
   * 图表y轴
   */
  yAxis?: AxisOptions;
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
   * 单位
   */
  unit?: string | string[];
  /**
   * 热力图中每个方块上下左右的间隔（可选）
   */
  bucketsPaddings?: { paddingLeft?: number; paddingTop?: number; paddingRight?: number; paddingBottom?: number };
  /**
   * 热力图中x轴方向显示方块的数量（可选）
   */
  xBuckets?: number;
  /**
   * 热力图中y轴方向显示方块的数量（可选）
   */
  yBuckets?: number;
  /**
   * 热力图中方块的圆角半径 （可选） 默认是直角
   * @default 0
   */
  bucketsRadius?: number;
  /**
   * 展示底部图例
   */
  legend?: LegendOptions;
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
}

// 热力图
abstract class HeatMap<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'heatMap';
  constructor(props) {
    super(props);
    ChartCore.use(ChartHeatMapComponent);
  }
}
export default class BasicHeatMap extends HeatMap<HeatMapProps> {
  getOptions(props) {
    return addHeatMapOption(props || this.props);
  }
}
