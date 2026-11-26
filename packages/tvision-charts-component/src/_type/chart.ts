import { EventData } from './data';

export interface ChartRef {
  /**
   * 监听事件，目前支持："click(单击)，dbClick(双击)"
   *
   * 如： `chart.on("click", "line", (e) => console.log(e) )`
   *
   */
  on?: (name?: string, evt?) => void;
  /**
   * 发送事件，目前支持："legend.hover "与 "legend.left"
   */
  emit?: (name?: string, evt?) => void;
  /**
   * 获取指定 x 坐标数据
   */
  getData?: (x?: number) => EventData;
}
