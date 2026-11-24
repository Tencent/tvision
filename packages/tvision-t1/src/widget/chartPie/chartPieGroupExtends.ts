import List from '../../utils/list';
import Rect from '../../interface/Rect';
import { checkSize, getCommonRect, getRectCenter, quicklyFindInArray, quicklyForEach, simpleFilter } from '../../utils/commonUtil';
import { calculateRectLeftTopPosition, drawLine, mergeRect, validateRect } from '../../utils/drawUtil';
import { calculateTextPosition, getRectYDistance, Id2TextRenderObjectItem } from './chartPieCommon';
import MultiRotateTextRender from '../../render/multiRotateTextRender';

export function GroupingAndAdjustOuterRect(
  arr: Id2TextRenderObjectItem[],
  centerX: number,
  centerY: number,
  radius: number,
  rangeRect: Rect,
) {
  const lefts: Array<Id2TextRenderObjectItem> = [];
  const rights: Array<Id2TextRenderObjectItem> = [];
  quicklyForEach(arr, (item) => {
    if (item.visible) {
      if (item.horizontal === 'right') {
        rights.push(item);
      } else {
        lefts.unshift(item);
      }
    }
  });
  labelLayoutOuterRect(lefts, centerX, centerY, radius, rangeRect, true);
  labelLayoutOuterRect(rights, centerX, centerY, radius, rangeRect, false);
}

/** 保持label从上倒下排列在矩形两侧，当一列label被填满时，矩形范围把这列label包含进去，
  剩下的label继续排列在两侧，从而使label与圆、label之间不重叠
  @param item 目前正在处理的label
  @param hasHandle 已经处理的label
  @param isLeft label是否处于矩形右侧
*/
function adjustByUnTouchRect(
  item: Id2TextRenderObjectItem,
  // hasHandle: Id2TextRenderObjectItem[],
  hasHandleTop: Id2TextRenderObjectItem[],
  hasHandleBottom: Id2TextRenderObjectItem[],
  unTouchRect: Rect,
  isLeft = false,
) {
  // const temp = hasHandle.concat();
  const temp = hasHandleTop.concat(hasHandleBottom);
  let topY = unTouchRect.y;
  let bottomY = unTouchRect.y + unTouchRect.height;
  const startX = isLeft ? unTouchRect.x : unTouchRect.x + unTouchRect.width;
  const textRenderObj = item;
  // // 相对矩形中心处于上方的label
  // const bottom: Id2TextRenderObjectItem[] = [];
  // // 相对矩形中心处于下方的label
  // const top: Id2TextRenderObjectItem[] = [];
  const targetRect = textRenderObj.rect;
  textRenderObj.tempRect = {
    ...targetRect,
  };

  const rectCenter = getRectCenter(targetRect);
  // 在矩形范围左侧的label相对于pos右对齐，在右侧的相对pos左对齐
  const textAlign = isLeft ? 'right' : 'left';
  const pos = calculateRectLeftTopPosition({ width: targetRect.width, height: 0 }, startX, rectCenter.y, textAlign, 'middle');
  // 修改label左上角位置
  textRenderObj.tempRect.x = pos.x;
  if (temp?.length == 0) {
    // 已处理的label数量为0
    if (targetRect.y + targetRect.height > bottomY) {
      // 超出下方则往上移
      textRenderObj.tempRect.y = bottomY - targetRect.height;
    }
    if (targetRect.y < topY) {
      // 超出上方则往下移
      textRenderObj.tempRect.y = topY;
    }
    textRenderObj.rect = { ...textRenderObj.tempRect };
    // 如果文字超出矩形的高度，只保一个方向不超出
    return true;
  }

  hasHandleBottom.forEach((item) => {
    const { rect } = item;
    bottomY -= rect.height;
  });
  hasHandleTop.forEach((item) => {
    const { rect } = item;
    topY += rect.height;
  });

  // temp.forEach((item) => {
  //   const { rect } = item;
  //   if (item.vertical === 'bottom') {
  //     bottomY -= rect.height;
  //     bottom.unshift(item);
  //   } else {
  //     topY += rect.height;
  //     top.push(item);
  //   }
  // });

  // 计算上下方的label在不重叠的情况下，是否还有位置留给textRenderObj
  if (bottomY - topY < targetRect.height) {
    // 已经没有可用位置
    return false;
  }

  const newTop = hasHandleTop.concat();
  newTop.push(textRenderObj);
  const array = newTop.concat(hasHandleBottom);
  // 保证所有label的上方不超过unTouchRect.y，并且label上下之间不重叠，不保证所有label不超过下方
  moveDown(array, unTouchRect.y);
  const newArray: Id2TextRenderObjectItem[] = [];
  while (array.length > 0) {
    newArray.push(array.pop());
  }
  // 第二次移动，保证label的下方不超过矩形的下方，并且label上下之间不重叠
  moveUp(newArray, unTouchRect.y + unTouchRect.height);


  // 经过两次移动，label不会超出上下方，label没有重叠
  newArray.forEach((item) => {
    // 保存好移动后的位置tempRect
    // eslint-disable-next-line no-param-reassign
    item.rect = item.tempRect;
  });
  return true;
}
/**
 * 从topY开始，所有的label往下移动
 *
 * @param array label数组
 * @param topY 屏幕上，label不能处于topY的上方
 */
function moveDown(array: Id2TextRenderObjectItem[], topY: number) {
  let newY = topY;
  for (let i = 0; i < array.length; i++) {
    const item = array[i];
    const rect = item.tempRect;
    const height = getRectYDistance({ y: newY }, rect);
    if (height < 0) {
      // 发生重叠，当前item在屏幕上位置下移
      item.tempRect.y = item.tempRect.y - height;
    }
    newY = item.tempRect.y + item.tempRect.height;
  }
}

/**
 * 从bottomY开始，搜有label往上移动
 *
 * @param array label数组
 * @param bottomY 屏幕上，label不能处于topY的下方
 */
function moveUp(array: Id2TextRenderObjectItem[], bottomY: number) {
  let newY = bottomY;
  for (let i = 0; i < array.length; i++) {
    const item = array[i];
    const rect = item.tempRect;
    const height = getRectYDistance(rect, { y: newY });
    if (height < 0) {
      // 发生重叠，当前item在屏幕上位置上移
      item.tempRect.y = item.tempRect.y + height;
    }
    newY = item.tempRect.y;
  }
}

export function labelLayoutOuterRect(
  array: Array<Id2TextRenderObjectItem>,
  centerX: number,
  centerY: number,
  radius: number,
  maxRangeRect: Rect, // maxRangeRect限定文本在竖直方向的移动范围
  isLeft,
) {
  let clone = array.concat();
  // 圆的矩形范围
  const circleRect = {
    x: centerX - radius,
    y: centerY - radius,
    height: 2 * radius,
    width: 2 * radius,
  };
  // 文本不能出现在unTouchRect区域内
  let unTouchRect = circleRect;
  // 获取两个矩形的共同部分(因为圆不一定全部可见)
  const commonRect = getCommonRect(circleRect, maxRangeRect);
  if (validateRect(commonRect)) {
    // 如果圆和maxRangeRect有共同部分，更新unTouchRect区域
    unTouchRect = {
      x: commonRect.x,
      y: maxRangeRect.y,
      width: commonRect.width,
      height: maxRangeRect.height,
    };
  }

  // 计算文本的初始位置
  calculateTextPosition(clone, centerX, centerY, radius);
  clone = simpleFilter(clone, (item) => {
    if (validateRect(item.rect)) {
      return item;
    }
  });
  while (clone.length > 0) {
    const aList = new List(clone.concat());
    const hasHandleTops: Array<Id2TextRenderObjectItem> = [];
    const hasHandleBottoms: Array<Id2TextRenderObjectItem> = [];
    const arr = clone.concat();
    while (arr.length > 0) {
      let item: Id2TextRenderObjectItem;
      const num = (hasHandleTops.length + hasHandleBottoms.length) % 2;
      if (num === 0) {
        item = arr.shift();
      } else {
        item = arr.pop();
      }
      let result;
      if (isLeft) {
        result = adjustByUnTouchRect(item, hasHandleTops, hasHandleBottoms, unTouchRect, true);
      } else {
        result = adjustByUnTouchRect(item, hasHandleTops, hasHandleBottoms, unTouchRect);
      }
      if (result) {
        aList.remove(item);
        // 调整成功，文本没有竖直方向没有重叠
        if (num === 0) {
          hasHandleTops.push(item);
        } else {
          hasHandleBottoms.unshift(item);
        }
      }
    }
    const all = hasHandleTops.concat(hasHandleBottoms);
    // eslint-disable-next-line no-loop-func
    quicklyForEach(all, (item) => {
      if (item) {
        unTouchRect = mergeRect(unTouchRect, item.rect);
      }
    });
    clone = aList.toArray();
    all.forEach((item) => {
      const newRect = item.rect;
      const oldRect = item.render.getRect();
      const offsetX = newRect.x - oldRect.x;
      const offsetY = newRect.y - oldRect.y;
      item.render.offsetMove(offsetX, offsetY);
    });
  }
}

export class LineJoinTextRender {
  textRender: MultiRotateTextRender;
  lineLength = 0; // 文本的水平连线长度： -xxx 或 xxx-
  lineColor: string;
  lineWidth = 1;
  needCalculate = true;
  horizontal: 'right' | 'left';
  constructor(text) {
    this.textRender = new MultiRotateTextRender(text);
  }
  setLineColor(color) {
    this.lineColor = color;
  }
  setLineWidth(lineWidth) {
    this.lineWidth = lineWidth;
  }
  calculateSize() {
    this.needCalculate = false;
    this.textRender.calculateSize();
  }

  public calculate() {
    return this.calculateSize();
  }
  public setPosition(x, y, textAlign: 'left' | 'right' = undefined, vertical: any = undefined) {
    this.horizontal = textAlign;
    if (textAlign === 'left') {
      this.textRender.setPosition(x + this.lineLength, y, textAlign, vertical);
    } else {
      this.textRender.setPosition(x - this.lineLength, y, textAlign, vertical);
    }
  }

  public hasContent() {
    return quicklyFindInArray(this.textRender?.textSizeMap, (arr) => {
      if (arr instanceof Array) {
        return quicklyFindInArray(arr, (item) => {
          if (item?.textConfig?.text) {
            return true;
          }
        });
      }
    });
  }

  public getRect() {
    const rect = this.textRender.getRect();
    let x: number;
    if (this.horizontal === 'left') {
      x = rect.x - this.lineLength;
    } else {
      x = rect.x;
    }
    return { x, y: rect.y, width: rect.width + this.lineLength, height: rect.height };
  }
  public getSize() {
    if (this.textRender.needCalculate || !checkSize(this.textRender.size)) {
      this.calculateSize();
    }
    return {
      width: this.textRender.size.width + this.lineLength,
      height: this.textRender.size.height,
    };
  }
  public offsetMove = function (x, y) {
    this.textRender.offsetMove(x, y);
  };
  public drawText(ctx) {
    this.textRender.draw(ctx);
  }
  // 获取label矩形上的链接点
  getConnectPoint() {
    const rect = this.getRect();
    const rectCenter = getRectCenter(rect);
    let startPoint;
    if (this.horizontal === 'left') {
      startPoint = { x: rect.x, y: rectCenter.y };
    } else {
      startPoint = { x: rect.x + rect.width, y: rectCenter.y };
    }
    return startPoint;
  }
  // 获取label水平连线
  getJoinPoints() {
    const textRect = this.textRender.getRect();
    const rect = this.getRect();
    let startPoint = this.getConnectPoint();
    let endPoint;
    if (this.horizontal === 'left') {
      startPoint = { x: rect.x, y: startPoint.y };
      endPoint = { x: textRect.x, y: startPoint.y };
    } else {
      startPoint = { x: rect.x + rect.width, y: startPoint.y };
      endPoint = { x: textRect.x + textRect.width, y: startPoint.y };
    }
    return [startPoint, endPoint];
  }
  public drawLine(ctx) {
    const [startPoint, endPoint] = this.getJoinPoints();
    drawLine(ctx, startPoint, endPoint, this.lineColor, this.lineWidth);
  }
  public draw(ctx) {
    this.textRender.draw(ctx);
  }
}
