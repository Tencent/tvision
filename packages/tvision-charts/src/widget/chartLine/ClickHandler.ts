import ChartLine from './chartLine';
import UserEvent from '../../event/userEvent';
import { isInRect } from '../../utils/drawUtil';
const { EVENT_IDS, Event } = UserEvent;
export default class ClickHandler {
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines: any[]) {
    return pipelines?.[0] instanceof ChartLine;
  }
  /**
   * click事件
   * @param {*} params click的参数
   */
  public click(
    pipelines: string | any[],
    params: {
      point: any;
      clearTopCanvas: any;
      handleLineHoverData: any;
      groupId: string;
      lineClickGroupId: string;
      rect: any;
      event: any;
      coordinateControl: any;
    },
  ) {
    const {
      point,
      handleLineHoverData,
      groupId,
      rect,
      event,
      coordinateControl,
      lineClickGroupId,
    } = params;
    const rectCoordinate = coordinateControl
      ?.getCoordinate()
      ?.getCoordinateRect();
    if (!isInRect(rectCoordinate, point.x, point.y)) {
      return;
    }
    const data = handleLineHoverData(point.x, point.y, pipelines, true);
    const dataItems: any = [];
    dataItems.push(data);
    if (
      pipelines
      && pipelines.length > 0
      && (Event.hasListen(EVENT_IDS.click) || Event.hasListen(EVENT_IDS.lineClick))
    ) {
      // clearTopCanvas();
      const { selectedPoints = [] } = data;
      // let varianceV = 20; // 标准差
      const minDistance = {
        distance: 0,
        index: 0,
      };
      // pipelines里pipeline的selectedPoint待优化
      selectedPoints.forEach((item: { point: { x: number; y: number } }, index: any) => {
        if (item.point) {
          const variance = Math.abs(item.point.x - point.x) + Math.abs(item.point.y - point.y);
          if (index === 0) {
            minDistance.distance = variance;
            minDistance.index = index;
          } else {
            if (variance < minDistance.distance) {
              minDistance.distance = variance;
              minDistance.index = index;
            }
          }
        }
      });
      const serialIndex = minDistance.index;
      if (serialIndex != null) {
        data.items = data.items[serialIndex];
        if (data.items) {
          data.items.serialIndex = serialIndex;
          data.items.yAxisIndex = pipelines[serialIndex].yAxisIndex;
          event?.stopPropagation();
          Event.trigger(EVENT_IDS.lineClick, {
            x: point.x,
            y: point.y,
            lineData: data.items,
            rect,
            groupId: lineClickGroupId,
          });
        }
      }
      // 发送click事件
      if (Event.hasListen(EVENT_IDS.click)) {
        Event.trigger(EVENT_IDS.click, { ...data, groupId });
      }
    }
  }
}
