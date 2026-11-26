import BasicRenderItem from './BasicRenderItem';
import IRenderItem from '../interface/iRenderItem';
import { get, isPercent, isNum, equal, getByPath, getMax, convertToNum, checkSize, quicklyForEach } from '../utils/commonUtil';
import { mergeRect } from '../utils/drawUtil';

interface PrepareSize {
  value: number;
  grow: number;
  origin: number;
}

export default class TableRender extends BasicRenderItem {
  public rect;
  public widthPreparedArray: PrepareSize;
  public heightPreParedArray: PrepareSize;
  private getWidthArrayObj() {
    const array = this.getChildren();
    let maxCount = 0;
    const dimension = new Array(array.length);
    for (let i = 0; i < array.length; i++) {
      const tr: IRenderItem = array[i];
      const children = tr.getChildren();
      if (children.length > maxCount) {
        maxCount = children.length;
      }
      for (let j = 0; j < children.length; j++) {
        dimension[i] = dimension[i] || [];
        dimension[i][j] = children[j];
      }
    }
    const widthArray: Array<PrepareSize> = [];
    for (let j = 0; j < maxCount; j++) {
      for (let i = 0; i < array.length; i++) {
        const renderItem: BasicRenderItem = dimension[i][j];
        if (renderItem) {
          let originWidth = renderItem.getOriginWidth();
          const size = renderItem.getSize();
          const width = get(size, 'width');
          widthArray[j] = widthArray[j] || ({} as any);
          widthArray[j].value = widthArray[j].value > width ? widthArray[j].value : width;
          widthArray[j].grow = getMax(renderItem.getWidthGrow(), widthArray[j].grow);
          originWidth = isPercent(originWidth) ? parseFloat(originWidth) : undefined;
          widthArray[j].origin = widthArray[j].origin > originWidth ? widthArray[j].origin : originWidth;
        }
      }
    }
    for (let j = 0; j < widthArray.length; j++) {
      const widthObj = widthArray[j];
      if (!widthObj.value && equal(widthObj.origin, null)) {
        widthObj.origin = 100;
      }
      if (equal(widthObj.origin, null) && !isNum(widthObj.origin)) {
        delete widthObj.origin;
      }
    }
    return widthArray;
  }
  // private getWidthArrayObj() {
  //   const array = this.getChildren();
  //   let maxCount = 0;
  //   const dimension = new Array(array.length);
  //   for (let i = 0; i < array.length; i++) {
  //     const tr: IRenderItem = array[i];
  //     const children = tr.getChildren();
  //     if (children.length > maxCount) {
  //       maxCount = children.length;
  //     }
  //     for (let j = 0; j < children.length; j++) {
  //       dimension[i] = dimension[i] || [];
  //       dimension[i][j] = children[j];
  //     }
  //   }
  //   const widthArray: Array<{
  //     width: number;
  //     originWidth: string | number;
  //     widthGrow: number;
  //   }> = [];
  //   for (let j = 0; j < maxCount; j++) {
  //     for (let i = 0; i < array.length; i++) {
  //       const renderItem: IRenderItem = dimension[i][j];
  //       if (renderItem) {
  //         let originWidth = renderItem.getOriginWidth();
  //         const size = renderItem.getSize();
  //         const width = get(size, 'width');
  //         widthArray[j] = widthArray[j] || ({} as any);
  //         widthArray[j].width = widthArray[j].width > width ? widthArray[j].width : width;
  //         widthArray[j].widthGrow = getMax(renderItem.getWidthGrow(), widthArray[j].widthGrow);
  //         originWidth = isPercent(originWidth) ? parseFloat(originWidth) : undefined;
  //         widthArray[j].originWidth = widthArray[j].originWidth > originWidth
  //           ? widthArray[j].originWidth : originWidth;
  //       }
  //     }
  //   }
  //   for (let j = 0; j < widthArray.length; j++) {
  //     const widthObj = widthArray[j];
  //     if (!widthObj.width && equal(widthObj.originWidth, null)) {
  //       widthObj.originWidth = 100;
  //     }
  //     if (equal(widthObj.originWidth, null) && !isNum(widthObj.originWidth)) {
  //       delete widthObj.originWidth;
  //     }
  //   }
  //   return widthArray;
  // }

  public convert(widthArray: Array<PrepareSize>, width) {
    let totalWidth = width;
    const newWidthArray: any = [];
    const indexMap = {};
    let totalPercent = 0;
    let useWidth = 0;
    for (let i = 0; i < widthArray.length; i++) {
      const widthObj = widthArray[i];
      if (!equal(widthObj.origin, null)) {
        totalPercent += widthObj.origin;
        indexMap[i] = widthObj.origin;
      } else {
        newWidthArray[i] = widthObj.value;
        useWidth += widthObj.value;
      }
    }

    if (!isNum(width)) {
      if (totalPercent > 0 && totalPercent < 100) {
        totalWidth = useWidth / (1 - totalPercent);
        const remaining = totalWidth - useWidth;
        for (const index of Object.keys(indexMap)) {
          const value = indexMap[index];
          const percent = value / 100;
          newWidthArray[index] = percent * remaining;
        }
      } else {
        for (const index of Object.keys(indexMap)) {
          newWidthArray[index] = Infinity;
        }
      }
    } else {
      const remaining = width - useWidth;
      let remainingPercent = 100;
      for (const index of Object.keys(indexMap)) {
        let value = indexMap[index];
        if (remainingPercent > 0 && remaining > 0) {
          if (remainingPercent >= value) {
            remainingPercent = remainingPercent - value;
          } else {
            value = remainingPercent;
          }
        } else {
          value = 0;
        }
        const percent = value / 100;
        newWidthArray[index] = percent * remaining;
      }
    }
    return newWidthArray;
  }

  public getRect() {
    if (!this.rect || this.needCalculate === true) {
      this.calculateLayout();
    }
    const children = this.getChildren();
    children.forEach((child: any) => {
      const r = child.getRect();
      this.rect = mergeRect(r, this.rect);
    });
    return this.rect;
  }

  public getSize() {
    // return this.getRect();
    let maxHeight = 0;
    let maxWidth = 0;
    quicklyForEach(this.getChildren(), (child) => {
      const size = child?.getSize?.();
      if (checkSize(size)) {
        const width = convertToNum(size.width, 0);
        const height = convertToNum(size.height, 0);
        if (width > maxWidth) {
          maxWidth = width;
        }
        maxHeight = maxHeight + height;
      }
    });

    return {
      width: maxWidth,
      height: maxHeight,
    };
  }

  public calculate() {
    this.calculateLayout();
  }
  public calculateLayout() {
    const children = this.getChildren();
    let height = 0;
    const widthArrayObj = this.getWidthArrayObj();
    const widthArray = this.convert(widthArrayObj, this.width);
    children.forEach((child: any) => {
      if (child.setWidthArray) {
        child.setWidthArray(widthArray);
      }
      const childSize = child.getSize();
      const childHeight = getByPath(childSize, ['height'], 0);
      const rect = { x: this.x, y: this.y + height, width: this.width, height: childHeight };
      child.calculateLayout(rect);
      height += childHeight;
    });
    this.rect = { x: this.x, y: this.y, height, width: this.width };
    this.needCalculate = false;
  }
  public draw(ctx) {
    if (!this.isVisible()) {
      return;
    }
    const children = this.getChildren();
    let height = 0;
    const widthArrayObj = this.getWidthArrayObj();
    const widthArray = this.convert(widthArrayObj, this.width);
    children.forEach((child: any) => {
      if (child.setWidthArray) {
        child.setWidthArray(widthArray);
      }
      const childSize = child.getSize();
      const childHeight = get(childSize, 'height', 0);
      const rect = { x: this.x, y: this.y + height, width: this.width, height: childHeight };
      child.draw(ctx, rect);
      height += childHeight;
    });
  }
}
