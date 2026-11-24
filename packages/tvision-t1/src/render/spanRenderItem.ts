import BasicRenderItem from './BasicRenderItem';

import { convertToNum, get } from '../utils/commonUtil';
import { FLOAT } from '../utils/constant';
import { RectSize } from '../interface/Rect';

/**
 * SpanRenderItem
 */
export default class SpanRenderItem extends BasicRenderItem {
  // 计算布局
  public calculateLayout(rect) {
    super.calculateLayout(rect);
    const x = get(rect, 'x');
    const y = get(rect, 'y');
    const children = this.getChildren();
    let leftX = x;
    let rightX = leftX + rect.width;
    this.setPosition(x, y);
    this.setWidth(rect.width);
    this.setHeight(rect.height);
    children.forEach((child: BasicRenderItem) => {
      const size = child.getSize();
      const float = child.getFloat();
      if (float === FLOAT.LEFT) {
        // float left
        child.calculateLayout({ x: leftX, y, width: size.width, height: size.height });
        leftX += size.width;
      } else {
        // float right
        child.calculateLayout({ x: rightX - convertToNum(size.width, 0), y, width: size.width, height: size.height });
        rightX -= convertToNum(size.width, 0);
      }
    });
  }
  /**
   * 获取尺寸
   * @returns
   */
  public getSize() {
    const children = this.getChildren();
    let maxHeight = 0;
    let width = 0;
    children.forEach((child: BasicRenderItem) => {
      const size = child.getSize() as RectSize;
      // 高度为子元素的最大导读
      maxHeight = maxHeight < size.height ? convertToNum(size.height, 0) : maxHeight;
      // 宽度为子元素的宽度之和
      width = size.width > 0 ? width + convertToNum(size.width, 0) : width;
    });
    return { width, height: maxHeight };
  }
}
