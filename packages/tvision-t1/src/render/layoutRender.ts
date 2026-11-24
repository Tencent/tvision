import BasicRenderItem from './BasicRenderItem';
import { calculatePosition } from '../utils/drawUtil';
import Rect, { RectSize } from '../interface/Rect';
import { convertToNum, quicklyForEach } from '../utils/commonUtil';

export default class LayoutRenderItem extends BasicRenderItem {
  rect;
  public calculateLayout(rect = {} as Rect) {
    const { x, y } = rect;
    this.x = x;
    this.y = y;
    this.width = rect.width;
    this.height = rect.height;
    const children = this.getChildren();
    // 调用父类方法
    this.setPosition(x, y);
    // 调用父类方法
    this.setWidth(rect.width);
    // 调用父类方法
    this.setHeight(rect.height);
    const allSize = this.getSize();
    const pos = calculatePosition(
      rect,
      allSize,
      // 水平居中，竖直居中
      { horizontal: 'middle', vertical: 'middle' },
      // 超出范围后仍保持在rect范围内居中
      { horizontal: 'middle', vertical: 'middle' },
    );
    let startX = pos.x;
    children.forEach((child: BasicRenderItem) => {
      const size = child.getSize();
      if (size.width) {
        child.calculateLayout({
          x: startX,
          y: pos.y,
          width: size.width,
          height: size.height,
        });
        // 水平排列
        startX = startX + size.width;
      }
    });
  }
  public getSize() {
    const children = this.getChildren();
    let maxHeight = 0;
    let width = 0;
    quicklyForEach(children, (child: BasicRenderItem) => {
      const size = child.getSize() as RectSize;
      // 高度为子元素的最大高度
      maxHeight = maxHeight < size.height ? convertToNum(size.height, 0) : maxHeight;
      // 宽度为子元素宽度之和
      width = size.width > 0 ? width + convertToNum(size.width, 0) : width;
    });
    return { width, height: maxHeight };
  }
}
