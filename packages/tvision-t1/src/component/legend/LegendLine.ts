import List from '../../utils/list';
import { LegendItem } from './legendItem';
/**
 * 一行图例
 */
export class LegendLine {
  // 宽度
  public width = 0;
  // 高度
  public height = 0;
  // x坐标
  public x = 0;
  // y坐标
  public y = 0;
  // 水平方向的对齐方式
  public align = 'middle';
  // 图例元素的列表
  public data: List<LegendItem> = new List();
  private optionManager;
  public setOptionManager(optionManager) {
    this.optionManager = optionManager;
  }
  /**
   * 获取一行图例的尺寸
   * @returns
   */
  public getInnerSize() {
    let maxHeight = 0;
    let width = 0;
    this.data.forEach((item: { getSize: () => any }) => {
      const size = item.getSize();
      if (size) {
        width += size.width;
        if (size.height > maxHeight) {
          maxHeight = size.height;
        }
      }
    });
    return { width, height: maxHeight };
  }
  /**
   * 设置对齐方式
   * @param align
   */
  public setAlign(align: string) {
    this.align = align;
  }
  /**
   * 计算位置
   */
  public calculate() {
    const innerSize = this.getInnerSize();
    let startX = this.x + (this.width - innerSize.width) / 2;
    const startY = this.y; // +((this.height - innerSize.height)/2);
    if (this.width > 0) {
      if (this.align === 'left') {
      // 左对齐
        startX = this.x;
      } else if (this.align === 'right') {
      // 右对齐
        startX = this.x + this.width - innerSize.width;
      }
    }

    let count = startX;
    const itemGap = this.optionManager.getFromOption('legend.itemGap', 0);
    this.data.forEach((item: { getSize: () => any; setPosition: (arg0: number, arg1: number) => void }) => {
      const size = item.getSize();
      item.setPosition(count, startY);
      // 累计宽度
      count += size.width;
      // 累计间隔
      count += itemGap;
    });
  }
  /**
   * 设置尺寸
   * @param width
   * @param height
   */
  public setSize(width: number, height: number) {
    this.width = width;
    this.height = height;
  }
  /**
   * 绘制方法
   * @param ctx
   */
  public draw(ctx: any) {
    this.data.forEach((item: { draw: (arg0: any) => void }) => {
      item.draw(ctx);
    });
  }
  /**
   * 设置左上交位置
   * @param x
   * @param y
   */
  public setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
}
