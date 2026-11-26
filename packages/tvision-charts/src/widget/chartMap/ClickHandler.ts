import ChartMap from './chartMap';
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
    return pipelines?.[0] instanceof ChartMap;
  }
  /**
   * click事件
   * @param {*} params click的参数
   */
  public click(pipelines: any[], params: any) {
    const { point, lineClickGroupId } = params;

    if (
      pipelines
      && pipelines.length > 0
      && (Event.hasListen(EVENT_IDS.click) || Event.hasListen(EVENT_IDS.lineClick))
    ) {
      pipelines.forEach((pipeline) => {
        const heatMap: ChartMap = pipeline as ChartMap;
        if (heatMap.isInPolygon(point)) {
          Event.trigger(EVENT_IDS.lineClick, {
            x: point.x,
            y: point.y,
            data: heatMap.data,
            groupId: lineClickGroupId,
          });
        }
      });
    }
  }
}
