import { ChartComponent, ChartProps } from '../common/chart';
import { addMapOption } from '../common/optionsHelp';
import { ToolTipOptions, GridOptions, ChartRef, Data, HoverToggleOptions } from '../_type';
export interface TopoProps {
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
  dataSource?: Data[];
  /**
   * 直角坐标系内绘图网格，单个 grid 内最多可以放置上下两个 X 轴，左右两个 Y 轴。
   */
  grid?: GridOptions;
  /**
   * 节点的配置
   */
  node?: any;
  /**
   *链路的配置
   */
  link?: any;
  /**
   *自定义节点
   */
  hooks?: {
    // 自定义绘制节点对象
    draw?: (ctx?) => void;
    // 自定义节点的选中效果
    setSelect?: (ctx?) => void;
    locationChanged?: (pipelines?) => void;
  };
  /**
   * hover 联动配置（hover 节点/链路时高亮关联链路并播放蚂蚁线动画）。
   * 只接受对象形式，传 `true` 会静默失效，需写 `hoverToggle={{ enable: true }}`
   */
  hoverToggle?: HoverToggleOptions;

  hideScroll?: boolean;
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
}


abstract class Topo<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'topo';
}
export default class BasicTopo extends Topo<TopoProps> {
  getOptions(props) {
    return addMapOption(props || this.props);
  }
}
