import { equal, getPointFromRect } from '../../../utils/commonUtil';
import { ValueRange } from '../../../interface/ValueRange';
import { buildPath, calculateRect, rectAddPaddings, validateRect } from '../../../utils/drawUtil';
import { pointMultiplyMatrix } from '../../../utils/matrixUtil';
import BarPlugin from './barPlugin';

export default class DashBarPlugin implements BarPlugin {
  // tooltip方法
  tooltipFun = (param): string => {
    if (!equal(param.data?.value, null)) {
      return param.data?.value;
    }
  };
  /**
   * 获取自定义tootlip
   * @returns
   */
  getCustomTooltip(): (any: any) => string {
    return this.tooltipFun;
  };
  /**
   * 获取自定义tootlip
   * @param fun
   */
  setCustomTooltip(fun: (any: any) => string) {
    this.tooltipFun = fun;
  }
  /**
 * 获取取值范围
 * @param data
 * @returns
 */
  getRange(data: any): ValueRange {
    return {
      max: data?.value,
      min: data?.value,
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
    const maxValue = data?.value;
    let point;
    let barBottomPoint;
    let rect;
    if (maxValue != null) {
      point = pointMultiplyMatrix({ x: index, y: maxValue }, matrix);
      barBottomPoint = pointMultiplyMatrix({ x: index, y: 0 }, matrix);
      rect = calculateRect([point, barBottomPoint]);
      if (validateRect(rect)) {
        rect.x = rect.x + offset.x;
        rect.y = rect.y + offset.y;
        rect = rectAddPaddings(rect, paddings);
        const points = getPointFromRect(rect);
        if (points.length > 1) {
          ctx.save();
          ctx.beginPath();
          buildPath(ctx, points);
          ctx.closePath();
          ctx.strokeStyle = color;
          ctx.setLineDash([2, 2]);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }
}
