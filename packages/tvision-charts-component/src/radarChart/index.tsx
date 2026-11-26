import { ChartComponent, ChartProps } from '../common/chart';
import { addBasicRadarOption } from '../common/optionsHelp';
import { ToolTipOptions, LegendOptions, GridOptions, RadarOptions, Data } from '../_type';
import { ChartRadarComponent, ChartCore } from 'tvision-charts';
export interface RadarProps {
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
    textStyle?: {
      color?: string,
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
   * 雷达图坐标系组件，只适用于雷达图。
   */
  radar?: RadarOptions;
}

// radar图
abstract class Radar<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'radar';
  constructor(props) {
    super(props);
    ChartCore.use(ChartRadarComponent);
  }
}
export default class RadarChart extends Radar<RadarProps> {
  getOptions(props) {
    return addBasicRadarOption(props || this.props);
  }
}
