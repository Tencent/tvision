import { ChartPie } from './chartPie';
import ChartPieGroup from './chartPieGroup';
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
    return pipelines?.[0] instanceof ChartPie || pipelines?.[0] instanceof ChartPieGroup;
  }
  /**
   * click事件
   * @param {*} params click的参数
   */
  public click(pipelines: any[], params: { point: any; lineClickGroupId: any; rect: any; event: any }) {
    const { point, lineClickGroupId } = params;
    if (
      pipelines
      && pipelines.length > 0
      && (Event.hasListen(EVENT_IDS.click) || Event.hasListen(EVENT_IDS.lineClick))
    ) {
      const dataItems = [];
      pipelines.forEach((pipeline) => {
        if (pipeline instanceof ChartPieGroup) {
          const isHover = pipeline.getHover(point.x, point.y, dataItems);
          if (isHover) {
            Event.trigger(EVENT_IDS.lineClick, {
              x: point.x,
              y: point.y,
              data: dataItems,
              type: 'pie',
              groupId: lineClickGroupId,
            });
          }
        }
      });
    }
  }
}
