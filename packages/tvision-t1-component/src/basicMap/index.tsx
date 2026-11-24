import { ChartComponent } from '../common/chart';
import { addMapOption } from '../common/optionsHelp';
import { ToolTipOptions, GridOptions, ChartRef, Data } from '../_type';
import { ChartMapComponent, ChartCore } from 'tvision-charts';
export interface MapProps {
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
   * 颜色映射组件
   */
  visualMap?: { min?: number; max?: number; text?: any; inRange?: any; realtime?: Boolean; calculable?: Boolean };
  /**
   * 中国地图，南海诸岛单独显示
   */
  showSouthChinaSea?: boolean;
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
  geo?: any;
}

// 地图
export default class BasicMap extends ChartComponent<MapProps> {
  chartType = 'map';
  constructor(props) {
    super(props);
    ChartCore.use(ChartMapComponent);
  }
  getOptions(props) {
    return addMapOption(props || this.props);
  }
}
