import ChartHBar from './chartHBar';
import UserEvent from '../../event/userEvent';
const { EVENT_IDS, Event } = UserEvent;
export default class ClickHandler {
  // constructor() {
  // };

  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines: any[]) {
    return pipelines?.[0] instanceof ChartHBar;
  }
  /**
   * click事件
   * @param {*} params click的参数
   */
  public click(pipelines: any[], params: { point: any; lineClickGroupId: any; rect: any; event: any }) {
    const { point, lineClickGroupId, rect, event } = params;
    const rectParam = rect;
    if (
      pipelines
      && pipelines.length > 0
      && (Event.hasListen(EVENT_IDS.click) || Event.hasListen(EVENT_IDS.lineClick))
    ) {
      pipelines.forEach((pipeLine: ChartHBar) => {
        // 使用统一命中判断（内部处理虚拟滚动的坐标转换，对齐 v2 b6a0e452）。
        // 与 v2 原文一致：命中列表已在每次 draw 开头清空，这里只可能命中一个。
        const rect = pipeLine.getHitRect(point);
        if (rect) {
          event?.stopPropagation();
          Event.trigger(EVENT_IDS.lineClick, {
            x: point.x,
            y: point.y,
            lineData: rect,
            type: 'hbar',
            rect: rectParam,
            groupId: lineClickGroupId,
          });
        }
      });
    }
  }
}
