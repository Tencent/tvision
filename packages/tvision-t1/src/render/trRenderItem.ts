import BasicRenderItem from './BasicRenderItem';
import { get } from '../utils/commonUtil';
import { mergeRect } from '../utils/drawUtil';

export default class TRRenderItem extends BasicRenderItem {
  public parent;
  public col;
  public widthArray;
  public size;
  public rect;
  public constructor(child: BasicRenderItem = null) {
    super();
    if (child instanceof BasicRenderItem) {
      this.add(child);
    }
  }
  public getParent() {
    return this.parent;
  }
  public setParent(parent) {
    this.parent = parent;
  }
  public calculateSize() {}

  public getRect() {
    const children = this.getChildren();
    let childRect;
    children.forEach((child: any) => {
      childRect = mergeRect(child.getRect(), childRect);
    });
    // if (childRect) {
    //   childRect.x -= this.paddings.paddingLeft;
    //   childRect.y -= this.paddings.paddingTop;
    //   childRect.width += this.paddings.paddingLeft + this.paddings.paddingRight;
    //   childRect.height += this.paddings.paddingTop + this.paddings.paddingBottom;
    // }
    return childRect;
  }

  public getSize() {
    const children = this.getChildren();
    let maxHeight = 0;
    let width = 0;
    children.forEach((child) => {
      const size = child.getSize();
      const cHeight = get(size, 'height');
      const cWidth = get(size, 'width');
      if (child.isVisible()) {
        maxHeight = cHeight > maxHeight ? cHeight : maxHeight;
        width += cWidth;
      }
    });
    return {
      width: width + this.paddings.paddingLeft + this.paddings.paddingRight,
      height: maxHeight + this.paddings.paddingTop + this.paddings.paddingBottom,
    };
  }
  public getWidth() {
    /*  if (!this.size) {
           this.size = this.calculateSize();
         }
         return this.size.width; */
    const size = this.getSize();
    return get(size, 'width');
  }
  public getHeight() {
    /* if (!this.size) {
          this.size = this.calculateSize();
        }
        return this.size.height; */
    const size = this.getSize();
    return get(size, 'height');
  }

  public calculateLayout(rect) {
    const children = this.getChildren();
    let x = rect.x + this.paddings.paddingLeft;
    const y = rect.y + this.paddings.paddingTop;
    let height = rect.height || 0;
    height = height - (this.paddings.paddingBottom + this.paddings.paddingTop);
    if (height < 0) {
      height = 0;
    }
    children.forEach((child, index) => {
      const width = this.widthArray[index] || 0;
      if (child && width) {
        const childRect = { x, y, width, height };
        child.calculateLayout(childRect);
        x += width;
      }
    });
    this.rect = rect;
  }

  public draw(ctx, rect) {
    const children = this.getChildren();
    let { x } = rect;
    const { y } = rect;
    children.forEach((child, index) => {
      const width = this.widthArray[index] || 0;
      if (child && width) {
        const childRect = { x, y, width, height: rect.height };
        child.draw(ctx, childRect);
        x += width;
      }
    });
  }
  public setCol(col) {
    this.col = col;
  }
  public setWidthArray(widthArray = []) {
    this.widthArray = widthArray.concat();
  }
}
