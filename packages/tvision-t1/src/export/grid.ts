/**
 * 直角坐标系图表的绘制区域。
 * 坐标系、图例、标题等组件都在这个区域计算绘制。
 */
export interface Grid {
  /** grid 距离容器上边缘的间距 */
  top?: number;
  /** grid 距离容器下边缘的间距 */
  bottom?: number;
  /** grid 距离容器左边缘的间距 */
  left?: number;
  /** grid 距离容器右边缘的间距 */
  right?: number;
}
