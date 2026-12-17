/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  applyTransformForContext,
  getInverseMatrix,
  getScaleMatrix,
  getTranslateMatrix,
  Matrix,
  matrixMultiply,
  pointMultiplyMatrix,
} from '../utils/matrixUtil';
import BasicRenderItem from '../render/BasicRenderItem';
import { checkPoint, compareObjByKeys, getRectCenter, unionRect } from '../utils/commonUtil';
import { calculatePosition, calculateRect, isInRect, mergeRect, rectMinusPaddings, roundRectPath, transformRect, validateRect } from '../utils/drawUtil';

import { scale, vectorAdd, vectorSub } from '../utils/vectorUtil';

import Rect from '../interface/Rect';
import EventHandler, { getEventPosition } from '../event/EventHandler';
import PrimitivePoint from '../interface/PrimitivePoint';
// 对齐 v2 285a2c91（merge !378）「鼠标滚轮缩放支持限制最小缩放尺寸」。
// 注意必须用 import type：NetworkManager 本身 import 了 ScrollView（成员里 new ScrollView()），
// 普通的值 import 会形成 view ↔ widget 的运行时循环依赖；import type 编译后整体擦除，
// 不进产物。v2 原提交用的是普通 import，这里按 master 惯例（word-cloud 等处已用 import type）改写。
import type NetworkManager from '../widget/chartTopo/NetworkManager';
const enum Direction {
  // 水平滚动条
  HORIZONTAL,
  // 竖直滚动条
  VERTICAL,
  // canvas上的区域，不包括滚动条
  VIEW,
}

// 对齐 v2 b6a0e452（hBar 虚拟滚动）：需要把 WheelAction.Scroll 传给
// setMouseWheelAction，所以这里必须导出（v2 原提交把 enum 改成 export 也是同一原因）。
export enum WheelAction {
  Zoom = 'zoom',
  Scroll = 'scroll',
}

/**
 * 滚动条自定义样式（默认不启用，仅 hBar 等显式配置）
 * 启用后：去除外层轨道边框，仅绘制细、圆角、半透明的滑块
 *
 * 对齐 v2 8e8981e3（hbar 虚拟滚动条自定义样式与自动隐藏）
 */
export interface ScrollbarStyle {
  // 滑块填充色
  thumbColor: string;
  // 滑块 hover / 拖拽时的填充色
  thumbHoverColor?: string;
  // 滑块宽度（覆盖默认 barWidth）
  barWidth?: number;
  // 滑块圆角，缺省时按胶囊（取短边一半）
  radius?: number;
}

// 对齐 v2 d4b1d451「优化图例滚动条样式」
export interface ScrollbarOption {
  // 滑块填充色
  color?: string;
  // 滑块 hover / 拖拽时的填充色
  hoverColor?: string;
  // 滑块宽度
  barWidth?: number;
  // 滑块圆角
  radius?: number;
}

/**
 * 按“显式配置 > 主题默认值”解析轻量滚动条样式
 */
export function resolveScrollbarStyle(option: ScrollbarOption | null = {}, isDarkTheme = false): ScrollbarStyle {
  const scrollbarOption = option || {};
  // 深色底（如 #333）与白色半透明对比度低，需提高不透明度才能看清；浅色底黑色半透明本就清晰
  const defaultColor = isDarkTheme ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.2)';
  const defaultHoverColor = isDarkTheme ? 'rgba(255, 255, 255, 0.65)' : 'rgba(0, 0, 0, 0.35)';
  return {
    thumbColor: scrollbarOption.color || defaultColor,
    thumbHoverColor: scrollbarOption.hoverColor || defaultHoverColor,
    barWidth: typeof scrollbarOption.barWidth === 'number' && scrollbarOption.barWidth > 0
      ? scrollbarOption.barWidth
      : 8,
    // 圆角：显式配置生效，缺省交由 ScrollView 按短边取胶囊圆角
    radius: typeof scrollbarOption.radius === 'number' ? scrollbarOption.radius : undefined,
  };
}

const granularity = 0.0001;
export default class ScrollView extends BasicRenderItem {
  matrix: Matrix;
  // 画布缩放（修改属完后需要手动调用notifyChange）
  zoom = 1;
  // topo 最小缩放比例（对齐 v2 285a2c91「鼠标滚轮缩放支持限制最小缩放尺寸」）。
  // 默认 0.0001 即此前的硬编码下限；NetworkManager 会按节点最小尺寸
  // （imageNodeMiniSize / 节点最短边）把它设大 —— 滚轮缩到该值即封底，
  // 同时节点退化成实心圆（hideNodeImages），放大回来再恢复（retNodeImages）。
  minZoom = 0.0001;
  dirtyViewRect: Rect;
  // 缩放中心，默认在viewRect的中心，x:50% , y: 50%, 如果是{x: 0, y: 0}则是以左上角为缩放中心
  // percentPosition: PrimitivePoint = { x: 0.5, y: 0.5 };
  // 可视范围的中心坐标,与canvas无关（ 拖动滚动条和画布，都会改变viewCenter ）
  viewLeftTop: PrimitivePoint = { x: 0, y: 0 };
  tempViewLeftTop = { x: 0, y: 0 };
  // 画布的尺寸。（移动节点，需要手动扩大一下innerViewRect，然后调用notifyChange）
  private innerViewRect: Rect;
  // 画布默认初始化的尺寸。最终的内部尺寸由innerViewRect决定
  private rangeRect: Rect = { x: 0, y: 0, width: 500, height: 500 };
  barWidth = 14;
  // 滚动条滑块最小长度（像素），避免内容过多时滑块过小难以拖拽（对齐 v2 b6a0e452）
  minScrollThumbSize = 30;
  // 最小滑块占轨道的最大比例，1 表示不随轨道收缩（保持原有尺寸）
  // （对齐 v2 11ad161a「修复窄宽度下图例无法滚动」）
  minScrollThumbRatio = 1;
  clickPos: PrimitivePoint;
  dragDirection: Direction;
  eventHandler: EventHandler;
  needRecalculateInverseMatrix = true;
  inverseMatrix: Matrix = new Matrix();
  showScrollbar = true;
  // 滚动条自定义样式（默认 null：走原有轨道+滑块样式，不影响 topo/legend 等复用方）
  scrollbarStyle: ScrollbarStyle | null = null;
  // 自动隐藏：true 时鼠标移入滚动区域才显示滚动条，移出隐藏；默认 false 常驻显示
  autoHide = false;
  // 鼠标是否悬停在滚动区域内（用于 autoHide 显隐）
  private contentHovering = false;
  // 鼠标是否悬停在滑块上（用于 hover 变色）
  private thumbHovering = false;
  enableMouseWheel = false;
  wheelAction: WheelAction;
  onDirty: (data?: any) => void;
  networkManager: NetworkManager;
  constructor() {
    super();
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);
    this.onMouseWheel = this.onMouseWheel.bind(this);
  }
  setNetworkManager(networkManager: NetworkManager) {
    this.networkManager = networkManager;
  }
  setOnDirty(callback) {
    this.onDirty = callback;
  }
  setEnableMouseWheel(flag) {
    this.enableMouseWheel = flag;
  }
  isEnableMouseWheel() {
    return this.enableMouseWheel;
  }
  setMouseWheelAction(type: WheelAction) {
    this.wheelAction = type;
  }
  getMouseWheelAction() {
    return this.wheelAction;
  }
  notifyChange(data?: any) {
    this.setNeedRepaint(true);
    this.setNeedRecalculateInverseMatrix(true);
    this.onDirty?.(data);
  }
  setNeedRecalculateInverseMatrix(flag: boolean) {
    this.needRecalculateInverseMatrix = flag;
  }
  getInverseMatrix(disableCache = false) {
    if (this.needRecalculateInverseMatrix || disableCache) {
      const matrix = this.buildPrivateMatrix({ x: this.x, y: this.y }, this.zoom, this.viewLeftTop);
      const inverse = getInverseMatrix(matrix);
      this.inverseMatrix = inverse;
    }
    return this.inverseMatrix;
  }

  setViewCenter(pos: PrimitivePoint) {
    if (checkPoint(pos)) {
      const center = { x: this.x + this.width / 2, y: this.y + this.height / 2 };
      const inverseMatrix = this.getInverseMatrix(true);
      const viewCenter = pointMultiplyMatrix(center, inverseMatrix);
      this.viewLeftTop = vectorAdd(this.viewLeftTop, vectorSub(pos, viewCenter));
      this.innerViewRect = this.computeInnerViewRect();
      this.setNeedRecalculateInverseMatrix(true);
      this.setNeedRepaint(true);
    }
  }

  setViewLeftTop(pos: PrimitivePoint) {
    if (checkPoint(pos)) {
      this.viewLeftTop = pos;
      this.innerViewRect = this.computeInnerViewRect();
      this.setNeedRecalculateInverseMatrix(true);
      this.setNeedRepaint(true);
    }
  }

  setEventHandler(handler: EventHandler) {
    this.eventHandler = handler;
  }

  // 对齐 v2 11ad161a：按偏移量滚动视口，越界时收敛到可滚动范围内
  scrollBy(x: number, y: number): boolean {
    const { horizontal, vertical } = this.showScroll();
    const { usefulWidth, usefulHeight } = this.getScrollSizes(horizontal, vertical);
    const rect = this.getInnerViewRect();
    const left = horizontal
      ? clamp(this.viewLeftTop.x + x, rect.x, rect.x + Math.max(0, rect.width - usefulWidth / this.zoom))
      : rect.x;
    const top = vertical
      ? clamp(this.viewLeftTop.y + y, rect.y, rect.y + Math.max(0, rect.height - usefulHeight / this.zoom))
      : rect.y;
    if (checkPoint({ x: left, y: top }) && (left !== this.viewLeftTop.x || top !== this.viewLeftTop.y)) {
      this.viewLeftTop = { x: left, y: top };
      this.notifyChange();
      return true;
    }
    return false;
  }
  setShowScrollbar(showScrollbar: boolean) {
    this.showScrollbar = showScrollbar;
  }
  setScrollbarStyle(style: ScrollbarStyle | null) {
    this.scrollbarStyle = style || null;
    if (style && typeof style.barWidth === 'number' && style.barWidth > 0) {
      this.barWidth = style.barWidth;
    }
  }
  setAutoHide(flag: boolean) {
    this.autoHide = flag === true;
  }
  /**
   * 鼠标移动时更新滚动条悬停状态（供 autoHide 显隐与 hover 变色使用）
   * 仅在启用自定义样式或自动隐藏时跟踪，避免影响其它复用方（topo/legend）的重绘
   */
  updateScrollbarHover(pos: PrimitivePoint) {
    if (!this.autoHide && !this.scrollbarStyle) {
      return;
    }
    let content = false;
    let thumb = false;
    if (checkPoint(pos)) {
      const rect = this.getRect();
      // 常驻滚动条无需跟踪内容区域，只在 autoHide 模式下维护该状态
      content = this.autoHide && validateRect(rect) && isInRect(rect, pos.x, pos.y);
      thumb = this.inScrollBarRect(pos);
    }
    if (content !== this.contentHovering || thumb !== this.thumbHovering) {
      this.contentHovering = content;
      this.thumbHovering = thumb;
      this.setNeedRepaint(true);
      this.onDirty?.();
    }
  }
  /**
   * 鼠标移出图表区域时清除悬停状态
   */
  clearScrollbarHover() {
    if (!this.autoHide && !this.scrollbarStyle) {
      return;
    }
    if (this.contentHovering || this.thumbHovering) {
      this.contentHovering = false;
      this.thumbHovering = false;
      this.setNeedRepaint(true);
      this.onDirty?.();
    }
  }
  /**
   *
   * @param zoom 区域内的缩放比例
   */
  setZoom(zoom: number) {
    if (zoom > 0) {
      this.zoom = zoom;
    } else if (zoom < 0.0001) {
      this.zoom = 0.0001;
    }
    this.innerViewRect = this.computeInnerViewRect();
    this.setNeedRepaint(true);
    this.setNeedRecalculateInverseMatrix(true);
  }
  getZoom() {
    return this.zoom;
  }
  setMinZoom(zoom: number) {
    this.minZoom = zoom;
  }

  showScroll(): { horizontal: boolean; vertical: boolean } {
    let horizontalShow = false;
    let verticalShow = false;
    const rect = this.innerViewRect || this.rangeRect;
    const width = rect.width * this.zoom;
    const height = rect.height * this.zoom;
    if (width - this.width > granularity && this.showScrollbar) {
      horizontalShow = true;
    }

    if (height - this.height > granularity && this.showScrollbar) {
      verticalShow = true;
    }

    if (horizontalShow && !verticalShow && this.showScrollbar) {
      if (height - this.height + this.barWidth > granularity) {
        verticalShow = true;
      }
    }

    if (!horizontalShow && verticalShow && this.showScrollbar) {
      if (width - this.width + this.barWidth > granularity) {
        horizontalShow = true;
      }
    }


    return {
      horizontal: horizontalShow,
      vertical: verticalShow,
    };
  }

  setRangeRect(rect: Rect) {
    this.rangeRect = rect;
  }

  computeInnerViewRect() {
    const basicRect = this.rangeRect;
    const calculateInner = (width, height) => {
      const { horizontal, vertical } = this.showScroll();
      const obj = this.getScrollSizes(horizontal, vertical);
      // 缩放的中心坐标是viewCenter
      const leftTop = {
        x: this.viewLeftTop.x,
        y: this.viewLeftTop.y,
      };
      const rightBottom = {
        x: this.viewLeftTop.x + ((obj.usefulWidth) / this.zoom),
        y: this.viewLeftTop.y + ((obj.usefulHeight) / this.zoom),
      };
      const viewRect = calculateRect([leftTop, rightBottom]);
      const rect = mergeRect(unionRect(basicRect, viewRect), this.innerViewRect);
      return rect;
    };
    const tempRect = calculateInner(this.width, this.height);
    return tempRect;
  }

  resetInnerViewRect() {
    this.innerViewRect = null;
    const rect = this.computeInnerViewRect();
    this.innerViewRect = rect;
  }

  getInnerViewRect() {
    if (!this.innerViewRect) {
      this.innerViewRect = this.computeInnerViewRect();
    }
    return this.innerViewRect ? { ... this.innerViewRect } : undefined;
  }

  setInnerViewRect(rect: Rect) {
    this.innerViewRect = rect;
  }

  /**
   * 绘制的区域，不包括滚动条
   * @returns rect 返回的rect就clip的范围，rect范围外的网元可以不画
   */
  getClipView(): Rect | undefined {
    const { horizontal, vertical } = this.showScroll();
    const obj = this.getScrollSizes(horizontal, vertical);
    const rightBottom = {
      x: this.x + obj.usefulWidth,
      y: this.y + obj.usefulHeight,
    };
    const leftTop = { x: this.x, y: this.y };
    if (checkPoint(rightBottom) && checkPoint(leftTop)) {
      const inverse = this.getInverseMatrix();
      const rect = calculateRect([pointMultiplyMatrix(leftTop, inverse), pointMultiplyMatrix(rightBottom, inverse)]);
      return rect;
    }
  }

  /**
   * canvas上的区域，不包括滚动条
   * @returns
   */
  getDrawedRect() {
    const { horizontal, vertical } = this.showScroll();
    const obj = this.getScrollSizes(horizontal, vertical);
    return {
      x: this.x,
      y: this.y,
      width: obj.usefulWidth,
      height: obj.usefulHeight,
    };
  }


  /**
   * 用于把真实的坐标转成canvas上的坐标的矩阵
   * @returns
   */
  /**
   * 用于把真实的坐标转成canvas上的坐标的矩阵
   * @returns
   */
  buildMatrix() {
    // const scaleMatrix = getScaleMatrix(this.zoom, this.zoom);
    // // 真实的canvas画布对应rect
    // const obj = this.getScrollSizes(this.showHorizontalScroll(), this.showVerticalScroll());
    // const rect = { x: this.x, y: this.y, width: obj.usefulWidth, height: obj.usefulHeight };
    // const rectCenter = getRectCenter(rect);
    // const newPos = pointMultiplyMatrix(rectCenter, getScaleMatrix(1 / this.zoom, 1 / this.zoom));
    // const trueOffset = vectorSub(newPos, this.viewCenter);
    // const translateMatrix = getTranslateMatrix(trueOffset.x, trueOffset.y);
    // const matrix = matrixMultiply(translateMatrix, scaleMatrix);
    // return matrix;

    return this.buildPrivateMatrix({ x: this.x, y: this.y }, this.zoom, this.viewLeftTop);
  }

  private buildPrivateMatrix(posInDom: PrimitivePoint, zoom: number, viewLeftTop: PrimitivePoint) {
    const scaleMatrix = getScaleMatrix(zoom, zoom);
    // 真实的canvas画布对应rect
    const newPos = pointMultiplyMatrix({ x: posInDom.x, y: posInDom.y }, getScaleMatrix(1 / zoom, 1 / zoom));
    const trueOffset = vectorSub(newPos, viewLeftTop);
    const translateMatrix = getTranslateMatrix(trueOffset.x, trueOffset.y);
    const matrix = matrixMultiply(translateMatrix, scaleMatrix);
    return matrix;
  }

  /**
   * 用于把canvas上的坐标还原成真实的坐标
   * @param pos
   * @returns
   */
  getPositionFromCanvas(pos: PrimitivePoint) {
    if (checkPoint(pos)) {
      return pointMultiplyMatrix(pos, this.getInverseMatrix());
    }
  }

  setClickPos(pos: PrimitivePoint) {
    this.clickPos = pos;
  }

  /**
   *
   * ctx.save();
   * scrollView.applyTransform(ctx);
   * // todo
   * ctx.restore();
   *
   * @param ctx
   */
  applyTransform(ctx) {
    const matrix = this.buildPrivateMatrix({ x: this.x, y: this.y }, this.zoom, this.viewLeftTop);
    applyTransformForContext(ctx, matrix);
  }

  transform(ctx: CanvasRenderingContext2D, callback) {
    ctx.save();
    try {
      this.applyTransform(ctx);
      if (typeof callback === 'function') {
        callback(ctx);
      }
    } catch (error) {
    } finally {
      ctx.restore();
    }
  }

  private scrollRectMinusPadding(rect: Rect, isHorizontal = false) {
    const allPadding = 8;
    const padding = allPadding / 2;
    const minSize = 4;
    if (validateRect(rect)) {
      if (rect.height - allPadding > minSize) {
        if (isHorizontal) {
          return rectMinusPaddings(rect, {
            paddingTop: padding,
            paddingBottom: padding,
            paddingLeft: 0,
            paddingRight: 0,
          });
        }
        return rectMinusPaddings(rect, {
          paddingLeft: padding,
          paddingRight: padding,
          paddingBottom: 0,
          paddingTop: 0,
        });
      }
    }
    return rect;
  }
  draw(ctx: CanvasRenderingContext2D) {
    if (!ctx) {
      return;
    }
    const { horizontal, vertical } = this.showScroll();
    if (horizontal) {
      const hOuter = this.getHorizontalScrollOuterRect();
      const hRect = this.getHorizontalScrollRect();
      // 自定义样式下滑块即为目标宽度，跳过内边距收窄（否则细滑块会被减为 0 而不可见）
      const k = this.scrollbarStyle ? hRect : this.scrollRectMinusPadding(hRect, true);
      this.drawOneDirectionScroll(ctx, hOuter, k);
    }

    if (vertical) {
      const vOuter = this.getVerticalScrollOuterRect();
      const vRect = this.getVerticalScrollRect();
      const k = this.scrollbarStyle ? vRect : this.scrollRectMinusPadding(vRect, false);
      this.drawOneDirectionScroll(ctx, vOuter, k);
    }
    const inverseMatrix = this.getInverseMatrix();
    this.dirtyViewRect = mergeRect(this.dirtyViewRect, transformRect({
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    }, inverseMatrix));
    this.setNeedRepaint(false);
  }

  setDirtyViewRect(rect: Rect = null) {
    this.dirtyViewRect = rect;
  }

  drawOneDirectionScroll(ctx: CanvasRenderingContext2D, outerRect, scrollRect) {
    if (this.showScrollbar === false) {
      return false;
    }
    // autoHide：未悬停且非拖拽状态时不绘制
    if (this.autoHide && !this.contentHovering && !checkPoint(this.clickPos)) {
      return false;
    }
    if (
      validateRect(outerRect) && validateRect(scrollRect)
      && outerRect.width > 0 && outerRect.height > 0
      && scrollRect.width > 0 && scrollRect.height > 0
    ) {
      // 自定义样式：无外层轨道边框，仅绘制细、圆角、半透明滑块
      if (this.scrollbarStyle) {
        const style = this.scrollbarStyle;
        const hovering = this.thumbHovering || checkPoint(this.clickPos);
        const radius = typeof style.radius === 'number'
          ? style.radius
          : Math.min(scrollRect.width, scrollRect.height) / 2;
        ctx.save();
        ctx.beginPath();
        roundRectPath(ctx, scrollRect.x, scrollRect.y, scrollRect.width, scrollRect.height, radius);
        ctx.fillStyle = (hovering && style.thumbHoverColor) ? style.thumbHoverColor : style.thumbColor;
        ctx.fill();
        ctx.restore();
        return;
      }
      ctx.save();
      // ctx.rect(outerRect.x, outerRect.y, outerRect.width, outerRect.height);
      roundRectPath(ctx, outerRect.x, outerRect.y, outerRect.width, outerRect.height, 4);
      ctx.clip();
      ctx.beginPath();
      // ctx.rect(outerRect.x, outerRect.y, outerRect.width, outerRect.height);
      roundRectPath(ctx, outerRect.x, outerRect.y, outerRect.width, outerRect.height, 4);
      ctx.strokeStyle = '#ccc';
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      roundRectPath(ctx, scrollRect.x, scrollRect.y, scrollRect.width, scrollRect.height, 2);
      ctx.fillStyle = '#c0c0c0';
      ctx.fill();
      ctx.strokeStyle = '#ccc';
      ctx.stroke();
      ctx.restore();
    }
  }

  getHorizontalScrollSize() {
    const { horizontal, vertical } = this.showScroll();
    const obj = this.getScrollSizes(horizontal, vertical);
    return obj.horizontalSize;
  }

  // 对齐 v2 11ad161a：滑块长度按内容占比计算，并按轨道长度收缩最小长度，
  // 避免窄轨道上滑块占满整条轨道而没有可拖动距离
  private calculateThumbLength(trackLength: number, contentLength: number): number {
    const proportionalLength = trackLength * trackLength / (contentLength * this.zoom);
    const minimumLength = Math.min(this.minScrollThumbSize, trackLength * this.minScrollThumbRatio);
    const maximumLength = trackLength - Math.min(1, trackLength / 2);
    return Math.min(maximumLength, Math.max(proportionalLength, minimumLength));
  }

  getScrollSizes(hasHorizontal, hasVertical) {
    const innerViewRect = this.innerViewRect || this.rangeRect;
    const usefulWidth = Math.max(0, this.width - (hasVertical ? this.barWidth : 0));
    const usefulHeight = Math.max(0, this.height - (hasHorizontal ? this.barWidth : 0));
    let horizontalSize = { width: 0, height: 0 };
    let verticalSize = { width: 0, height: 0 };
    let horizontalOuterRect;
    let verticalOuterRect;
    const componentRect = {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };

    if (hasHorizontal && usefulWidth > 0) {
      const width = this.calculateThumbLength(usefulWidth, innerViewRect.width);
      horizontalSize = {
        height: this.barWidth,
        width,
      };
      const pos = calculatePosition(
        componentRect,
        horizontalSize,
        { horizontal: 'left', vertical: 'bottom' },
      );
      horizontalOuterRect = {
        x: pos.x,
        y: pos.y,
        width: usefulWidth,
        height: horizontalSize.height,
      };
    }
    if (hasVertical && usefulHeight > 0) {
      const height = this.calculateThumbLength(usefulHeight, innerViewRect.height);
      verticalSize = {
        width: this.barWidth,
        height,
      };
      const pos = calculatePosition(
        componentRect,
        verticalSize,
        { horizontal: 'right', vertical: 'top' },
      );
      verticalOuterRect = {
        x: pos.x,
        y: pos.y,
        width: verticalSize.width,
        height: usefulHeight,
      };
    }
    return {
      usefulWidth,
      usefulHeight,
      horizontalSize,
      horizontalOuterRect,
      verticalSize,
      verticalOuterRect,
    };
  }

  canDragView(param) {
    return !!param.position;
  }

  /**
   * 横向滚动条的活动区域
   * @param scrollSize
   * @returns
   */
  getHorizontalScrollOuterRect() {
    const { horizontal, vertical } = this.showScroll();
    const obj = this.getScrollSizes(horizontal, vertical);
    return obj.horizontalOuterRect;
  }
  /**
   * 横向滚动条的rect
   * @returns
   */
  getHorizontalScrollRect() {
    const { horizontal, vertical } = this.showScroll();
    if (horizontal) {
      // const size = this.getHorizontalScrollSize();
      const outerRect = this.getHorizontalScrollOuterRect();
      const innerViewRect = this.getInnerViewRect();
      const obj = this.getScrollSizes(horizontal, vertical);
      const size = obj.horizontalSize;
      const mat = this.getInverseMatrix();
      const posInInnerViewRect = pointMultiplyMatrix({ x: this.x, y: this.y }, mat);
      const percent = (posInInnerViewRect.x - innerViewRect.x) / (innerViewRect.width - (obj.usefulWidth / this.zoom));
      return getScrollRect(outerRect, size, 'horizontal', percent);
    }
  }

  inScrollBarRect(pos: PrimitivePoint) {
    const horizontalRect = this.getHorizontalScrollRect();
    const verticalRect = this.getVerticalScrollRect();
    if (checkPoint(pos)) {
      if (validateRect(horizontalRect) && isInRect(horizontalRect, pos.x, pos.y)) {
        return true;
      }
      if (validateRect(verticalRect) && isInRect(verticalRect, pos.x, pos.y)) {
        return true;
      }
    }
    return false;
  }

  getVerticalScrollSize() {
    const { horizontal, vertical } = this.showScroll();
    const obj = this.getScrollSizes(horizontal, vertical);
    return obj.verticalSize;
  }
  /**
   * 纵向滚动条的活动区域
   * @param size
   * @returns
   */
  getVerticalScrollOuterRect() {
    const { horizontal, vertical } = this.showScroll();
    const obj = this.getScrollSizes(horizontal, vertical);
    return obj.verticalOuterRect;
  }
  /**
   * 纵向滚动条的rect
   * @returns
   */
  getVerticalScrollRect() {
    const { horizontal, vertical } = this.showScroll();
    if (vertical) {
      const outerRect = this.getVerticalScrollOuterRect();
      const obj = this.getScrollSizes(horizontal, vertical);
      const innerViewRect = this.getInnerViewRect();
      const mat = this.getInverseMatrix();
      const posInInnerViewRect = pointMultiplyMatrix({ x: this.x, y: this.y }, mat);
      const percent = ((posInInnerViewRect.y - innerViewRect.y)
        / (innerViewRect.height - (obj.usefulHeight / this.zoom)));
      return getScrollRect(outerRect, obj.verticalSize, 'vertical', percent);
    }
  }

  needScroll() {
    const innerViewRect = this.getInnerViewRect();
    return (innerViewRect.width > this.width || this.innerViewRect.height > this.height) && this.showScrollbar;
  }

  setDragDirection(dir: Direction) {
    this.dragDirection = dir;
  }
  getDragDirection() {
    return this.dragDirection;
  }
  onMouseWheel(event) {
    if (this.isEnableMouseWheel() === true) {
      if (this.getMouseWheelAction() === WheelAction.Zoom) {
        this.mouseWheelForScale(event);
      } else {
        this.mouseWheelForMove(event);
      }
    }
  }
  mouseWheelForMove(event) {
    const pos = getEventPosition(event);
    const rect = this.getRect();
    if (checkPoint(pos) && isInRect(rect, pos.x, pos.y)) {
      if (event.stopPropagation) {
        event.stopPropagation();
      }
      if (event.preventDefault) {
        event.preventDefault();
      }
      const deta = event.wheelDelta;
      // 历史背景：wheelDelta 是 WebKit 遗留属性，浏览器约定「向下滚动 = -120、向上滚动 = +120」。
      // 此前 value = deta / 120，正负号直接透传，导致「向下滚 → viewLeftTop.y 减小 → 看到更上面的内容」，
      // 与用户预期相反。v2 b6a0e452 给 hBar 虚拟滚动接入 WheelAction.Scroll 后该问题才暴露
      // （此前 Scroll 分支是死代码，topo 用的 Zoom 分支不受影响）。这里取反：
      // 向下滚（-120）→ value 为正 → viewLeftTop.y 增大 → 视口下移，符合直觉。
      // 注意不要动 mouseWheelForScale：Zoom 分支依赖「向上滚(+120) = 放大」的原生语义。
      let value = 0;
      if (Math.abs(deta) > 10) {
        value = -deta / 120;
      } else {
        value = -deta / 3;
      }
      const { horizontal, vertical } = this.showScroll();
      const obj = this.getScrollSizes(horizontal, vertical);
      const innerViewRect = this.getInnerViewRect();
      const newViewLeftTop = { x: this.viewLeftTop.x, y: this.viewLeftTop.y };
      const vSize = this.getVerticalScrollSize();
      const remain = obj.usefulHeight - vSize.height;
      // 短轨道上滑块可能占满（remain 为 0），此时无可拖动距离，跳过
      if (!Number.isFinite(remain) || remain <= 0 || !Number.isFinite(value)) {
        return;
      }
      const percent = value / remain;
      // 鼠标移动offsetY时，innerView移动的y距离
      const vOffset = percent * (innerViewRect.height - (obj.usefulHeight / this.zoom));
      newViewLeftTop.y = newViewLeftTop.y + vOffset;
      // viewCenter允许到达的最下端
      const maxY = (innerViewRect.y
        + innerViewRect.height
        - (obj.usefulHeight / this.zoom));
      // viewCenter允许到达的最上端
      const minY = innerViewRect.y;
      if (newViewLeftTop.y > maxY) {
        newViewLeftTop.y = maxY;
      } else if (newViewLeftTop.y < minY) {
        newViewLeftTop.y = minY;
      }
      this.viewLeftTop = newViewLeftTop;
      this.notifyChange();
    }
  }
  mouseWheelForScale(event) {
    const pos = getEventPosition(event);
    const rect = this.getRect();
    if (checkPoint(pos) && isInRect(rect, pos.x, pos.y)) {
      if (event.stopPropagation) {
        event.stopPropagation();
      }
      if (event.preventDefault) {
        event.preventDefault();
      }
      const deta = event.wheelDelta;
      let value = 0;
      if (Math.abs(deta) > 10) {
        value = deta / 120;
      } else {
        value = deta / 3;
      }
      let tZoom = (value > 0 ? 1.1 : 0.9) * this.zoom;

      // 缩到 minZoom 即封底并退化实心圆；放大区间内恢复显示（对齐 v2 285a2c91）
      if (tZoom <= this.minZoom) {
        tZoom = this.minZoom;
        this.networkManager?.hideNodeImages();
      } else if (tZoom > 100) {
        tZoom = 100;
      } else {
        this.networkManager?.retNodeImages();
      }

      const realPos = this.getPositionFromCanvas(pos);
      const offset = vectorSub(getRectCenter(rect), pos);

      this.setZoom(tZoom);
      const newOffset = scale(offset, 1 / this.zoom);
      const viewCenter = vectorAdd(realPos, newOffset);
      this.setViewCenter(viewCenter);
      this.notifyChange({ isScale: true });
    }
  }
  onMouseDown(event) {
    const pos = getEventPosition(event);
    const horizontalRect = this.getHorizontalScrollRect();
    const verticalRect = this.getVerticalScrollRect();
    this.tempViewLeftTop = { ...this.viewLeftTop };
    const drawedView = this.getDrawedRect();
    if (validateRect(horizontalRect) && isInRect(horizontalRect, pos.x, pos.y)) {
      this.setClickPos(pos);
      this.setDragDirection(Direction.HORIZONTAL);
    } else if (validateRect(verticalRect) && isInRect(verticalRect, pos.x, pos.y)) {
      this.setClickPos(pos);
      this.setDragDirection(Direction.VERTICAL);
    } else if (validateRect(drawedView) && isInRect(drawedView, pos.x, pos.y)) {
      const position = pointMultiplyMatrix(pos, this.getInverseMatrix());
      if (this.canDragView({ position, event, pos })) {
        this.setClickPos(pos);
        this.setDragDirection(Direction.VIEW);
      }
    }
  }
  // 对齐 v2 11ad161a：拖拽统一经 scrollBy 收敛到可滚动范围，滑块占满轨道时不产生位移
  onMouseMove(event) {
    const eventPos = getEventPosition(event);
    if (!checkPoint(this.clickPos) || !checkPoint(eventPos)) {
      return;
    }
    const direction = this.getDragDirection();
    if (direction === Direction.VIEW) {
      const matrix = this.getInverseMatrix();
      const pos = pointMultiplyMatrix(this.clickPos, matrix);
      const eventPosition = pointMultiplyMatrix(eventPos, matrix);
      this.viewLeftTop = vectorAdd(this.tempViewLeftTop, vectorSub(pos, eventPosition));
      this.innerViewRect = this.computeInnerViewRect();
      this.notifyChange();
    } else {
      const { horizontal, vertical } = this.showScroll();
      const { usefulWidth, usefulHeight, horizontalSize, verticalSize } = this.getScrollSizes(horizontal, vertical);
      const rect = this.getInnerViewRect();
      const { x, y } = vectorSub(eventPos, this.clickPos);
      if (direction === Direction.HORIZONTAL && horizontal) {
        const travel = usefulWidth - horizontalSize.width;
        if (Number.isFinite(travel) && travel > 0) {
          const target = this.tempViewLeftTop.x + (x / travel) * (rect.width - usefulWidth / this.zoom);
          this.scrollBy(target - this.viewLeftTop.x, 0);
        }
      } else if (direction === Direction.VERTICAL && vertical) {
        const travel = usefulHeight - verticalSize.height;
        if (Number.isFinite(travel) && travel > 0) {
          const target = this.tempViewLeftTop.y + (y / travel) * (rect.height - usefulHeight / this.zoom);
          this.scrollBy(0, target - this.viewLeftTop.y);
        }
      }
    }
  }
  onMouseUp() {
    this.innerViewRect = this.computeInnerViewRect();
    this.setClickPos(null);
  }
  public destroy() {
    // this.layer = null as any;
    // fix me
    // this.dirtyRect = null;
  }
}

// 对齐 v2 11ad161a
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getScrollRect(outerRect: Rect | undefined, size: { width?: number; height?: number }, type, percent) {
  if (!outerRect || !Number.isFinite(percent)) {
    return;
  }
  // 内容未超出视口（或刚重设画布范围）时分母为 0，percent 可能为 NaN/Infinity，这里收敛到 [0, 1]
  const offset = clamp(percent, 0, 1);
  let newWidth = size.width || 0;
  let newHeight = size.height || 0;

  if (type === 'horizontal') {
    newHeight = outerRect.height;
  } else {
    newWidth = outerRect.width;
  }
  const widthRemaining = outerRect.width - newWidth;
  const heightRemaining = outerRect.height - newHeight;
  const rect = {
    x: outerRect.x + widthRemaining * offset,
    y: outerRect.y + heightRemaining * offset,
    width: newWidth,
    height: newHeight,
  };
  return rect;
}
