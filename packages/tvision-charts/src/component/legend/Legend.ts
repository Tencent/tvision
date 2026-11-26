import eventHandler from '../../event/EventHandler';
import BasicRenderItem from '../../render/BasicRenderItem';
import { convertToNum, getMax } from '../../utils/commonUtil';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
import { isInRect, mergeRect, validateRect } from '../../utils/drawUtil';
import List from '../../utils/list';
import { LegendItem } from './legendItem';
import { LegendLine } from './LegendLine';

export class Legend {
  // 所处的容器
  public localElement: BasicRenderItem;
  // 宽度
  public width: number = 0;
  // 内部宽度
  public innerWidth = 0;
  // x坐标
  public x: number = 0;
  // y坐标
  public y: number = 0;
  // 高度
  public height: number;
  // 子元素map
  public itemMap: { [x: string]: any };
  // 渲染列表
  public renderList: any[];
  // 子元素
  public items: any[];
  // 字体
  public font = `12px ${DEFAULT_FONT_FAMILY}`;
  // 文字颜色
  public fontColor: any;
  // 对齐方式
  public align = 'right';
  // 是否有滚动条
  public scroll = false;
  // 不可见
  public invisible = false;
  public eventHandler: eventHandler;
  public legendLines: List<LegendLine> = new List();
  private paddingBottom: number;
  private optionManager;
  // 类型
  private type: string;
  public constructor(width: number) {
    this.width = width;
    this.itemMap = {};
    this.height = 0;
    this.paddingBottom = 20;
    // this._needRefresh = true;
    this.renderList = [];
    this.items = [];
  }

  public setOptionManager(optionManager) {
    this.optionManager = optionManager;
  }
  /**
 * 设置坐标
 * @param startX
 * @param startY
 */
  public setPosition(startX: number, startY: number) {
    this.x = startX;
    this.y = startY;
  }
  public setEventHandler(eventHandler: eventHandler) {
    this.eventHandler = eventHandler;
  }
  /**
   * 设置外部容器
   * @param localElement
   */
  public setLocalElement(localElement: BasicRenderItem) {
    this.localElement = localElement;
  }
  /**
   * 设置为滚动
   * @param flag
   */
  public setScroll(flag: boolean) {
    this.scroll = flag;
  }
  /**
   * 设置类别
   * @param type
   */
  setType(type) {
    this.type = type;
  }
  /**
   * 获取类别
   * @returns
   */
  getType() {
    return this.type;
  }
  /**
   * 设置对齐方式
   * @param align
   */
  public setAlign(align: string) {
    if (align !== this.align) {
      this.align = align;
      this.calculate();
    }
  }
  /**
   * 计算布局
   */
  public calculate() {
    if (this.getType() === 'scroll') {
      // FIX ME
      this.adjustOneLine();
    } else {
      if (this.align === 'left') {
        this.alignLeft();
      } else if (this.align === 'right') {
        this.alignRight();
      } else {
        this.alignMiddle();
      }
    }
  }
  /**
   * 所有的图例展示为一行，不超过给定宽度就水平居中，超过则左对齐
   */
  public adjustOneLine() {
    // FIX ME
    this.renderList = [];
    const line = new LegendLine();
    line.setOptionManager(this.optionManager);
    for (let i = 0; i < this.items.length; i++) {
      const legendItem = this.items[i];
      line.data.insert(legendItem);
    }
    const lineSize = line.getInnerSize();
    this.height = lineSize.height || 0;
    this.innerWidth = lineSize.width;
    line.setPosition(this.x, this.y);
    this.legendLines = new List();
    this.legendLines.insert(line);
    if (this.innerWidth > this.width) {
      line.setAlign('left');
      line.calculate();
      for (let i = 0; i < this.items.length; i++) {
        const legendItem = this.items[i];
        this.renderList.push(legendItem);
      }
    } else {
      this.alignMiddle();
    }
  }
  public alignMiddle() {
    let width = 0;
    this.renderList = [];
    let height = 0;
    const list = new List<LegendLine>();
    let line: any = new LegendLine();
    line.setOptionManager(this.optionManager);
    const itemGap = this.optionManager.getFromOption('legend.itemGap', 0);
    for (let i = 0; i < this.items.length; i++) {
      const legendItem = this.items[i];
      const size = legendItem.getSize();
      if (!line) {
        line = new LegendLine();
        line.setOptionManager(this.optionManager);
      }
      if (this.width < width + size.width && this.width > 0) {
        // 换行
        if (line.data.size() === 0) {
          line.data.insert(legendItem);
          list.insert(line);
          line = null;
          width = 0;
        } else {
          list.insert(line);
          line = new LegendLine();
          line.setOptionManager(this.optionManager);
          line.data.insert(legendItem);
          width = size.width;
        }
      } else {
        width += (size.width + itemGap);
        line.data.insert(legendItem);
      }
      this.renderList.push(legendItem);
    }
    if (line?.data?.size?.() > 0) {
      list.insert(line);
      line = null;
    }
    list.forEach((line: LegendLine, index: number) => {
      const size = line.getInnerSize();
      line.setSize(this.width, size.height);
      const adjustX = ((line.data.size() - 1) * itemGap) / 2; // 图例总宽度增加了个数减一的itemGap，需要对此调整x值以保持居中
      const adjustY = index === list.size() - 1 ? 0 : itemGap / 2; // 多行图例也取itemGap的一半来设置行间距
      line.setPosition(this.x - adjustX, this.y + height);
      height += (size.height + adjustY);
      line.calculate();
    });
    this.height = height;
    this.legendLines = list;
  }
  /**
   * 计算顺序
   * @returns
   */
  public calculateOrder() {
    // 预先确认每一行的legendItem，上方右对齐，每一行的item索引需要颠倒
    let height = 0;
    let width = 0;
    let maxHeight = 0;
    const orders: any = [];
    const order: any = [];

    for (let i = 0; i < this.items.length; i++) {
      const legendItem = this.items[i];
      const size = legendItem.getSize();
      if (size.width > this.width && width <= 0) {
        height = height + size.height;
        width = 0;
        maxHeight = 0;
        orders.push(i);
      } else {
        if (this.width < width + size.width) {
          height = height + maxHeight;
          maxHeight = size.height;
          width = size.width;
          while (order.length > 0) {
            // 换行前颠倒索引，后进先出
            orders.push(order.pop());
          }
          order.push(i);
        } else {
          width += size.width;
          maxHeight = maxHeight === 0 || maxHeight < size.height ? size.height : maxHeight;
          order.push(i);
        }
      }
    }
    while (order.length > 0) {
      // 最后一行颠索引， 后进先出
      orders.push(order.pop());
    }
    return orders;
  }
  /**
   * 返回图例所在的矩形
   */
  public getRect() {
    let rect;
    this.renderList.forEach((item) => {
      rect  = mergeRect(rect, item.getRect());
    });
    return rect;
  }

  /**
   * 返回图例所在的矩形
   */
  public getRectExtend() {
    return { x: this.x - 10, y: this.y - 10, width: this.width + 20, height: this.height + 20 };
  }
  public getInnerWidth() {
    let width = 0;
    this.legendLines.forEach((item: LegendLine) => {
      const size = item.getInnerSize();
      width = getMax(size?.width, width);
    });
    return this.innerWidth || width;
  }
  public getWidth() {
    return this.width;
  }
  public alignLeft = function () {
    // 上方左对齐
    let height = 0;
    let width = 0;
    let maxHeight = 0;
    this.renderList = [];
    const itemGap = this.optionManager.getFromOption('legend.itemGap', 0);
    const lines = new List();
    let line = new LegendLine();
    for (let i = 0; i < this.items.length; i++) {
      const legendItem = this.items[i];
      const size = legendItem.getSize();
      if (size.width > this.width && width <= 0) {
        legendItem.setPosition(this.x, this.y + height);
        height = height + size.height;
        width = 0;
        maxHeight = 0;
        if (line.data.size() > 0) {
          lines.insert(line);
        }
        line = new LegendLine();
        line.setOptionManager(this.optionManager);
      } else {
        if (this.width < width + size.width) {
          height = height + maxHeight + (itemGap / 2);
          legendItem.setPosition(this.x, this.y + height);
          maxHeight = size.height;
          width = size.width + itemGap;
          if (line.data.size() > 0) {
            lines.insert(line);
          }
          line = new LegendLine();
          line.setOptionManager(this.optionManager);
        } else {
          legendItem.setPosition(this.x + width, this.y + height);
          width += (size.width + itemGap);
          maxHeight = maxHeight === 0 || maxHeight < size.height ? size.height : maxHeight;
        }
      }
      line.data.insert(legendItem);
      this.renderList.push(legendItem);
    }
    if (line.data.size() > 0) {
      lines.insert(line);
    }
    this.height = height + maxHeight;
    this.legendLines = lines;
  };

  public alignRight = function () {
    // 上方右对齐
    let height = 0;
    let width = 0;
    let maxHeight = 0;
    // 调整绘制顺序
    this.renderList = [];
    const orders = this.calculateOrder();
    const itemGap = this.optionManager.getFromOption('legend.itemGap', 0);
    const lines = new List();
    let line = new LegendLine();
    for (let i = 0; i < orders.length; i++) {
      const index = orders[i];
      const legendItem = this.items[index];
      const size = legendItem.getSize();
      if (size.width > this.width && width <= 0) {
        legendItem.setPosition(this.x, this.y + height);
        height = height + size.height;
        width = 0;
        maxHeight = 0;
        if (line.data.size() > 0) {
          lines.insert(line);
        }
        line = new LegendLine();
        line.setOptionManager(this.optionManager);
      } else {
        if (this.width < width + size.width) {
          height = height + maxHeight + itemGap / 2;
          legendItem.setPosition(this.x + this.width - size.width, this.y + height);
          maxHeight = size.height;
          width = size.width + itemGap;
          if (line.data.size() > 0) {
            lines.insert(line);
          }
          line = new LegendLine();
          line.setOptionManager(this.optionManager);
        } else {
          width += size.width;
          legendItem.setPosition(this.x + this.width - width, this.y + height);
          maxHeight = maxHeight === 0 || maxHeight < size.height ? size.height : maxHeight;
          width += itemGap;
        }
      }
      this.renderList.push(legendItem);
      line.data.insert(legendItem);
    }
    this.height = height + maxHeight;
    if (line.data.size() > 0) {
      lines.insert(line);
    }
    this.legendLines  = line;
  };
  /**
 * 设置字体
 * @param font
 */
  public setFont(font: string) {
    this.font = font;
  }
  /**
   * 设置文字颜色
   * @param fontColor
   */
  public setFontColor(fontColor: any) {
    this.fontColor = fontColor;
  }
  /**
   * 设置宽度
   * @param width
   */
  public setWidth(width: number) {
    this.width = width;
  }
  /**
 * 增加图例元素
 * @param legendItems
 */
  public addLegends(legendItems: string | any[]) {
    let success: boolean;
    if (legendItems instanceof Array) {
      for (let i = 0; i < legendItems.length; i++) {
        const legendItem = legendItems[i];
        if (legendItem instanceof LegendItem) {
          legendItem.setEventHandler(this.eventHandler);
          const name = legendItem.getName();
          if (name && !this.itemMap[name]) {
            this.items.push(legendItem);
            this.itemMap[name] = legendItem;
            success = true;
          }
        }
      }
    }
    if (success) {
      this.calculate();
      if (this.localElement) {
        this.localElement.dirtyItself();
      }
    }
  }
  /**
  * 设置legend子元素
  * @param legendItems
  */
  public setLegends(legendItems: any) {
    this.itemMap = {};
    this.items = [];
    this.addLegends(legendItems);
  }

  /**
   * 获取图例项列表（供 chart 快照/恢复图例的点击状态）
   */
  public getLegendItemList() {
    return this.renderList;
  }
  /**
 * 移除legend子元素
 * @param name
 */
  public removeLegend(name: string | number) {
    let success: boolean;
    if (this.itemMap[name]) {
      const legendItem = this.itemMap[name];
      const index = this.items.indexOf(legendItem);
      if (index >= 0) {
        this.items.splice(index, 1);
        success = true;
      }
      delete this.itemMap[name];
    }
    if (success) {
      this.calculate();
      if (this.localElement) {
        this.localElement.dirtyItself();
      }
    }
  }
  /**
 * 更新颜色
 * @param name
 * @param color
 */
  public updateColor(name: any, color: any) {
    this.renderList.forEach((item: { getName: () => any; setColor: (arg0: any) => void }) => {
      if (item.getName() === name) {
        item.setColor(color);
        return;
      }
    });
  }
  /**
 * 绘制方法
 * @param ctx
 * @returns
 */
  public draw(ctx: any) {
    if (this.invisible) {
      return;
    }
    // this.clearRect()
    for (let i = 0; i < this.renderList.length; i++) {
      const item = this.renderList[i];
      item.draw(ctx);
    }
  }
  /**
 * 刷新
 */
  public refresh() {
    if (this.localElement) {
      this.localElement.dirtyItself();
    }
  }

  /**
   * 获取高度
   * @returns
   */
  public getHeight() {
    return this.height + convertToNum(this.optionManager.getFromOption('legend.bottom'), this.paddingBottom);
  }
  public getLegendItemByPos(x: number, y: number) {
    const legendRect = this.getRect();
    if (validateRect(legendRect) && isInRect(legendRect, x, y)) {
      const innerWidth = Math.max(this.getInnerWidth(), this.getWidth());
      legendRect.width = innerWidth;
      for (let i = 0; i < this.renderList.length; i++) {
        const legendItem = this.renderList[i];
        const rect = legendItem.getRect();
        if (rect && isInRect(rect, x, y)) {
          return legendItem;
        }
      }
    }
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    return !this.invisible;
  }
  /**
   * 设置是否可见
   * @param flag
   * @param notFire
   */
  public setVisible(flag: boolean, notFire = false) {
    if (this.invisible !== !flag) {
      this.invisible = !flag;
      if (!notFire && this.eventHandler) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'visible', source: this });
      }
    }
  }
}
