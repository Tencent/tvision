import PrimitivePoint from '../interface/PrimitivePoint';
import IRenderItem from '../interface/iRenderItem';
import Rect from '../interface/Rect';
import { isIntersect, mergeRect, validateRect, rectAddPaddings, isInRect, transformRect, clipDrawRect } from '../utils/drawUtil';
import List from '../utils/list';
import { cloneArray, isFun, simpleFilter } from '../utils/commonUtil';
import { Matrix, applyTransformForContext, getInverseMatrix } from '../utils/matrixUtil';
import BasicRenderItem from '../render/BasicRenderItem';

function getIRenderMergeRect(target: IRenderItem) {
  if (target) {
    const r1 = target.getRect?.();
    const r2 = target.getRectForDraw?.();
    return mergeRect(r1, r2);
  }
}

interface LayerRectData {
  element: any;
  rect: Rect;
}
/**
 * Layer
 */
export class Layer {
  // 子元素list
  public list: List<IRenderItem>;
  public drawRectDataList: List<LayerRectData>;
  // dirty元素list
  public dirtyList: List<IRenderItem>;
  public tempDirtyRect: Rect;
  // 是否要全量刷新
  public refreshAll: boolean;
  // dirty时的回调
  private dirtyCallback: Function;
  name: string;
  color: string;
  public constructor(param?: { name?: string, color?: string}) {
    this.name = param?.name;
    this.color = param?.color;
    this.list = new List();
    // this.canvas = canvas;
    this.drawRectDataList = new List();
    this.dirtyList = new List();
  }
  /**
   * 增加子元素
   * @param element
   */
  public add(element: IRenderItem) {
    element.addLayer(this, true);
    if (this.list.indexOf(element) < 0) {
      this.list.insert(element);
    }
    // element需要刷新
    this.addDirty(element);
  }
  public makeRectDirty(rect: Rect) {
    this.tempDirtyRect = mergeRect(this.tempDirtyRect, rect);
  }
  /**
   * 清除所有元素
   */
  public clearAll() {
    this.list.forEach((item) => {
      item.leaveLayer(this, true);
    });
    this.list.clear();
    this.dirtyList.clear();
    this.repaintAll();
  }
  /**
   * 清除dirtylist
   */
  public clearDirtyList() {
    this.dirtyList = new List();
    this.refreshAll = false;
  }
  /**
   * 移除某个子元素
   * @param element
   */
  public remove(element: IRenderItem) {
    if (this.list.indexOf(element) >= 0) {
      this.list.remove(element);
      element.leaveLayer(this, true);
      this.addDirty(element);
    }
  }

  public addDirtySilent(element: any) {
    if (this.dirtyList.indexOf(element) < 0) {
      this.dirtyList.insert(element);
    }
  }
  /**
   * 添加元素到dirty列表
   * @param element
   */
  public addDirty(element: any) {
    this.addDirtySilent(element);
    if (element) {
      if (isFun(element?.setNeedRecalculate)) {
        element?.setNeedRecalculate(true);
      }
      this.dirtyCallback?.();
    }
  }
  /**
   * 全量绘制
   */
  public repaintAll() {
    this.refreshAll = true;
  }
  /**
   * 是否需要全量刷新
   * @returns
   */
  public needRefreshAll() {
    return this.refreshAll;
  }

  /**
   * 脏矩形的区域的数值转成整数
   * @param dirtyRect
   * @returns
   */
  dirtyRectToInteger(dirtyRect: Rect) {
    if (validateRect(dirtyRect)) {
      let rectX = dirtyRect.x;
      let rectY = dirtyRect.y;
      let rectW = dirtyRect.width;
      let rectH = dirtyRect.height;
      rectX = Math.round(rectX - 0.5);
      rectY = Math.round(rectY - 0.5);
      rectW = Math.round(rectW + 0.5);
      rectH = Math.round(rectH + 0.5);
      return { x: rectX, y: rectY, width: rectW, height: rectH };
    }
  }

  /**
   * 获取脏矩形内的子元素
   * @param dirtyRect
   * @param array
   * @returns
   */
  getElementInDirtyRect(dirtyRect, array: Array<IRenderItem>) {
    const waitDraw: IRenderItem[] = [];
    const arr = array || this.list.data;
    if (validateRect(dirtyRect)) {
      arr.forEach((element: IRenderItem) => {
        const rect = getIRenderMergeRect(element);
        if (validateRect(rect)) {
          if (isIntersect(rect, dirtyRect)) {
            // 和dirtyRect相交的element全部放到队列里
            waitDraw.push(element);
          }
        }
      });
    }
    return waitDraw;
  }

  /**
   * 绘制脏矩形内的元素
   * @param param
   */
  public drawInDirty(param: {
    ctx: CanvasRenderingContext2D;
    array: any[];
    rangeRect: Rect;
    matrix?: Matrix;
    needClear: boolean;
    needClip: boolean;
    needTransform?: boolean;
    initDirtyRect?: Rect;
  }) {
    const { ctx, array, rangeRect, matrix, needClear, needClip, needTransform } = param;
    const isNeedRefreshAll = this.needRefreshAll();
    // 变换矩阵
    const tempMatrix = matrix || new Matrix();
    // 获取拟矩阵，用来获取逻辑坐标
    const inverseMatrix = getInverseMatrix(tempMatrix);
    const temp = transformRect(rangeRect, inverseMatrix);
    let dirtyRect: Rect = this.tempDirtyRect;
    if (isNeedRefreshAll) {
      this.drawRectDataList = new List();
      dirtyRect = mergeRect(temp, dirtyRect);
    } else {
      this.dirtyList.forEach((item) => {
        this.drawRectDataList.quicklyFind((ele) => {
          if (ele?.element === item) {
            dirtyRect = mergeRect(dirtyRect, ele.rect);
          }
        });
        const rect = getIRenderMergeRect(item);
        dirtyRect = mergeRect(dirtyRect, rect);
      });

      const arr = this.drawRectDataList.toArray();
      const r = simpleFilter(arr, (item) => {
        if (isIntersect(item.rect, temp)) {
          return item;
        }
      });
      this.drawRectDataList = new List(r);
    }


    if (validateRect(dirtyRect)) {
      // 存在脏矩形
      dirtyRect =  rectAddPaddings(this.dirtyRectToInteger(dirtyRect), 1);
      // 获取在脏矩形内的元素
      const elements = this.getElementInDirtyRect(dirtyRect, array);
      ctx.save();
      if (needTransform) {
        // 变换画布
        applyTransformForContext(ctx, tempMatrix);
      }
      if (needClear) {
        // 清空脏矩形区域
        this.clearRect(ctx, dirtyRect);
      }
      // 绘制任务
      const drawTask = () => {
        const rArr = [];
        this.drawRectDataList?.forEach((item) => {
          if (item && !isIntersect(item.rect, dirtyRect)) {
            rArr.push(item);
          }
        });
        this.drawRectDataList = new List(rArr);
        elements.forEach((element: BasicRenderItem) => {
          const rect = getIRenderMergeRect(element);
          if (element.isVisible() && validateRect(rect)) {
            ctx.save();
            element.draw(ctx);
            ctx.restore();
            if (isNeedRefreshAll) {
              this.drawRectDataList.insert({ rect, element });
            } else {
              const oldItem: LayerRectData = this.drawRectDataList.quicklyFind((item) => {
                if (item.element === element) {
                  return item;
                }
              });
              if (oldItem) {
                oldItem.rect = rect;
              } else {
                this.drawRectDataList.insert({ rect, element });
              }
            }
          }
        });
      };

      if (needClip) {
        // 在裁剪区域内绘制图形
        clipDrawRect(ctx, () => {
          drawTask();
        }, dirtyRect);
      } else {
        drawTask();
      }
      ctx.restore();
    }

    this.refreshAll = false;
    this.clearDirtyList();
    this.tempDirtyRect = null;
  }
  /**
   * 绘制方法
   * @param ctx
   * @param rectInCanvas
   * @param matrix
   */
  public draw(ctx: CanvasRenderingContext2D, rectInCanvas: Rect, matrix?: Matrix, arrayData?: any[]) {
    const needTransform = true;
    const needClear = true;
    const needClip = true;
    const array = cloneArray(arrayData).concat(this.list.toArray());
    this.drawInDirty({
      ctx,
      array,
      rangeRect: rectInCanvas,
      matrix,
      needTransform,
      needClear,
      needClip,
    });
  }
  /**
   * 清除矩形区域
   * @param ctx
   * @param rect
   */
  public clearRect(ctx: CanvasRenderingContext2D, rect: Rect) {
    if (validateRect(rect)) {
      ctx.save();
      ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
      ctx.restore();
    }
  }
  /**
   * 是否失效
   * @returns
   */
  public isDirty() {
    return this.refreshAll || this.dirtyList.size() > 0;
  }
  /**
   * 销毁方法
   */
  public destroy() {
    // this.clearAll();
    this.dirtyList = new List();
    this.drawRectDataList = new List();
    this.list.forEach((item) => {
      item.leaveLayer(this, true);
    });
    this.list = new List();
  }
  /**
   * dirty时的回调
   * @param fun
   */
  public onDirty(fun) {
    this.dirtyCallback = fun;
  }
  /**
   * 更具坐标获取元素
   * @param pos
   * @returns
   */
  public getElementByPos(pos: PrimitivePoint) {
    const arr = this.list.toArray();
    for (let i = 0; i < arr.length; i++) {
      const ele = arr[i];
      const rect = ele.getRect();
      if (ele.isVisible() && isInRect(rect, pos.x, pos.y)) {
        if (ele.isInElement(pos, rect)) {
          if (ele.inHandleSelection(pos)) {
            return;
          }
          if (ele.inSelectSection(pos)) {
            return ele;
          }
        }
      }
    }
  }
}

export function toOtherLayer(item: BasicRenderItem, fromLayer: Layer,  toLayer: Layer) {
  if (item) {
    fromLayer?.makeRectDirty?.(item.getDirtyRect());
    toLayer.add(item);
  }
}
