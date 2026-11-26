import { addDefaultOption } from '../common/optionsHelp';
import { ToolTipOptions, LegendOptions, AxisOptions, GridOptions, Data } from '../_type';
import { HBar } from '../basicHBar';
export interface HBarProps {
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
}

export default class BasicHBar extends HBar<HBarProps> {
  getOptions(props) {
    const options = addDefaultOption(props || this.props, true);
    if (!Array.isArray(options.xAxis)) {
      options.xAxis.boundaryGap = true;
    }
    options.tooltip.axisPointer = {
      type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
      shadowStyle: {
        color: '#e5e5e5',
      },
    };
    return options;
  }
}
