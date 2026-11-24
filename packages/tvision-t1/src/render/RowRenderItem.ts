import LabelRenderItem from './colRenderItem';
/**
 * RowRenderItem
 */
export default class RowRenderItem {
  // 一个tr里有多个td,每个tr是一行
  public renderList: Array<LabelRenderItem>;
  // 尺寸大小
  public size;
  // x坐标
  public x;
  // y坐标
  public y;
  public constructor(items) {
    this.renderList = [];
    if (items) {
      items.forEach((item) => {
        if (item) {
          const labeRender = new LabelRenderItem(item.text, item.color, item.font, item.textStyle);
          this.renderList.push(labeRender);
        }
      });
    }
  }
  /**
   * 计算尺寸
   * @returns
   */
  public getSize() {
    let width = 0;
    let maxHeight = 0;
    if (!this.size) {
      this.renderList.forEach((item) => {
        const size = item.getSize();
        if (size) {
          // 高度为元素中的最高值
          if (maxHeight < size.height) {
            maxHeight = size.height;
          }
          // 宽度为子元素的宽度和
          width += size.width;
        }
      });
      this.size = { width, height: maxHeight };
    }
    return this.size;
  }
  /**
   * 设置左上角坐标
   * @param x
   * @param y
   */
  public setPosition(x, y) {
    this.x = x;
    this.y = y;
  }
  /**
   * 绘制方法
   * @param ctx
   */
  public draw(ctx) {
    let offsetX = this.x;
    const offsetY = this.y;
    const size: any = this.getSize();
    this.renderList.forEach((element) => {
      const elementSize = element.getSize();
      element.setPosition(offsetX, offsetY + (size.height - elementSize.height) / 2);
      // 下一个元素的x的值
      offsetX += elementSize.width;
    });
    this.renderList.forEach((element) => {
      // 依次绘制子元素
      element.draw(ctx);
    });
  }
}
