
import { ChartComponent, ChartProps } from '../common/chart';
import { addDefaultOption } from '../common/optionsHelp';
import { ToolTipOptions, LegendOptions, AxisOptions, GridOptions, Data, ChartRef } from '../_type';
import { ChartBarComponent, ChartCore } from 'tvision-charts';
export interface BasicBarProps {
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
   *是否开启动画效果
   */
  animation?: boolean;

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
 * 用于区域缩放
 */
  dataZoom?:  any[];
  /**
   * 是否为大数据场景。大数据场景对交互性能做了优化
   * 默认为 false
   */
  large?: boolean;
  /**
 * 图表实例
 */
  chartRef?: (chart?: ChartRef) => void;
}

// 柱状图
abstract class Bar<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'Bar';
  constructor(props) {
    super(props);
    ChartCore.use(ChartBarComponent);
  }
}

export default class BasicBar extends Bar<BasicBarProps> {
  getOptions(props) {
    const options = addDefaultOption(props || this.props, true);
    if (!Array.isArray(options.xAxis)) {
      options.xAxis.boundaryGap = true;
    }
    if (!options.tooltip?.axisPointer) {
      options.tooltip.axisPointer = {
        type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
        shadowStyle: {
          color: '#e5e5e5',
        },
        clickStyle: {
          color: '#CED1F8',
        },
      };
    }
    return options;
  }
}
