import { removeDom, simpleFilter } from '../../utils/commonUtil';
import Rect from '../../interface/Rect';
import BasicRenderItem from '../../render/BasicRenderItem';

/**
 * div实现的legend
 */
export default class DivLegend extends BasicRenderItem {
  // legend的dom节点
  private ele: HTMLElement;

  container: HTMLElement;
  // data数组
  arr: Array<{name: string; color: string;}>;
  setOuterDom(ele) {
    this.ele = ele;
  }
  /**
   * 设置临时宽度
   * @param width
   */
  setTempWidth(width) {
    this.tempWidth = width;
  }
  /**
   * 计算预设尺寸
   * @returns
   */
  public applySize(): { width: number; height: number; maxWidth?: number; maxHeight?: number; } {
    return { width: this.tempWidth, height: 150 };
  }
  /**
   * 计算布局
   * @param rect
   */
  public calculateLayout(rect: Rect): void {
    super.calculateLayout(rect);
    if (this.ele) {
      if (!this.container) {
        this.container = document.createElement('DIV');
        this.container.style.display = 'inline-block';
        this.container.style.position = 'relative';
        this.container.style.overflow = 'scroll';
      }
      if (!this.ele.contains(this.container)) {
        this.ele.appendChild(this.container);
      }
      this.container.innerHTML = this.createLegendStr();
      this.container.style.top = `${rect.y}px`;
      this.container.style.left = `${rect.x}px`;
      this.container.style.width = `${rect.width}px`;
      this.container.style.height = `${rect.height}px`;
    }
  }
  /**
   * 图例的innerHTML
   * @returns
   */
  createLegendStr() {
    const htmlStr =  simpleFilter(this.arr, (item) => {
      const s = this.createItem(item.name, item.color);
      return s;
    }).join('');
    return htmlStr;
  }

  createItem(str, color) {
    return `<div style="display: inline-block;">
    <div style="display:flex;flex-wrap:nowrap;flex-direction: row;align-items: center;">
        <div style="display:inline-block;width:10px;height:10px;background-color: ${color};border-radius: 50%;"></div>
        <div style="display:inline-block;">${str}</div>
    </div>
</div>`;
  }
  /**
   * 销毁方法
   */
  public destroy(): void {
    if (this.ele?.contains?.(this.container)) {
      removeDom(this.container, this.ele);
    }
    this.container = null;
  }
}
