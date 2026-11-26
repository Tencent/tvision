import PrimitivePoint from '../../interface/PrimitivePoint';
import BasicRenderItem from '../../render/BasicRenderItem';
import { checkPoint, equal, validateValue } from '../../utils/commonUtil';
import { drawRect } from '../../utils/drawUtil';

export default class VisualMapButton extends BasicRenderItem {
  public borderColor = '#ffffff';
  public borderWidth = 0;
  public borderRadius: number;
  public fillColor: string;
  public hasDown = false;
  public handleForDrag: Function;
  public lastPos: PrimitivePoint;
  /**
   * 设置边框颜色
   * @param borderColor
   * @returns
   */
  public setBorderColor(borderColor): boolean {
    if (this.borderColor !== borderColor) {
      this.borderColor = borderColor;
      this.setNeedRepaint(true);
      return true;
    }
    return false;
  }

  /**
   * 设置边框宽度
   * @param borderWidth
   * @returns
   */
  public setBorderWidth(borderWidth: number) {
    const w = validateValue(0, null, borderWidth);
    if (this.borderWidth !== w && !equal(w, null)) {
      this.borderWidth = w;
      this.setNeedRepaint(true);
      this.setNeedRecalculate(true);
      return true;
    }
    return false;
  }
  /**
 * 设置圆角
 * @param borderRadius
 * @returns
 */
  public setBorderRadius(borderRadius) {
    const r = validateValue(0, null, borderRadius);
    if (!equal(r, null) && this.borderRadius !== r) {
      this.borderRadius = r;
      this.setNeedRepaint(true);
      return true;
    }
    return false;
  }
  /**
   * 设置填充颜色
   * @param fillColor
   * @returns
   */
  public setFillColor(fillColor) {
    if (this.fillColor !== fillColor) {
      this.fillColor = fillColor;
      this.setNeedRepaint(true);
      return true;
    }
    return false;
  }
  /**
   * 设置中心位置
   * @param p
   */
  public setPositionCenter(p: PrimitivePoint) {
    if (checkPoint(p)) {
      this.setPosition(p.x - this.width / 2, p.y - this.height / 2);
    }
  }

  public setPositionBottom(p: PrimitivePoint) {
    if (checkPoint(p)) {
      this.setPosition(p.x - this.width / 2, p.y - this.height);
    }
  }

  public setPositionTop(p: PrimitivePoint) {
    if (checkPoint(p)) {
      this.setPosition(p.x - this.width / 2, p.y);
    }
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx) {
    const borderWidth = 1;

    if (this.width >= 0 || this.height >= 0) {
      drawRect(
        ctx,
        this.x + borderWidth,
        this.y + borderWidth,
        this.width - 2 * borderWidth,
        this.height - 2 * borderWidth,
        this.borderColor,
        this.fillColor,
      );
    }
    this.setNeedRepaint(false);
  }

  // 设置拖动回调
  public setHandleForDrag(handleForDrag) {
    this.handleForDrag = handleForDrag;
  }
  /**
   * 处理mousedown
   * @param x
   * @param y
   */
  public onMouseDown(x, y) {
    this.lastPos = { x, y };
    this.setHasDown(true);
  }
  /**
   * 处理mouseup
   */
  public onMouseUp() {
    this.setHasDown(false);
  }
  // 设置mousedown状态
  public setHasDown(flag) {
    if (!flag) {
      this.lastPos = null;
    }
    this.hasDown = flag;
  }
  /**
   * 是否已经mousedown
   * @returns
   */
  public isHasDown() {
    return this.hasDown;
  }
}
