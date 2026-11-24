import { ChartComponent, ChartProps } from '../common/chart';
import { addBasicGaugeOption } from '../common/optionsHelp';
import { LegendOptions, ChartRef, Data } from '../_type';
import { ChartGaugeComponent, ChartCore } from 'tvision-charts';
export interface GaugeProps {
  /**
   * 图表宽度
   */
  width?: number | string;
  /**
   * 图表高度
   */
  height: number | string;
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
  dataSource?: Data[];
  /**
   * 与dataSource一致，为了兼容echarts
   */
  series?: Data[];
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
}

// 仪表盘
abstract class Gauge<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'gauge';
  constructor(props) {
    super(props);
    ChartCore.use(ChartGaugeComponent);
  }
}
export default class BasicGauge extends Gauge<GaugeProps> {
  getOptions(props) {
    return addBasicGaugeOption(props || this.props);
  }
}
