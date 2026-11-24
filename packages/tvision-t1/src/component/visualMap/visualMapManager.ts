/* eslint-disable @typescript-eslint/naming-convention */
import BasicRenderItem from '../../render/BasicRenderItem';
import Rect from '../../interface/Rect';
import VisualMap from './visualMap';
import VisualMapForDrag from './visualMapForDrag';
import { ValueRange } from '../../interface/ValueRange';

export default class visualMapManager extends BasicRenderItem {
  visualMap: VisualMap;
  public constructor() {
    super();
    this.handleMouseUp = this.handleMouseUp.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
  }

  public setVisualMap(visualMap: VisualMap) {
    this.visualMap = visualMap;
  }
  /**
 * 获取矩形区域
 * @returns
 */
  public getRect() {
    return this.visualMap instanceof BasicRenderItem ? this.visualMap.getRect() : null;
  }
  /**
  * 计算布局
  * @param topCanvasRect
  */
  public calculateLayout(topCanvasRect: Rect) {
    if (this.visualMap instanceof VisualMap) {
      this.visualMap.calculateLayout(topCanvasRect);
    }
  }
  /**
 * 是否需要重新计算
 * @returns
 */
  public isNeedRecalculate() {
    if (this.visualMap instanceof VisualMap) {
      return this.visualMap.isNeedRecalculate();
    }
    return false;
  }
  /**
 * 设置重绘
 * @param flag
 */
  setNeedRepaint(flag: boolean) {
    if (this.visualMap instanceof VisualMap) {
      this.visualMap.setNeedRepaint(flag);
    }
  }
  /**
 * 是否需要重绘
 */
  isNeedRepaint() {
    if (this.visualMap instanceof VisualMap) {
      return this.visualMap.isNeedRepaint();
    }
    return false;
  }
  /**
 * 设置颜色数组
 * @param colorArray
 */
  setColorArray(colorArray) {
    if (this.visualMap instanceof VisualMapForDrag) {
      const vmForDrag: VisualMapForDrag = this.visualMap;
      vmForDrag.visualMapBar.setColorArray(colorArray);
    }
  }
  /**
 * 设置高度
 * @param height
 */
  setHeight(height: number) {
    if (this.visualMap instanceof VisualMapForDrag) {
      this.visualMap.visualMapBar.setHeight(height);
    }
  }
  /**
 * 设置是否可见
 * @param flag
 */
  setVisible(flag) {
    if (this.visualMap instanceof VisualMap) {
      this.visualMap.setVisible(flag);
    }
  }
  /**
 * 计算颜色
 * @param value
 * @returns
 */
  public calculateColor(value) {
    if (this.visualMap instanceof VisualMap) {
      return this.visualMap.calculateColor(value);
    }
  }
  /**
   * 设置取值范围
   * @param valueRange
   */
  setRange(valueRange: ValueRange) {
    if (this.visualMap instanceof VisualMapForDrag) {
      this.visualMap.setRange(valueRange);
    }
  }

  public clearContextRect(ctx: CanvasRenderingContext2D) {
    if (this.visualMap instanceof VisualMap) {
      this.visualMap.clearContextRect(ctx);
    }
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx: CanvasRenderingContext2D) {
    this.visualMap.draw(ctx);
  }
  /**
 * value改变回调
 * @param fun
 */
  public onChange(fun: (any) => void) {
    if (this.visualMap instanceof VisualMapForDrag) {
      this.visualMap.onChange(fun);
    }
  }
  /**
 * 处理mousemove
 * @param event
 */
  public handleMouseUp(event) {
    if (this.visualMap instanceof VisualMap) {
      this.visualMap.handleMouseUp(event);
    }
  }
  /**
   * 处理mousedown
   * @param event
   * @returns
   */
  public handleMouseDown(event) {
    if (this.visualMap instanceof VisualMap) {
      return this.visualMap.handleMouseDown(event);
    }
  }
  /**
   * 处理mousemove
   * @param event
   */
  public handleMouseMove(event) {
    if (this.visualMap instanceof VisualMap) {
      this.visualMap.handleMouseMove(event);
    }
  }
  /**
   * 处理mouseleave
   * @param event
   */
  public handleMouseLeave(event) {
    if (this.visualMap instanceof VisualMap) {
      this.visualMap.handleMouseLeave(event);
    }
  }
}
