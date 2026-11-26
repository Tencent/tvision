/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-unused-vars */
import IRenderItem from '../interface/iRenderItem';
import List from '../utils/list';
import { drawRect, isInRect, mergeRect, posIsInDraw, validateRect } from '../utils/drawUtil';
import { ABSOLUTE_STR, FLOAT, HorizontalAlign, RELATIVE_STR, VerticalAlign } from '../utils/constant';
import { addIfAbsent, checkPoint, cloneArray, equal, get, getByPath, isNum, quicklyFindInArray, quicklyForEach, setByPath } from '../utils/commonUtil';
import Rect from '../interface/Rect';
import { Layer } from '../view/Layer';
import PrimitivePoint from '../interface/PrimitivePoint';
import { Paddings } from '../interface/paddings';
import { LayoutConfig } from '../interface/layoutConfig';

export default class BasicRenderItem implements IRenderItem {
  private layoutConfig: LayoutConfig;
  // x值
  public x = 0;
  // y值
  public y = 0;
  // 宽度
  public width = 0;
  // 高度
  public height = 0;
  // 矩形区域
  public rect: Rect;
  // 名字
  public name: string;
  // 可见性
  public visible: any = true;
  // 水平方向对齐方式
  public horizontalAlign = HorizontalAlign.CENTER;
  // 垂直对齐方式
  public verticalAlign = VerticalAlign.MIDDLE;
  // 子元素
  public children = new List<IRenderItem>();
  // 需要重新计算
  public needCalculate = true;
  // 需要重绘
  public needRepaint = true;
  // 父元素
  public parent: IRenderItem;
  // 是否hover
  public hover = false;
  public float = FLOAT.LEFT;
  // 原始宽度
  public originWidth: any;
  // 脏矩形
  public dirtyRect: Rect;
  // 图层
  public layers: Layer[] = [];
  // 宽度的拉伸权重
  public widthGrow = 1;
  // 高度的拉伸权重
  public heightGrow = 1;
  // 宽度的收缩权重
  public widthShrink = 1;
  // 高度的收缩权重
  public heightShrink = 1;
  public receiveMouseUpAnyWhere = true;
  // padding
  public paddings: Paddings = { paddingLeft: 0, paddingRight: 0, paddingTop: 0, paddingBottom: 0 };
  // 临时宽度
  public tempWidth;
  // 临时高度
  public tempHeight;
  // 临时最大宽度
  public tempMaxWidth;
  // 临时最大高度
  public tempMaxHeight;
  // 属性
  public property;
  // click回调
  public onClick?: (pos: any) => void;
  rectForDraw?: Rect;
  public constructor() {
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseEnter = this.onMouseEnter.bind(this);
    this.onMouseLeave = this.onMouseLeave.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);
  }

  onlyDrawBorder(ctx) {
    const rect = this.getRect();
    if (validateRect(rect)) {
      drawRect(ctx, rect.x, rect.y, rect.width, rect.height, 'green');
    }
  }

  setRectForDraw(rect: Rect) {
    this.rectForDraw = rect;
  }
  getRectForDraw(): Rect | undefined {
    return this.rectForDraw;
  }

  setLayoutConfig(config) {
    this.layoutConfig = config;
  }
  getLayoutConfig(): LayoutConfig {
    return this.layoutConfig;
  }
  /*   calculateSize() {
        throw 'Function \'calculate\' of subclass of BasicRenderItem  need to be implemented!';
      } */
  public setParent(parent: BasicRenderItem) {
    this.parent = parent;
  }
  /**
   * 设置padding
   * @param paddings
   */
  public setPaddings(paddings) {
    let paddingLeft = get(paddings, 'paddingLeft');
    let paddingRight = get(paddings, 'paddingRight');
    let paddingTop = get(paddings, 'paddingTop');
    let paddingBottom = get(paddings, 'paddingBottom');
    paddingLeft = isNum(paddingLeft) ? parseInt(paddingLeft, 10) : this.paddings.paddingLeft;
    paddingRight = isNum(paddingRight) ? parseInt(paddingRight, 10) : this.paddings.paddingRight;
    paddingTop = isNum(paddingTop) ? parseInt(paddingTop, 10) : this.paddings.paddingTop;
    paddingBottom = isNum(paddingBottom) ? parseInt(paddingBottom, 10) : this.paddings.paddingBottom;
    this.paddings = { paddingLeft, paddingRight, paddingTop, paddingBottom };
  }
  /**
   * 获取具有relative的祖先元素
   * @returns
   */
  public getRelativeParent() {
    let parent: any = this.getParent();
    const arr = [];
    while (parent) {
      if (arr.indexOf(parent) >= 0) {
        // circle dependency
        break;
      }
      arr.push(parent);
      const conf = parent?.getLayoutConfig?.();
      if (conf?.position === RELATIVE_STR || conf?.position === ABSOLUTE_STR) {
        break;
      }
      const nowParent = parent.getParent();
      if (!nowParent) {
        break;
      }
      parent = nowParent;
    }
    return parent;
  }
  /**
   * 获取父元素
   * @returns
   */
  public getParent() {
    return this.parent;
  }
  /**
   * 设置水平对齐方式
   * @param align
   */
  public setHorizontalAlign(align: HorizontalAlign) {
    this.horizontalAlign = align;
  }
  /**
   * 设置垂直方向对齐方式
   * @param align
   */
  public setVerticalAlign(align: VerticalAlign) {
    this.verticalAlign = align;
  }
  /**
   * 获取原始宽度
   * @returns
   */
  public getOriginWidth() {
    return this.originWidth;
  }
  /**
   * 设置原始宽度
   * @param originWidth
   */
  public setOriginWidth(originWidth) {
    this.originWidth = originWidth;
  }

  public getFloat() {
    return this.float;
  }
  public setFloat(float) {
    switch (float) {
      case FLOAT.RIGHT:
        this.float = FLOAT.RIGHT;
        break;
      default:
        this.float = FLOAT.LEFT;
    }
  }
  /**
   * 计算布局
   * @param rect
   */
  public calculateLayout(rect) {
    this.x = rect.x;
    this.y = rect.y;
    this.width = rect.width;
    this.height = rect.height;
    this.setRect(rect);
  }
  /**
   * 计算布局
   * @param rect
   */
  public doCalculateLayout(rect) {
    this.calculateLayout(rect);
    this.dirtyItself();
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    // return { x: this.x, y: this.y, width: this.width, height: this.height };
    return this.rect || { x: this.x, y: this.y, width: this.width, height: this.height };
  }
  /**
   * 设置矩形区域
   */
  public setRect(rect: Rect) {
    this.rect = rect;
    this.dirtyRect = mergeRect(this.dirtyRect, rect);
    this.setNeedRecalculate(true);
  }
  /**
   * 添加脏矩形
   * @param rect
   */
  addDirtyRect(rect: Rect) {
    this.dirtyRect = mergeRect(this.dirtyRect, rect);
  }
  /**
   * 清理脏矩形
   */
  clearDirtyRect() {
    const children = this.getChildren();
    children.forEach((child: BasicRenderItem) => {
      child.clearDirtyRect();
    });
    this.dirtyRect = null;
  }
  /**
 * 设置脏矩形
 * @param rect
 */
  setDirtyRect(rect: Rect) {
    this.dirtyRect = rect;
  }
  /**
   * 获取脏矩形
   * @returns
   */
  public getDirtyRect() {
    const children = this.getChildren();
    let result;
    children.forEach((child: BasicRenderItem) => {
      const childRect = child.getDirtyRect();
      result = mergeRect(childRect, result);
    });
    result = mergeRect(this.dirtyRect, result);
    return result;
  }
  /**
   * 获取尺寸
   * @returns
   */
  public getSize(): LayoutConfig {
    return { width: this.width, height: this.height };
  }
  /**
   * 预先计算尺寸
   * @returns
   */
  public applySize(): LayoutConfig {
    return this.getSize();
  }
  /**
 * 获取属性
 * @param path
 * @param defaultValue
 * @returns
 */
  public getProps(path: Array<string>, defaultValue?: any) {
    return getByPath(this.property, path, defaultValue);
  }
  /**
 * 设置属性
 * @param path
 * @param value
 */
  public setProps(path: Array<string>, value) {
    if (equal(this.property, null)) {
      this.property = {};
    }
    setByPath(this.property, path, value);
  }

  public getHeightGrow() {
    return this.heightGrow;
  }
  public setHeightGrow(grow) {
    this.heightGrow = grow;
  }
  public getWidthGrow() {
    return this.widthGrow;
  }
  public setWidthGrow(grow) {
    this.widthGrow = grow;
  }
  public setWidthShrink(shrink) {
    this.widthShrink = shrink;
  }
  public getWidthShrink() {
    return this.widthShrink;
  }
  public setHeightShrink(shrink) {
    this.heightShrink = shrink;
  }
  public getHeightShrink() {
    return this.heightShrink;
  }
  /**
   * 设置宽度
   * @param width
   */
  public setWidth(width) {
    this.width = width;
    this.setNeedRecalculate(true);
  }
  /**
   * 获取宽度
   * @returns
   */
  public getWidth() {
    return this.width;
  }
  /**
   * 设置高度
   * @param height
   */
  public setHeight(height) {
    this.height = height;
    this.setNeedRecalculate(true);
  }
  /**
   * 获取高度
   * @returns
   */
  public getHeight() {
    return this.height;
  }
  /**
   * 设置坐标
   * @param x
   * @param y
   */
  public setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.setNeedRecalculate(true);
  }
  /**
 * 绘制方法
 * @param params
 */
  public draw(...params) {
    const children = this.getChildren();
    children.forEach((child) => {
      if (child.isVisible()) {
        child.paint(...params);
      }
    });
  }
  public paint(...params) {
    this.draw(...params);
    // this.dirtyRect = null;
  }
  /**
   * 设置可见性
   * @param flag
   */
  public setVisible(flag) {
    const oldVisible = this.visible;
    this.visible = flag;
    if (oldVisible !== flag) {
      this.recalculateAll(true);
      this.repaintAll(true);
    }
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    if (typeof this.visible === 'function') {
      return this.visible();
    }
    return this.visible;
  }
  /**
   * 添加子元素
   * @param children
   * @returns
   */
  public adds(children) {
    if (!children || children.length < 1) {
      return;
    }
    children.forEach((item) => {
      if (this.children.indexOf(item) < 0) {
        this.children.insert(item);
        item.setParent(this);
      }
    });
    // this.calculateSize();
  }
  /**
 * 添加子元素
 * @param child
 */
  public add(child: IRenderItem) {
    if (child && this.children.indexOf(child) < 0) {
      this.children.insert(child);
      child.setParent(this);
      // this.calculateSize();
    }
  }
  /**
   * 移除子元素
   * @param child
   */
  public remove(child: IRenderItem) {
    if (child) {
      if (this.children.indexOf(child) >= 0) {
        this.children.remove(child);
        child.setParent(undefined);
        // this.calculateSize();
      }
    }
  }

  /**
   * 移除子元素
   * @param children
   */
  public removes(children) {
    if (children) {
      let isChange = false;
      const copy = this.children.clone();
      children.forEach((child) => {
        if (copy.indexOf(child) >= 0) {
          this.children.remove(child);
          child.setParent(undefined);
          isChange = true;
        }
      });
      if (isChange) {
        // this.calculateSize();
      }
    }
  }

  /**
   * 清除子元素
   */
  public clear() {
    const copy = this.children.clone();
    copy.forEach((child) => {
      child.setParent(undefined);
    });
    this.children.clear();
  }
  /**
   * 获取子元素
   * @returns
   */
  public getChildren() {
    return this.children.data.concat();
  }
  /**
 * 根据坐标获取子元素
 */
  public getChildrenByPos(pos: PrimitivePoint): Array<IRenderItem> {
    const result = [];
    quicklyForEach(this.getChildren(), (child: IRenderItem) => {
      const rect = child.getRect();
      if (isInRect(rect, pos.x, pos.y)) {
        result.push(child);
      }
    });
    return result;
  }

  public isHover(param: any = undefined) {
    return this.hover || this.hasHoveredChild();
  }

  public hasHoveredChild() {
    return (
      quicklyFindInArray(this.getChildren(), (child) => {
        if (child?.isHover()) {
          return true;
        }
      }) || false
    );
  }

  public setHover(flag) {
    this.hover = flag;
  }
  public setNeedRepaint(repaint: boolean) {
    this.needRepaint = repaint;
  }
  /**
 * 是否需要重绘
 * @returns
 */
  public isNeedRepaint() {
    return this.needRepaint;
  }

  public isNeedRecalculate() {
    return this.needCalculate;
  }

  public isNeedRecalculateWidthChildren() {
    return (
      this.isNeedRecalculate()
      || quicklyFindInArray(this.getChildren(), (child: BasicRenderItem) => {
        if (child instanceof BasicRenderItem) {
          const result = child.isNeedRecalculateWidthChildren();
          if (result === true) {
            return true;
          }
        }
      })
    );
  }

  public setNeedRecalculate(flag: boolean) {
    this.needCalculate = flag;
  }
  /**
 * 重绘全部
 * @param flag
 */
  public repaintAll(flag = true) {
    this.setNeedRepaint(flag);
    quicklyForEach(this.getChildren(), (child: BasicRenderItem) => {
      if (child instanceof BasicRenderItem) {
        child.repaintAll(flag);
      }
    });
  }

  public recalculateAll(flag = true) {
    this.setNeedRecalculate(true);
    quicklyForEach(this.getChildren(), (child: BasicRenderItem) => {
      if (child instanceof BasicRenderItem) {
        child.recalculateAll(flag);
      }
    });
  }
  /**
 * 获取图层
 * @returns
 */
  public getLayers = () => this.layers;
  /**
   * 设置图层
   * @param layer
   */
  public addLayer = (layer: Layer, notDirty) => {
    if (layer) {
      if (!this.layers) {
        this.layers = [];
      }
      const index = this.layers.indexOf(layer);
      if (index < 0) {
        this.layers.push(layer);
        if (!notDirty) {
          layer.addDirty(this);
        }
      }
    }
  };

  public leaveLayer = (layer: Layer, notDirty) => {
    if (layer) {
      const index = this.layers?.indexOf?.(layer);
      if (index >= 0) {
        const newLayer = cloneArray(this.layers);
        newLayer.splice(index, 1);
        this.layers = newLayer;
        if (!notDirty) {
          layer.addDirty(this);
        }
      }
    }
  };

  public dirtyItself() {
    this.setNeedRecalculate(true);
    // 添加到layer的dirty数组里
    this.layers.forEach((item) => {
      item.addDirty(this);
    });
  }

  isInElement(pos, rect) {
    return isInRect(rect, pos.x, pos.y);
  }
  /**
 * 销毁方法
 */
  public destroy() {
    this.layers = [];
    // fix me
    // this.dirtyRect = null;
  }

  public elementCanSelect(pos, rect) {
    // return this.isVisible();
    return false;
  }

  public inSelectSection(pos: PrimitivePoint) {
    return posIsInDraw(this, pos);
  }

  public inHandleSelection(pos) {
    return false;
  }

  public drawRect(ctx) {
    const context = ctx;
    const rect = this.getRect();
    if (validateRect(rect)) {
      if (context) {
        drawRect(context, rect.x, rect.y, rect.width, rect.height, 'blue');
      }
    }
  }

  /**
   * 处理mouseup
   * @param x
   * @param y
   * @param target
   * @param event
   * @returns
   */
  public onMouseUp(x, y, target: any = undefined, event?) {
    if (this.isVisible() !== true) {
      return;
    }
    const children = this.getChildren().concat();
    children.forEach((child: BasicRenderItem) => {
      if (this.receiveMouseUpAnyWhere) {
        child.onMouseUp(x, y, child, event);
      } else {
        const childRect = child.getRect();
        if (isInRect(childRect, x, y) && this.isVisible()) {
          child.onMouseUp(x, y, child, event);
        }
      }
    });
  }
  /**
   * 处理mousedown
   * @param x
   * @param y
   * @param target
   * @param event
   * @returns
   */
  public onMouseDown(x, y, target: any = undefined, event?) {
    if (this.isVisible() !== true) {
      return;
    }
    const children = this.getChildren().concat();
    children.forEach((child: BasicRenderItem) => {
      const childRect = child.getRect();
      if (isInRect(childRect, x, y) && this.isVisible()) {
        child.onMouseDown(x, y, child, event);
      }
    });
  }
  public onMouseMove(x, y, target: any = undefined, event?) {
    if (this.isVisible() !== true) {
      return;
    }
    const children = this.getChildren().concat() as BasicRenderItem[];
    let topOne;
    children.forEach((child: BasicRenderItem) => {
      const childRect = child.getRect();
      if (isInRect(childRect, x, y, true) && this.isVisible()) {
        topOne = child;
      }
    });

    children.forEach((child: BasicRenderItem) => {
      if (child.isHover()) {
        if (child === topOne) {
          child.onMouseMove(x, y, child, event);
        } else {
          child.setHover(false);
          child.onMouseLeave(x, y, child, event);
        }
      }
    });

    children.forEach((child: BasicRenderItem) => {
      if (!child.isHover()) {
        if (child === topOne) {
          child.setHover(true);
          child.onMouseEnter(x, y, child, event);
          child.onMouseMove(x, y, child, event);
        }
      }
    });
  }
  /**
   * 处理mouseenter
   * @param x
   * @param y
   * @param target
   * @param event
   */
  public onMouseEnter(x, y, target: any = undefined, event?) {}
  /**
   * 处理mouseleave
   * @param x
   * @param y
   * @param target
   * @param event
   * @returns
   */
  public onMouseLeave(x, y, target: any = undefined, event?) {
    if (this.isVisible() !== true) {
      return;
    }
    const children = this.getChildren().concat();
    children.forEach((child) => {
      if (child.isHover()) {
        child.setHover(false);
        child.onMouseLeave(x, y, child, event);
      }
    });
  }
  // fix me
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public getClickChild(pos: PrimitivePoint): BasicRenderItem {
    if (checkPoint(pos)) {
      const rect = this.getRect();
      if (validateRect(rect) && !(rect.width === 0 && rect.height === 0) && isInRect(rect, pos.x, pos.y)) {
        return quicklyFindInArray(this.getChildren(), (child: BasicRenderItem) => {
          const item = child?.getClickChild?.({ ...pos });
          if (item) {
            return item;
          }
        });
      }
    }
    return undefined;
  }
  /**
   * 设置临时高度
   * @param height
   */
  setTempHeight(height) {
    this.tempHeight = height;
  }
  /**
   * 设置临时最大高度
   * @param height
   */
  setTempMaxHeight(height) {
    this.tempMaxHeight = height;
  }
  setTempWidth(width) {
    this.tempWidth = width;
  }
  setTempMaxWidth(width) {
    this.tempMaxWidth = width;
  }
}
