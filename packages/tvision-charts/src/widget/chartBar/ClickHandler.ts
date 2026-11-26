import ChartBar from './chartBar';
import UserEvent from '../../event/userEvent';
import { isInRect } from '../../utils/drawUtil';
import { pointMultiplyMatrix, getInverseMatrix } from '../../utils/matrixUtil';
import { isNum } from '../../utils/commonUtil';
const { EVENT_IDS, Event } = UserEvent;
export default class ClickHandler {
  // constructor() {
  // };

  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines: any[]) {
    return pipelines?.[0] instanceof ChartBar;
  }
  /**
   * click事件
   * @param {*} params click的参数
   */
  public click(pipelines: any[], params: any) {
    const { point, lineClickGroupId, event, coordinateControl } = params;

    if (
      pipelines
      && pipelines.length > 0
      && (Event.hasListen(EVENT_IDS.click) || Event.hasListen(EVENT_IDS.lineClick))
    ) {
      pipelines.forEach((pipeLine) => {
        const inverseMatrix = getInverseMatrix(pipeLine.matrix);
        let pointIndex = 0;
        if (inverseMatrix) {
          const { x: index } = pointMultiplyMatrix({ x: point.x, y: point.y }, inverseMatrix);
          if (isNum(index)) {
            pointIndex =  Math.round(index);
          }
        }
        // 向左移动半个刻度
        const xStart = pointIndex - 0.5;
        // 向右移动半个刻度
        const xEnd = pointIndex + 0.5;
        let valueAxis = coordinateControl?.coordinate?.getVerticalAxisByIndex?.(0);
        let scaleInfo = valueAxis?.getScaleInfo?.();
        // 如果竖直轴不是数值轴，就获取水平轴的
        if (!scaleInfo) {
          valueAxis = coordinateControl?.coordinate?.getHorizontalAxisByIndex?.(0);
          scaleInfo = valueAxis?.getScaleInfo?.();
        }
        if (scaleInfo?.maxSupport - scaleInfo?.minSupport > 0) {
          const valueRange = { min: scaleInfo?.minSupport, max: scaleInfo?.maxSupport };
          // 计算两个对角的坐标
          const leftTopPoint = pointMultiplyMatrix({ x: xStart, y: valueRange.min }, pipeLine.matrix);
          const rightBottomPoint = pointMultiplyMatrix({ x: xEnd, y: valueRange.max }, pipeLine.matrix);
          const realRect = {
            x: Math.min(leftTopPoint.x, rightBottomPoint.x),
            y: Math.min(rightBottomPoint.y, leftTopPoint.y),
            width: Math.abs(leftTopPoint.x - rightBottomPoint.x),
            height: Math.abs(leftTopPoint.y - rightBottomPoint.y),
          };
          if (isInRect(realRect, point.x, point.y)) {
            event?.stopPropagation();
            Event.trigger(EVENT_IDS.lineClick, {
              x: point.x,
              y: point.y,
              lineData: pipeLine.pointInfoList[pointIndex],
              // rect,
              groupId: lineClickGroupId,
            });
          }
        }
      });
    }
  }
}
