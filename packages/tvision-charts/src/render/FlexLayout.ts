/* eslint-disable @typescript-eslint/no-unused-vars */
import Rect, { RectSize } from '../interface/Rect';
import IRenderItem from '../interface/iRenderItem';
import { checkSize, convertPercent, convertToNum as  convertToNum1, getByPath, getMax, getMin, isFun, isNoneValue, isNum, isPercent, quicklyFindInArray, quicklyForEach } from '../utils/commonUtil';
import { calculatePosition, isInRect, mergeRect, rectAddPaddings, rectMinusPaddings, roundRectPath, validateRect } from '../utils/drawUtil';
import { ABSOLUTE_STR, BACKGROUND_COLOR_STR, BORDER_COLOR_STR, BOX_SHADOW_STR, Direction, IS_FLEX_STR, MARGIN_LEFT_STR, OPACITY_STR, PADDING_BOTTOM_STR, PADDING_LEFT_STR, PADDING_RIGHT_STR, PADDING_TOP_STR, NodeStyleStatus, BACKGROUND_IMAGE_STR, AlignItems, HorizontalAlign, VerticalAlign, BORDER_WIDTH_STR } from '../utils/constant';
import PrimitivePoint from '../interface/PrimitivePoint';
import { LayoutConfig } from '../interface/layoutConfig';
import BasicRenderItem from './BasicRenderItem';
import { computeBorderRadius, computeCSSize, cssSizeHasValue, getPadding, mergerPadding, computeTargetStyle, setTargetComputedStyle, queryTargetStyle, getImageUrl, getBackgroundImagePosData, getTargetComputedStyle } from '../utils/styleMergeUtil';
import { buildCSSShadowStyle, computeRectOfShadow, setCanvasShadow } from '../utils/drawCanvasShadow';
import { ImageStatus, drawImage, imageManagerInstance } from '../utils/imageManager';
import EventHandler from '../event/EventHandler';

interface Size {
  // 尺寸
  num?: number;
  min?: number;
  // 最大尺寸
  maxNum?: number;
  minNum?: number;
  // 放大因子
  grow?: number;
  // 缩小因子
  shrink?: number;
}

interface FlexSize extends Size {
  index?: number;
}

interface FlexLayoutProps {
  eventHandler: EventHandler;
  imageFetchCallback?: () => void;
}

const translateToNum = (value, allNum: number, defaultValue) => {
  if (isPercent(value)) {
    return convertPercent(allNum, value, 0);
  }
  return convertToNum1(value, defaultValue);
};

// const isRelative = (config: LayoutConfig) => config?.position === 'relative';
const isAbsolute = (config: LayoutConfig) => config?.position === ABSOLUTE_STR;


// 结合百分比、最小尺寸酸楚最终尺寸
const getNumberFromSize = (num, minNum, allNum) => {
  const tempHeight = getMin(translateToNum(num, allNum, undefined), translateToNum(minNum, allNum, undefined)) || 0;
  return tempHeight;
};

export class VirtualFlexLayout extends BasicRenderItem {
  rectForDraw?: Rect;
  imageUrl?: string;
  imageRect?: Rect;
  eventHandler: EventHandler;
  imageFetchCallback: () => void;
  constructor(param: FlexLayoutProps) {
    super();
    this.eventHandler = param.eventHandler;
    this.imageFetchCallback = param.imageFetchCallback;
  }
  setRectForDraw(rect: Rect) {
    this.rectForDraw = rect;
  }
  getRectForDraw(): Rect | undefined {
    return this.rectForDraw;
  }
  public applySize(): LayoutConfig {
    return getTargetComputedStyle(this);
  }
  /**
   * 根据点击位置获取被点击的子元素
   * @param pos
   * @param exclude
   * @returns
   */
  public getChildrenByPos(pos: PrimitivePoint, exclude: Array<IRenderItem> = []) {
    let result = [];
    quicklyForEach(this.getChildren(), (child: IRenderItem) => {
      const rect = child.getRect();
      if (isInRect(rect, pos.x, pos.y)) {
        if (child instanceof VirtualFlexLayout) {
          const arr = child.getChildrenByPos(pos, exclude);
          result = result.concat(arr);
        } else if (exclude.indexOf(child) < 0) {
          result.push(child);
        }
      }
    });
    return result;
  }
  // 如果一个布局没有子元素则移除该空布局
  public removeEmptyChildren() {
    const children = this.getChildren();
    quicklyForEach(children, (child) => {
      if (child instanceof VirtualFlexLayout) {
        child.removeEmptyChildren();
        if (!(child.getChildren()?.length > 0)) {
          this.remove(child);
        }
      }
    });
  }

  /**
   * 用一个元素替换替换一个子元素
   * @param oldChild
   * @param newChild
   * @returns
   */
  public replaceChild(oldChild: IRenderItem, newChild: IRenderItem): boolean {
    if (!oldChild) {
      return false;
    }
    const result = quicklyFindInArray(this.getChildren(), (child: IRenderItem, index) => {
      if (child === oldChild) {
        this.children.removeAt(index);
        this.children.insert(newChild, index);
        newChild.setParent(this);
        oldChild.setParent(null);
        return true;
      }
      if (child instanceof VirtualFlexLayout) {
        // 如果没有找到递归调用
        if (child.replaceChild(oldChild, newChild)) {
          return true;
        }
      }
    });
    return result === true;
  }
  // 往某个子元素的左边或右边插入一个元素
  public addToLeftOrRight(oldChild, newChild, direction: Direction) { }
  // 往某个子元素的上边或下边插入一个子元素
  public addToTopOrBottom(oldChild, newChild, direction: Direction) { }

  /**
   * 往一个子元素的左或右或上或下方插入一个子元素
   * @param oldChild
   * @param newChild
   * @param direction
   * @returns
   */
  public insertChildWithDirection(oldChild: IRenderItem, newChild: IRenderItem, direction: Direction): boolean {
    if (!oldChild) {
      return false;
    }
    const result = quicklyFindInArray(this.getChildren(), (child: IRenderItem) => {
      if (child === oldChild) {
        const parent = child.getParent();
        if (direction === 'left' || direction === 'right') {
          // 插入到左边或右边
          if (parent instanceof HorizontalFlexLayout) {
            // 如果元素的容器是一个水平布局，则往子元素的左或右插入一个元素
            parent.addToLeftOrRight(oldChild, newChild, direction);
          } else if (parent instanceof VerticalFlexLayout) {
            // 如果元素的容器是一个竖直布局，竖直布局不支持插入到左边或右边，需要插棍见一个水平布局套在外面
            const index = this.children.indexOf(oldChild);
            this.children.removeAt(index);
            oldChild.setParent(null);
            // 创建一个水平布局，把oldChild和newChild放在同一行
            const newLayout = new HorizontalFlexLayout({
              eventHandler: this.eventHandler,
              imageFetchCallback: this.imageFetchCallback,
            });
            this.children.insert(newLayout, index);
            newLayout.setParent(parent);
            newLayout.add(oldChild);
            newLayout.addToLeftOrRight(oldChild, newChild, direction);
          }
        } else {
          // 插入到上边或下边
          if (parent instanceof VerticalFlexLayout) {
            // 如果父容器是竖直布局，直接在元素的上方或下发插入元素
            parent.addToTopOrBottom(oldChild, newChild, direction);
          } else if (parent instanceof HorizontalFlexLayout) {
            // 如果父容器是水平布局，水平布局不支持插入到上方或下，需要创建一个竖直布局
            const index = this.children.indexOf(oldChild);
            this.children.removeAt(index);
            oldChild.setParent(null);
            // 创建竖直容器包裹子元素
            const newLayout = new VerticalFlexLayout({
              eventHandler: this.eventHandler,
              imageFetchCallback: this.imageFetchCallback,
            });
            this.children.insert(newLayout, index);
            newLayout.setParent(parent);
            newLayout.add(oldChild);
            // 添加元素到上方或下方
            newLayout.addToTopOrBottom(oldChild, newChild, direction);
          }
        }
        return true;
      }
      if (child instanceof VirtualFlexLayout) {
        // 如果没有找到定位元素，则在子元素递归处理
        const r = child.insertChildWithDirection(oldChild, newChild, direction);
        if (r === true) {
          return true;
        }
      }
    });
    return result === true;
  }
  public recalculateLayout() {
    const rect = this.getRect();
    if (validateRect(rect)) {
      this.doCalculateLayout(rect);
    }
  }

  public calculateComputedStyle(status?: NodeStyleStatus) {
    const nowStyle = computeTargetStyle(this, status);
    setTargetComputedStyle(this, nowStyle);
    this.getChildren().forEach((child: VirtualFlexLayout) => {
      if (child) {
        if (isFun(child.calculateComputedStyle)) {
          child.calculateComputedStyle?.(status);
        } else {
          const childStyle = computeTargetStyle(child, status);
          setTargetComputedStyle(child, childStyle);
        }
      }
    });
  }

  private getImageUrl(style) {
    const imageUrl = getImageUrl(getByPath(style, [BACKGROUND_IMAGE_STR]));
    return imageUrl;
  }

  public calculateImage(style, rect: Rect) {
    const imageUrl = this.getImageUrl(style);
    if (imageUrl) {
      const imageResult = imageManagerInstance.getImageResult(imageUrl);
      if (imageResult) {
        if (imageResult?.status === ImageStatus.Success) {
          const imageRect = getBackgroundImagePosData(
            style,
            { width: imageResult?.width, height: imageResult.height },
            rect,
          );
          return imageRect;
        }
        if (imageResult.status === ImageStatus.Loading) {
          const listener = imageResult.listener;
          if (listener.indexOf(this.imageFetchCallback) < 0) {
            listener.push(this.imageFetchCallback);
          }
        }
      } else {
        imageManagerInstance.fetchImage(imageUrl, () => {
          this.imageFetchCallback?.();
        });
      }
    }
  }
  public draw(ctx: CanvasRenderingContext2D) {
    if (!ctx) {
      return;
    }

    const style = queryTargetStyle(this);
    const backgroundColor = getByPath(style, [BACKGROUND_COLOR_STR]);
    const borderColor = getByPath(style, [BORDER_COLOR_STR]);
    // 边框宽度可定制（对齐 v2 8d6317ac：自定义节点元素支持 borderWidth）
    const borderWidth = getByPath(style, [BORDER_WIDTH_STR]);
    const opacity = getByPath(style, [OPACITY_STR]);
    const marginLeft = convertToNum1(getByPath(style, [MARGIN_LEFT_STR]), 0);
    const rect: Rect = this.getRect();
    // 应用 marginLeft，调整 x 坐标以防止矩形重叠（对齐 v2 d17293b8）
    const adjustedRect: Rect = {
      ...rect,
      x: rect.x + marginLeft,
    };
    const shadowStyle = buildCSSShadowStyle(style[BOX_SHADOW_STR]);
    if (validateRect(adjustedRect)) {
      const borderRadiusMap = computeBorderRadius(style, adjustedRect);

      ctx.save();
      roundRectPath(ctx, adjustedRect.x, adjustedRect.y, adjustedRect.width, adjustedRect.height, borderRadiusMap);
      setCanvasShadow(ctx, shadowStyle);
      if (isNum(opacity) && opacity >= 0) {
        ctx.globalAlpha = opacity;
      }
      if (backgroundColor) {
        ctx.fillStyle = backgroundColor;
        ctx.fill();
      }

      if (borderColor) {
        // 边框宽度可定制（对齐 v2 8d6317ac：自定义节点元素支持 borderWidth），缺省 1
        const lineWidth = convertToNum1(borderWidth, 1);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
      ctx.restore();
    }
    const imageUrl = this.getImageUrl(style);
    const imageResult = imageManagerInstance.getImageResult(imageUrl);
    if (imageResult?.status === ImageStatus.Success) {
      if (validateRect(this.imageRect)) {
        // 使用调整后的 rect 进行图片绘制（对齐 v2 d17293b8）
        const adjustedImageRect = {
          ...this.imageRect,
          x: this.imageRect.x - marginLeft,
        };
        drawImage(
          ctx,
          imageResult.image,
          adjustedImageRect,
          { width: imageResult.width, height: imageResult.height },
          adjustedRect,
        );
      }
    }

    const children = this.getChildren();
    children.forEach((child) => {
      child.draw(ctx);
    });
  }
}

export class VerticalLayout extends VirtualFlexLayout {
  public calculateLayout(rect: Rect): void {
    const originX = rect?.x;
    const originY = rect?.y;
    const rectWidth = getMax(rect?.width, 0);
    const rectHeight = getMax(rect?.height, 0);
    const children = this.getChildren();
    const style =  getTargetComputedStyle(this);
    const height = computeCSSize(style, rectHeight, false, rectHeight);
    const width =  computeCSSize(style, rectWidth, true, rectWidth);

    const paddingLeft = convertPercent(width, getPadding(style, PADDING_LEFT_STR), 0);
    const paddingRight = convertPercent(width, getPadding(style, PADDING_RIGHT_STR), 0);
    const paddingTop = convertPercent(height, getPadding(style, PADDING_TOP_STR), 0);
    const paddingBottom = convertPercent(height, getPadding(style, PADDING_BOTTOM_STR), 0);

    const newRect = rectMinusPaddings({
      x: originX,
      y: originY,
      width,
      height,
    }, {
      paddingLeft,
      paddingRight,
      paddingBottom,
      paddingTop,
    });

    const hasFixedHeight = cssSizeHasValue(style, false);

    const rectResult = {
      x: originX,
      y: originY,
      width,
      height: hasFixedHeight ? height : 0,
    };
    let childRect;
    let startY = newRect.y;
    let externalRect;
    children.forEach((item) => {
      // const childStyle = queryTargetStyle(item);
      // const h = computeCSSize(childStyle, newRect.height, false, newRect.height);
      // const w = computeCSSize(childStyle, newRect.width, true, newRect.width);
      item.calculateLayout({
        x: newRect.x,
        y: startY,
        width: newRect.width,
        height: newRect.height,
      });
      const r = item.getRect();
      externalRect = mergeRect(externalRect, item.getRectForDraw?.());
      childRect = mergeRect(r, childRect);
      startY = startY + getMax(r.height, 0);
    });


    let dRect = mergeRect(childRect, rectResult);
    dRect = rectAddPaddings(dRect, { paddingBottom });
    const layoutRect = {
      x: originX,
      y: originY,
      width,
      height: hasFixedHeight ? height : dRect.height,
    };
    this.setRect(layoutRect);
    this.imageRect = this.calculateImage(style, layoutRect);
    const shadowRect = computeRectOfShadow(layoutRect, buildCSSShadowStyle(style[BOX_SHADOW_STR]));
    let tempRect = mergeRect(externalRect, dRect);
    tempRect = mergeRect(shadowRect, tempRect);
    tempRect = mergeRect(this.imageRect, tempRect);
    this.setRectForDraw(tempRect);
  }
}

export class HorizontalLayout extends VirtualFlexLayout {
  public calculateLayout(rect1: Rect): void {
    const children = this.getChildren();
    const originX = rect1.x;
    const originY = rect1.y;
    const style = queryTargetStyle(this);
    const height = computeCSSize(style, rect1.height, false,  getMax(rect1.height, 0));
    const width = computeCSSize(style, rect1.width, true, getMax(rect1.width, 0));
    const paddingLeft = convertPercent(width, getPadding(style, PADDING_LEFT_STR), 0);
    const paddingRight = convertPercent(width, getPadding(style, PADDING_RIGHT_STR), 0);
    const paddingTop = convertPercent(height, getPadding(style, PADDING_TOP_STR), 0);
    const paddingBottom = convertPercent(height, getPadding(style, PADDING_BOTTOM_STR), 0);

    const newRect = rectMinusPaddings({
      x: originX,
      y: originY,
      width,
      height,
    }, { paddingBottom, paddingTop, paddingLeft, paddingRight });

    const hasFixedHeight = cssSizeHasValue(style, false);
    let startX = newRect.x;
    const rectResult = {
      x: originX,
      y: originY,
      width,
      height: hasFixedHeight ? height : 0,
    };
    let childRect;
    children.forEach((item) => {
      // const childStyle = queryTargetStyle(item);
      item.calculateLayout({
        x: startX,
        y: newRect.y,
        width: newRect.width,
        height: newRect.height,
      });
      const r = item.getRect();
      childRect = mergeRect(r, childRect);
      startX = startX + getMax(r.width, 0);
    });
    const dRect = mergeRect(rectResult, rectAddPaddings(childRect, { paddingBottom }));
    const layoutRect = {
      x: originX,
      y: originY,
      width,
      height: hasFixedHeight ? height : dRect.height,
    };
    this.setRect(layoutRect);
    this.imageRect = this.calculateImage(style, layoutRect);
    const shadowRect = computeRectOfShadow(layoutRect, style);
    this.setRectForDraw(mergeRect(dRect, mergeRect(shadowRect, this.imageRect)));
  }
}

export class HorizontalFlexLayout extends VirtualFlexLayout {
  public constructor(param: FlexLayoutProps) {
    super(param);
    this.setProps([IS_FLEX_STR], true);
  }
  public applySize() {
    if (this.isVisible()) {
      const children = this.getChildren();
      let width = 0;
      let height = 0;
      const style = queryTargetStyle(this);
      // 注意：computeWidth=true，此处实际读取的是显式 width（变量名沿用历史，height 回退逻辑保持不变）
      const tempHeight = computeCSSize(style, undefined, true, undefined);
      quicklyForEach(children, (item: IRenderItem) => {
        const aSize = item.applySize();
        if (aSize?.position === 'absolute') {
          // 绝对定位不占位置
          return;
        }
        // 水平布局，高度为子元素的最大值
        height = getMax(height, aSize?.height);
        // 水平布局，width累加
        width = width + convertToNum1(aSize?.width);
      });
      return {
        // 主轴（宽度）：显式 width 优先，且不小于子元素内容宽度之和。
        // 修复固定宽度容器（如 width:70 的 “N Steps” 药丸）被压缩到内容宽度、
        // 导致内区不足以容纳文本而触发 shrink、进而内部文本重叠的问题。
        width: isNoneValue(tempHeight) ? width : getMax(width, tempHeight),
        // 交叉轴（高度）：保持既有回退逻辑不变
        height: isNoneValue(tempHeight) ? height : tempHeight,
      };
    }
    return { width: 0, height: 0 };
  }

  /**
   * 把元素放在左边或右边
   * @param oldChild
   * @param element
   * @param direction
   * @returns
   */
  public addToLeftOrRight(oldChild: IRenderItem, element: IRenderItem, direction: Direction) {
    const index = this.children.indexOf(oldChild);
    if (index >= 0) {
      if (direction === Direction.RIGHT) {
        // 放右边
        this.children.insertAfter(index, element);
      } else {
        // 放左边
        this.children.insertBefore(index, element);
      }
      element.setParent(this);
      return true;
    }
  }

  /**
   * 计算布局
   * @param rect
   */
  public calculateLayout(rectParam: Rect) {
    const nowStyle = queryTargetStyle(this);
    const tHeight = computeCSSize(nowStyle, rectParam.height, false,  rectParam.height);
    const tempRect = { ...rectParam, height: isNoneValue(tHeight) ? rectParam.height : tHeight };
    this.setRect(tempRect);
    const rect = rectMinusPaddings(tempRect, mergerPadding(nowStyle));
    const children = this.getChildren();
    const sizeArray = new Array(children.length || 0);
    const handleResultArr: Array<FlexSize> = new Array(children.length || 0);
    // 当potision='absolute',需要参考的父节点
    let relativeParent;
    quicklyForEach(children, (item: IRenderItem, index) => {
      const aSize = item.applySize();
      if (isAbsolute(item?.getLayoutConfig())) {
        // 如果当前容器是绝对布局
        if (!relativeParent) {
          // 往前查找具有relative的容器
          relativeParent = item.getRelativeParent();
        }
        return;
      }
      sizeArray[index] = aSize;
      const maxWidth = translateToNum(aSize?.maxWidth, rect.width, undefined);
      let num = getNumberFromSize(aSize?.width, aSize?.maxWidth, rect.width);
      if (num > maxWidth && maxWidth > 0) {
        num = maxWidth;
      }
      // 计算弹性布局所需数据
      const result = {
        grow: getMax(convertToNum1(item.getWidthGrow()), 0),
        shrink: getMax(convertToNum1(item.getWidthShrink()), 0),
        maxNum: maxWidth,
        num,
        extend: maxWidth > 0 ? maxWidth - num : 0,
      };
      handleResultArr[index] = result;
    });


    const map = computeFlexItemHeightOrWidth(handleResultArr, rect.width);
    let offsetX = rect.x;
    const offsetY = rect.y;
    quicklyForEach(children, (item: IRenderItem, ind) => {
      if (isAbsolute(item?.getLayoutConfig())) {
        // 如果当前容器是绝对布局
        let nowRect = rect;
        if (relativeParent) {
          nowRect = relativeParent.getRect();
          if (!validateRect(nowRect)) {
            nowRect = rect;
          }
          // 给绝对定位的子元素设置rect
          item?.doCalculateLayout({ ...nowRect });
        }
        return;
      }
      const index = ind;
      const size = sizeArray[index];
      const height = translateToNum(size?.height, rect.height, rect.height);
      const heightGrow = convertToNum1(item.getHeightGrow(), 0);
      const width = map[index] || 0;
      const targetRect = { x: offsetX, y: offsetY, width, height: rect.height };
      if (height < rect.height && heightGrow <= 0) {
        // 高度< 100%
        const pos = calculatePosition(
          targetRect,
          { width, height },
          { horizontal: this.horizontalAlign, vertical: this.verticalAlign },
        );
        targetRect.x = pos.x;
        targetRect.y = pos.y;
        targetRect.height = height;
      }
      offsetX = offsetX + width;
      // 设置rect
      item.doCalculateLayout(targetRect);
    });
    this.imageRect = this.calculateImage(nowStyle, tempRect);
    const shadowRect = mergeRect(this.imageRect, tempRect);
    this.setRectForDraw(shadowRect);
  }
}

export class VerticalFlexLayout extends VirtualFlexLayout {
  public constructor(param: FlexLayoutProps) {
    super(param);
    this.setProps([IS_FLEX_STR], true);
  }
  /**
   * 计算size
   * @returns
   */
  public applySize() {
    if (this.isVisible()) {
      const children = this.getChildren();
      let width = 0;
      let height = 0;
      quicklyForEach(children, (item: IRenderItem) => {
        const aSize = item.applySize();
        if (aSize?.position === 'absolute') {
          // 绝对定位不考虑尺寸
          return;
        }
        width = getMax(width, aSize?.width);
        height = height + convertToNum1(aSize?.height, 0);
      });
      return { width, height };
    }
    return { width: 0, height: 0 };
  }

  /**
   * 插入元素到oldChild的上方或下方
   * @param oldChild 定位元素
   * @param element
   * @param direction
   * @returns
   */
  public addToTopOrBottom(oldChild, element, direction: Direction) {
    const index = this.children.indexOf(oldChild);
    if (index >= 0) {
      if (direction === Direction.TOP) {
        this.children.insertBefore(index, element);
      } else {
        this.children.insertAfter(index, element);
      }
      element.setParent(this);
      return true;
    }
  }
  /**
   * 计算布局
   * @param rect
   */
  public calculateLayout(rectParam: Rect) {
    const nowStyle = queryTargetStyle(this);
    const tHeight = computeCSSize(nowStyle, rectParam.height, false,  rectParam.height);
    const tempRect = { ...rectParam, height: isNoneValue(tHeight) ? rectParam.height : tHeight };
    this.setRect(tempRect);
    const rect = rectMinusPaddings(tempRect, mergerPadding(nowStyle));
    const children = this.getChildren();
    const sizeArray: LayoutConfig[] = new Array(children.length || 0);
    const handleResultArr: Array<FlexSize>  = new Array(children.length || 0);
    // 具有相对定位的父容器
    let relativeParent;
    quicklyForEach(children, (item: IRenderItem, index) => {
      // 对齐 v2 11ad161a：把容器可用宽度传给子元素（滚动图例需要据此测量真实高度）
      const aSize = item.applySize(rect.width);
      if (isAbsolute(item?.getLayoutConfig())) {
        if (!relativeParent) {
          // 向上查找具有relative属性的容器
          relativeParent = item.getRelativeParent();
        }
        return;
      }
      const maxHeight = translateToNum(aSize?.maxHeight, rect.height, undefined);
      let num = getNumberFromSize(aSize?.height, aSize?.maxHeight, rect.height);
      if (num > maxHeight && maxHeight > 0) {
        num = maxHeight;
      }
      // 计算弹性布局所需数据
      const result = {
        grow: getMax(convertToNum1(item.getHeightGrow()), 0),
        shrink: getMax(convertToNum1(item.getHeightShrink()), 0),
        maxNum: maxHeight,
        num,
      };
      handleResultArr[index] = result;
    });
    const map = computeFlexItemHeightOrWidth(handleResultArr, rect.height);

    const offsetX = rect.x;
    let offsetY = rect.y;

    quicklyForEach(children, (item: IRenderItem, index) => {
      const size = sizeArray[index];

      if (isAbsolute(item?.getLayoutConfig())) {
        let nowRect = rect;
        if (relativeParent) {
          nowRect = relativeParent.getRect();
          if (!validateRect(nowRect)) {
            nowRect = rect;
          }
          // 给绝对定位的子元素设置rect
          item?.doCalculateLayout({ ...nowRect });
        }
        return;
      }

      const width = translateToNum(size?.width, rect.width, rect.width);
      const widthGrow = convertToNum1(item.getWidthGrow());
      const height = map[index];
      const targetRect = { x: offsetX, y: offsetY, width: rect.width, height };
      if (width < rect.width && widthGrow <= 0) {
        // 计算矩形左上角的位置
        // 宽度 < 100%
        const pos = calculatePosition(
          targetRect,
          { width, height },
          { horizontal: this.horizontalAlign, vertical: this.verticalAlign },
        );
        targetRect.x = pos.x;
        targetRect.y = pos.y;
        targetRect.width = width;
      }
      offsetY = offsetY + height;
      item.doCalculateLayout(targetRect);
    });

    this.imageRect = this.calculateImage(nowStyle, tempRect);
    const shadowRect = mergeRect(this.imageRect, tempRect);
    this.setRectForDraw(shadowRect);
  }
}

/**
 * 计算拉伸后的结果
 * @param arr
 * @param surplusNum
 * @returns
 */
function flexGrow(arr: Array<FlexSize>, surplusNum): Array<{ index: number, num: number }> {
  let allGrow = 0;
  arr.forEach((item) => {
    if (item.num > 0 && item.grow > 0) {
      allGrow = allGrow + item.grow;
    }
  });
  const unitPerGrow = surplusNum / allGrow;
  return arr.map((item, index) => {
    if (item.num > 0) {
      if (item.grow > 0) {
        return { index, num: item.num + unitPerGrow * item.grow };
      }
      return { index, num: item.num };
    }
    return { index, num: 0 };
  });
}
/**
 * 计算拉伸后的结果
 * @param arr
 * @param surplusNum
 * @returns
 */
function flexGrowExtend(
  arr: Array<FlexSize>,
  surplusNum,
  considerOwnSize = false,
): Array<{ index: number, num: number }> {
  let totalGrow = 0;
  arr.forEach((item) => {
    if (item.num > 0 && item.grow > 0) {
      const factor = considerOwnSize ? item.num : 1;
      totalGrow = factor * item.grow + totalGrow;
    }
  });
  return arr.map((item) => {
    if (item.num > 0) {
      if (item.grow > 0) {
        const factor = considerOwnSize ? item.num : 1;
        // 拉伸
        return { index: item.index, num: surplusNum * factor * item.grow / totalGrow + item.num };
      }
      return { index: item.index, num: item.num };
    }
    // 尺寸为0，不参与拉伸
    return { index: item.index, num: 0 };
  });
}

/**
 * 收缩后的结果
 * @param arr
 * @param surplusNum
 * @returns
 */
function flexShrink(arr: Array<FlexSize>, surplusNum, considerOwnSize = false): Array<{ index: number, num: number }> {
  let totalShrink = 0;
  arr.forEach((item) => {
    if (item.num > 0 && item.shrink > 0) {
      const factor = considerOwnSize ? item.num : 1;
      totalShrink = factor * item.shrink + totalShrink;
    }
  });
  return arr.map((item) => {
    if (item.num > 0) {
      if (item.shrink > 0) {
        const factor = considerOwnSize ? item.num : 1;
        // 收缩
        return { index: item.index, num: surplusNum * factor * item.shrink / totalShrink + item.num };
      }
      return { index: item.index, num: item.num };
    }
    // 尺寸为0，不参与收缩
    return { index: item.index, num: 0 };
  });
}


function computeFlexItemHeightOrWidth1(arr: Array<FlexSize>, all: number): Record<number, number> {
  const commonList: Array<FlexSize> = [];
  const extendList: Array<FlexSize> = [];
  let tempNum = 0;
  let tempNumExtend = 0;
  arr.forEach((ele, index) => {
    const item = ele;
    if (item) {
      item.index = index;
      if (item.maxNum > item.num) {
        extendList.push(item);
        tempNumExtend = tempNumExtend + item.maxNum;
        tempNum = tempNum + item.num;
      } else {
        commonList.push(item);
        tempNumExtend = tempNumExtend + item.num;
        tempNum = tempNum + item.num;
      }
    }
  });
  let result1: Array<{index: number, num: number}> = [];
  let result2: Array<{index: number, num: number}> = [];
  if (all <= tempNum) {
    result1 = flexShrink(arr, all - tempNum);
  } else if (tempNum < all && all <= tempNumExtend) {
    // 当子元素获取最大值超出限额，优先对配置有max值的子元素进行压缩
    result1 = flexGrow(commonList, 0);
    result2 = flexGrowExtend(extendList, tempNumExtend - all);
  } else if (all > tempNumExtend) {
    // 当子元素即使分配到max值，没有超出限额。
    // 对没有配置max的子元素进行拉伸
    result1 = flexGrow(commonList, all - tempNumExtend);
    // 配置有max的子元素，直接赋值max
    result2 = extendList.map(item => ({ index: item.index, num: item.maxNum }));
  }
  const map: Record<number, number> = {};
  result1.concat(result2).forEach((item) => {
    // 保存计算结果
    map[item.index] = item.num;
  });
  return map;
}


function computeFlexItemHeightOrWidth(arr: Array<FlexSize>, all: number): Record<number, number> {
  const result = handleFlex(arr, all);
  const map = {};
  result.forEach((num, index) => {
    map[index] = num;
  });
  return map;
}

function handlePosition(
  rect: Rect,
  rectSize: RectSize,
  isHorizontal: boolean,
  alignItems: AlignItems,
): Rect {
  const align = { vertical: VerticalAlign.MIDDLE, horizontal: HorizontalAlign.CENTER };
  if (isHorizontal) {
    switch (alignItems) {
      case AlignItems.flexStart: align.vertical = VerticalAlign.TOP; break;
      case AlignItems.flexEnd: align.vertical = VerticalAlign.BOTTOM; break;
      case AlignItems.stretch:
        return {
          x: rect.x,
          y: rect.y,
          width: rectSize.width,
          height: rect.height,
        };
    }
  } else {
    switch (alignItems) {
      case AlignItems.flexStart: align.horizontal = HorizontalAlign.LEFT; break;
      case AlignItems.flexEnd: align.horizontal = HorizontalAlign.RIGHT; break;
      case AlignItems.stretch:
        return {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rectSize.height,
        };
    }
  }
  const { x, y } = calculatePosition(rect, rectSize, align, align);
  return {
    x,
    y,
    width: rectSize.width,
    height: rectSize.height,
  };
};

export function handleLayout(container: Rect, rectList: RectSize[], isHorizontal, alignItems: AlignItems): Rect[] {
  if (!validateRect(container)) {
    return;
  }
  const y = container.y;
  const x = container.x;
  let startX = container.x;
  let startY = container.y;
  const result = new Array(rectList.length);

  for (let i = 0; i < rectList.length; i++) {
    const rectSize = rectList[i];
    if (checkSize(rectSize)) {
      let rect: Rect;
      if (isHorizontal) {
        rect = {
          x: startX,
          y,
          width: rectSize.width,
          height: container.height,
        };
        startX = startX + rectSize.width;
      } else {
        rect = {
          x,
          y: startY,
          width: container.width,
          height: rectSize.height,
        };
        startY = startY + rectSize.height;
      }

      const newRect = handlePosition(rect, rectSize, isHorizontal, alignItems);
      result[i] = newRect;
    }
  }
  return result;
}

export function handleFlex(list: Array<FlexSize>, all: number) {
  let minV = 0;
  const result: number[] = new Array(list.length);

  list.forEach((item, i) => {
    const v =  convertToNum1(getMin(item.min, item.num), 0);
    minV = minV + v;
    result[i] = v;
  });

  const surplusNum = all - minV;
  let totalShrink = 0;

  if (surplusNum > 0) {
    let totalGrow = 0;
    let newSurplusNum = 0;
    const growList: Array<{ index: number; growPer: number; num: number; max: number; grow: number }> = [];
    list.forEach((item, index: number) => {
      const value = result[index];
      if (value > 0 && item.grow > 0) {
        const growPer = item.grow * value;
        totalGrow = totalGrow + growPer;
        growList.push({ index, growPer, num: value, max: item.maxNum, grow: item.grow });
      }
    });
    const newResult = result.concat();
    let newTotalGrow = 0;
    const newGrowIndexList: Array<{ index: number; growPer: number; }> = [];
    growList.forEach((ele) => {
      const { num, max, grow } =  ele;
      const tempNum = surplusNum * ele.growPer / totalGrow  + num;
      if (max > 0 && tempNum > max) {
        newSurplusNum = newSurplusNum +  tempNum  - max;
        newResult[ele.index] = max;
      } else {
        newResult[ele.index] = tempNum;
        const newGrowPer = grow * num;
        newTotalGrow = newTotalGrow + newGrowPer ;
        newGrowIndexList.push({ index: ele.index, growPer: newGrowPer });
      }
    });

    if (newSurplusNum > 0) {
      newGrowIndexList.forEach((ele) => {
        const value = newResult[ele.index];
        const tempNum = newSurplusNum * ele.growPer / newTotalGrow + value;
        newResult[ele.index] =  tempNum;
      });
    }
    return newResult;
  }

  if (surplusNum < 0) {
    const shrinkList: Array<{index: number; shrinkPer: number }> = [];
    list.forEach((item, index) => {
      const v = result[index];
      if (v > 0 && item.shrink > 0) {
        const shrinkPer = item.shrink * v;
        totalShrink = totalShrink + shrinkPer;
        shrinkList.push({ index, shrinkPer });
      }
    });
    shrinkList.forEach((ele) => {
      const value = result[ele.index];
      const tempNum = surplusNum * ele.shrinkPer / totalShrink + value;
      result[ele.index] = tempNum;
    });
  }
  return result;
}

