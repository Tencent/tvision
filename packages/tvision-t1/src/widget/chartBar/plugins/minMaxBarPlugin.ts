import { ValueRange } from '../../../interface/ValueRange';
import { calculateRect, rectAddPaddings, validateRect } from '../../../utils/drawUtil';
import { pointMultiplyMatrix } from '../../../utils/matrixUtil';
import BarPlugin from './barPlugin';

export default class MinMaxBarPlugin implements BarPlugin {
  tooltipFun = (param): string => {
    if (param?.data?.max != null && param?.data?.min != null) {
      return `${param?.data?.min}-${param?.data?.max}`;
    }
  };
  /**
   * 获取自定义tooltip
   * @returns
   */
  getCustomTooltip(): (any: any) => string {
    return this.tooltipFun;
  }
  /**
   * 获取自定义tooltip
   * @param fun
   */
  setCustomTooltip(fun: (any: any) => string) {
    this.tooltipFun = fun;
  }
  /**
 * 获取取值范围
 * @param param
 * @returns
 */
  getRange(param: any): ValueRange {
    return {
      max: param?.max,
      min: param?.min,
    };
  }
  /**
   * 获取tooltip
   * @param param
   * @returns
   */
  getTooltip(param: any): string {
    return this.tooltipFun(param);
  }
  /**
 * 绘制方法
 * @param ctx
 * @param param1
 */
  draw(ctx: CanvasRenderingContext2D, { data, index, matrix, offset, color, paddings }): void {
    const maxValue = data?.max;
    const minValue = data?.min;
    let point;
    let barBottomPoint;
    let rect;
    if (minValue != null && maxValue != null) {
      point = pointMultiplyMatrix({ x: index, y: maxValue }, matrix);
      barBottomPoint = pointMultiplyMatrix({ x: index, y: minValue }, matrix);
      rect = calculateRect([point, barBottomPoint]);
      if (validateRect(rect)) {
        rect.x = rect.x + offset.x;
        rect.y = rect.y + offset.y;
        rect = rectAddPaddings(rect, paddings);
        const leftTop = { x: rect.x, y: rect.y };
        const rightTop = { x: rect.x + rect.width, y: rect.y };
        const rightBottom = { x: rect.x + rect.width, y: rect.y + rect.height };
        const leftBottom = { x: rect.x, y: rect.y + rect.height };
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(leftTop.x, leftTop.y);
        ctx.lineTo(rightTop.x, rightTop.y);
        ctx.moveTo(rightBottom.x, rightBottom.y);
        ctx.lineTo(leftBottom.x, leftBottom.y);
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(barBottomPoint.x, barBottomPoint.y);
        ctx.strokeStyle = color;
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}
