import { checkPoint, quicklyForEach } from '../utils/commonUtil';
import IRenderItem from '../interface/iRenderItem';
import List from '../utils/list';
import PrimitivePoint from '../interface/PrimitivePoint';
import EventHandler, { getEventPosition } from './EventHandler';
import BasicRenderItem from '../render/BasicRenderItem';
import { getDirectionInRect, validateRect } from '../utils/drawUtil';
import { Direction } from '../utils/constant';
import { VirtualFlexLayout } from '../render/FlexLayout';
import { Layer } from '../view/Layer';
import { vectorAdd, vectorSub } from '../utils/vectorUtil';


export default class SelectManager {
  // 选中标志
  private selectFlag = false;
  private mouseDownPosition: PrimitivePoint;
  // 元素列表
  private list = new List<IRenderItem>();
  private eventHandler: EventHandler;
  // 图层
  private layer: Layer;
  // 布局元素
  private layout: VirtualFlexLayout;
  constructor() {
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseUp = this.handleMouseUp.bind(this);
  }
  /**
   * 设置图层
   * @param layer
   */
  setLayer(layer) {
    this.layer = layer;
  }
  /**
   * 设置布局容器
   * @param layout
   */
  setLayout(layout) {
    this.layout = layout;
  }
  /**
   * 设置选中标志
   * @param flag
   */
  public setSelect(flag: boolean) {
    this.selectFlag = !!flag;
  }
  /**
   * 是否选中
   * @returns
   */
  public isSelect() {
    return this.selectFlag;
  }

  setEventHandler(handle: EventHandler) {
    this.eventHandler = handle;
  }

  public setMouseDownPos(pos: PrimitivePoint | null) {
    this.mouseDownPosition = pos;
  }
  /**
   * 获取鼠标按下位置
   * @returns
   */
  public getMouseDownPos() {
    return this.mouseDownPosition;
  }
  /**
  * 选中元素
  * @param elements
  */
  selects(elements: Array<IRenderItem>) {
    const copy = elements.concat();
    this.list.data = copy;
    if (this.eventHandler) {
      this.eventHandler.dispatchEvent('select', copy.concat());
    }
  }
  /**
   * 取消选中
   * @param elements
   * @returns
   */
  unSelect(elements: Array<IRenderItem>) {
    let result = [];
    quicklyForEach(elements, (element) => {
      result = result.concat(this.list.remove(element));
    });
    if (result.length > 0 && this.eventHandler) {
      this.eventHandler.dispatchEvent('unselect', result);
    }
    return result;
  }

  public setCanSelected(flag) {
    this.selectFlag = flag;
  }
  /**
 * 获取选中的元素
 * @returns
 */
  public getSelectElements() {
    return this.list.toArray();
  }
  /**
   * 处理mousedown
   * @param event
   * @returns
   */
  public handleMouseDown(event: MouseEvent) {
    if (!this.layer) {
      return;
    }
    const pos = getEventPosition(event);
    const element: IRenderItem = this.layer.getElementByPos(pos);
    if (element instanceof BasicRenderItem) {
      const rect = element.getRect();

      if (validateRect(rect)) {
        element.setProps(['originPos'], { x: rect.x, y: rect.y });
      }
      this.selects([element]);
      this.setSelect(true);
      this.setMouseDownPos({ x: pos.x, y: pos.y });
    }
  }
  /**
   * 处理mouseup
   * @param event
   */
  public handleMouseUp(event: MouseEvent) {
    const pos = getEventPosition(event);
    this.setSelect(false);
    const selectElements = this.getSelectElements();
    const element = selectElements?.[0];
    this.setMouseDownPos(null);
    if (this.layout) {
      const targets = this.layout.getChildrenByPos(pos, [element]);
      const target: IRenderItem = targets?.[0];
      if (target && element && target !== element) {
        const parent = element.getParent();
        if (parent instanceof BasicRenderItem) {
          parent.remove(element);
        }
        const targetRect = target.getRect();
        const direction = getDirectionInRect(targetRect, pos);
        this.layout.insertChildWithDirection(target, element, direction as Direction);
        this.layout.removeEmptyChildren();
      }
      this.layout.recalculateLayout();
    }
    this.selects([]);
    this.setSelect(false);
  }
  /**
   * 处理mousemove
   * @param event
   */
  public handleMouseMove(event: MouseEvent) {
    const pos = getEventPosition(event);
    if (this.isSelect()) {
      const elements = this.getSelectElements();
      const mouseDownPos = this.getMouseDownPos();
      if (checkPoint(mouseDownPos)) {
        const vector = vectorSub(pos, mouseDownPos);
        elements.forEach((element: IRenderItem) => {
          const originPos = element.getProps(['originPos']);
          if (checkPoint(originPos)) {
            const newPos = vectorAdd(originPos, vector);
            const rect = element.getRect();
            if (validateRect(rect)) {
              const newRect = { x: newPos.x, y: newPos.y, width: rect.width, height: rect.height };
              element.calculateLayout(newRect);
              element.setRect(newRect);
              element.dirtyItself();
            }
          }
        });
      }
    }
  }
}
