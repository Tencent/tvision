import { Legend } from './Legend';
import Pagination from '../../view/pagination';
import BasicRenderItem from '../../render/BasicRenderItem';
import ScrollView, { ScrollbarStyle } from '../../view/scrollView';
import { clipDrawRect, getPaddings, isInRect, mergeRect, rectMinusPaddings, sizeAddPaddings, validateRect } from '../../utils/drawUtil';
import { checkPoint, convertPercent, equal } from '../../utils/commonUtil';
import EventHandler, { getEventPosition } from '../../event/EventHandler';
import ViewClip from '../../view/viewClip';
import Rect from '../../interface/Rect';
import { Paddings } from '../../interface/paddings';
import { Dependency } from '../../utils/dependency';
import { EventNameEnum } from '../../utils/constant';

// 图例相对bottom的距离
const defaultPaddingBottom = 5;
// 图例相对top的距离
const defaultPaddingTop = 0;

export default class PaginationLocalElement extends BasicRenderItem {
  name = 'legend';
  // 用于图例、分页图例的局部刷新
  public legend: Legend;
  // 分页
  public pagination: Pagination = new Pagination();
  viewClip: ViewClip;
  eventHandler: EventHandler;
  paddings: Paddings = {
    paddingBottom: defaultPaddingBottom,
    paddingTop: defaultPaddingTop,
  };
  // 图例点击事件
  legendClick: (_event) => void;
  // 图例 hover 事件（name 为空表示离开）
  legendHover: (_name: string | null) => void;
  constructor() {
    super();
    this.onMouseDown = this.onMouseDown.bind(this);
    // review §6-P2-3：改用 ForHover 命名，避免覆盖基类 BasicRenderItem 的
    // onMouseMove(x,y,target,event) / onMouseLeave(x,y,target,event) 命中分发签名；
    // 与同文件的 ScrollLegend 保持一致
    this.onMouseMoveForHover = this.onMouseMoveForHover.bind(this);
    this.onMouseLeaveForHover = this.onMouseLeaveForHover.bind(this);
  }
  /**
 * 设置图例点击
 * @param callback
 */
  setLegendClick(callback) {
    this.legendClick = callback;
  }
  /**
   * 设置图例 hover 回调（用于 emphasis.focus 联动）
   */
  setLegendHover(callback) {
    this.legendHover = callback;
  }
  /**
   * 鼠标移动：命中图例项则派发 legendHover(name)，否则派发 legendHover(null)
   */
  public onMouseMoveForHover(event): void {
    if (!this.legendHover || !this.legend?.isVisible?.()) {
      return;
    }
    const item = this.getLegendItemByPos(event);
    this.legendHover(item?.getName?.() ?? null);
  }
  /**
   * 鼠标离开画布：清空 hover
   */
  public onMouseLeaveForHover(): void {
    this.legendHover?.(null);
  }
  /**
   * 设置分页
   * @param pagination
   */
  public setPagination(pagination) {
    this.pagination = pagination;
    if (this.pagination) {
      this.pagination.setClickCallback(() => {
        this.dirtyItself();
      });
    }
  }
  public setEventHandler(handler) {
    this.eventHandler = handler;
  }
  /**
   * 设置图例
   * @param legend
   */
  public setLegend(legend) {
    this.legend = legend;
    this.legend.setLocalElement(this);
  }
  /**
   * 设置padding
   * @param paddings
   */
  setPaddings(paddings) {
    this.paddings = getPaddings(paddings);
  }
  /**
   * 获取预设尺寸
   * @returns
   */
  applySize = () => {
    if (this.legend?.isVisible?.() !== true) {
      return;
    }
    this.legend.setPosition(0, 0);
    this.legend.calculate();
    const size = this.legend.getRect();
    const newSize = sizeAddPaddings(size, this.paddings);
    // return newSize;
    return { ...newSize, ... this.getLayoutConfig() };
  };
  /**
 * 处理mousedown
 * @param event
 */
  public onMouseDown(event): void {
    if (this.legend.isVisible()) {
      if (this.pagination.needPagination()) {
        this.pagination.onClick(event);
      } else {
        this.legendClick?.(event);
      }
    }
  }
  /**
 * 获取被点击的item
 * @param event
 * @returns
 */
  getLegendItemByPos(event) {
    if (!event) {
      return;
    }
    const pos = getEventPosition(event);
    if (!checkPoint(pos)) {
      return;
    }
    if (this.legend.isVisible()) {
      if (this.pagination.needPagination()) {
        if (this.viewClip.isInRectRegion(pos.x, pos.y)) {
          // 对获取的鼠标点击位置进行转换
          const point = this.pagination.transformPos(pos.x, pos.y);
          return this.legend.getLegendItemByPos(point.x, point.y);
        }
      } else {
        const t = this.legend.getLegendItemByPos(pos.x, pos.y);
        return t;
      }
    }
  }
  /**
   * 初始化事件监听
   */
  initEventListener(eventHandler: EventHandler, dependency: Dependency) {
    // 对齐 v2 559832c7：依赖数组清空——带依赖时刷新会触发 cleanup+re-register，
    // 闭包里捕获的过期引用导致监听失效（图例刷新后不能点击）；注册一次即可，
    // onMouseDown 内部动态读取 this 上的最新状态
    dependency.effect('PaginationLocalElement_initEventListener', () => {
      eventHandler.registerListener('mousedown', this.onMouseDown);
      eventHandler.registerListener('mousemove', this.onMouseMoveForHover);
      eventHandler.registerListener('mouseleave', this.onMouseLeaveForHover);
      return () => {
        eventHandler.unRegisterListener('mousedown', this.onMouseDown);
        eventHandler.unRegisterListener('mousemove', this.onMouseMoveForHover);
        eventHandler.unRegisterListener('mouseleave', this.onMouseLeaveForHover);
      };
    }, []);
  }

  /**
 * 卸载事件监听
 */
  detachEventListener() {
    if (this.eventHandler) {
      if (this.onMouseDown) {
        this.eventHandler.unRegisterListener('mousedown', this.onMouseDown);
      }
      if (this.onMouseMoveForHover) {
        this.eventHandler.unRegisterListener('mousemove', this.onMouseMoveForHover);
      }
      if (this.onMouseLeaveForHover) {
        this.eventHandler.unRegisterListener('mouseleave', this.onMouseLeaveForHover);
      }
    }
  }
  /**
 * 计算布局
 * @param tempRect
 * @returns
 */
  calculateLayout(tempRect: Rect) {
    super.calculateLayout(tempRect);
    if (!validateRect(tempRect)) {
      return;
    }
    const prePareRect = rectMinusPaddings(tempRect, this.paddings);
    this.legend.setWidth(prePareRect.width);
    this.legend.setPosition(prePareRect.x, prePareRect.y);
    this.legend.calculate();
    const innerWidth = this.legend.getInnerWidth();
    const paginationHeight = prePareRect.height + 0;
    if (equal(this.viewClip, undefined)) {
      this.viewClip = new ViewClip();
    }
    this.pagination.setViewClip(this.viewClip);
    this.pagination.setClickCallback(() => {
      this.legend.refresh();
    });
    this.pagination.setViewClickCallback((p) => {
      this.legendClick?.({ offsetX: p.x, offsetY: p.y });
    });
    // 图例分页
    this.pagination.setPosition(prePareRect.x, prePareRect.y);
    this.pagination.setSize(prePareRect.width, paginationHeight);
    // 分页点击按钮
    this.pagination.setBtnSize(20, paginationHeight);
    this.viewClip.setViewPos(prePareRect.x, prePareRect.y);
    this.viewClip.setInnerWidth(innerWidth);
    const viewWidth = this.pagination.getViewWidth();
    this.viewClip.setSize(viewWidth, prePareRect.height);
  };
  /**
 * 获取矩形区域
 * @returns
 */
  getRect() {
    if (this.legend?.isVisible?.()) {
      return this.rect;
    }
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx) {
    if (this.legend.isVisible()) {
      if (this.pagination.needPagination()) {
        this.pagination.draw(ctx, [this.legend]);
      } else {
        this.legend.draw(ctx);
      }
    }
  }
  public destroy() {
    super.destroy();
    this.legend = null as any;
    this.pagination = null as any;
    this.viewClip?.destroy?.();
    this.viewClip = null;
    this.detachEventListener();
  }
}

export class ScrollLegend extends BasicRenderItem {
  name = 'legend';
  legend: Legend;
  // 最大高度
  maxHeight: number;
  // 滚动的视图
  scrollView: ScrollView;
  eventHandler: EventHandler;
  paddings: Paddings = {
    paddingBottom: defaultPaddingBottom,
    paddingTop: defaultPaddingTop,
  };
  constructor() {
    super();
    this.onMouseDown = this.onMouseDown.bind(this);
    // 同 PaginationLocalElement：避免覆盖基类 BasicRenderItem 的
    // onMouseMove(x,y,target,event) / onMouseLeave(x,y,target,event) 命中分发签名
    this.onMouseMoveForHover = this.onMouseMoveForHover.bind(this);
    this.onMouseLeaveForHover = this.onMouseLeaveForHover.bind(this);
    this.onMouseMoveForScroll = this.onMouseMoveForScroll.bind(this);
    this.onMouseLeaveForScroll = this.onMouseLeaveForScroll.bind(this);
    this.onMouseWheel = this.onMouseWheel.bind(this);
    this.scrollView = new ScrollView();
    // 短轨道上限制最小滑块比例，保证滑块有可拖动距离（对齐 v2 11ad161a）
    this.scrollView.minScrollThumbRatio = 0.5;
  }
  /**
   * 图例点击回调
   */
  legendClick: (_event) => void;
  /**
   * 图例 hover 回调（用于 emphasis.focus 联动，name 为 null 表示离开）
   */
  legendHover: (_name: string | null) => void;
  /**
   * 设置图例点击回调
   * @param callback
   */
  setLegendClick(callback) {
    this.legendClick = callback;
  }
  /**
   * 设置图例 hover 回调
   */
  setLegendHover(callback) {
    this.legendHover = callback;
  }
  /**
   * 鼠标移动：命中图例项则派发 legendHover(name)，否则派发 legendHover(null)
   */
  public onMouseMoveForHover(event): void {
    if (!this.legendHover || !this.legend?.isVisible?.()) {
      return;
    }
    const item = this.getLegendItemByPos(event);
    this.legendHover(item?.getName?.() ?? null);
  }
  public onMouseLeaveForHover(): void {
    this.legendHover?.(null);
  }

  /**
   * 滚动条拖拽 + 滚动条 hover 状态（对齐 v2 d4b1d451）
   */
  public onMouseMoveForScroll(event): void {
    if (!this.scrollView) {
      return;
    }
    this.scrollView.onMouseMove(event);
    this.scrollView.updateScrollbarHover(getEventPosition(event));
  }

  /**
   * 鼠标移出：结束拖拽并清除滚动条 hover 状态
   */
  public onMouseLeaveForScroll(): void {
    this.scrollView?.onMouseUp();
    this.scrollView?.clearScrollbarHover();
  }

  /**
   * 滚轮浏览图例：纵向滚轮滚动纵向溢出，横向溢出时按 shift / deltaX / 仅有横向
   * 滚动条来决定走横向（对齐 v2 11ad161a）
   */
  public onMouseWheel(event: WheelEvent) {
    const pos = getEventPosition(event);
    const view = this.scrollView;
    const rect = view.getRect();
    if (!this.legend?.isVisible() || !checkPoint(pos) || !validateRect(rect) || !isInRect(rect, pos.x, pos.y)) {
      return;
    }
    const { horizontal, vertical } = view.showScroll();
    const useHorizontal = horizontal && (event.shiftKey || !vertical || Math.abs(event.deltaX) > Math.abs(event.deltaY));
    if (!useHorizontal && !vertical) {
      return;
    }
    const delta = (useHorizontal && event.deltaX) || event.deltaY;
    const clip = view.getDrawedRect();
    const pageSize = useHorizontal ? clip.width : clip.height;
    const scale = event.deltaMode === 1 ? 16 : (event.deltaMode === 2 ? pageSize : 1);
    if (!Number.isFinite(delta) || !delta) {
      return;
    }
    const step = Math.sign(delta) * Math.min(Math.abs(delta * scale), pageSize / 2);
    event.preventDefault?.();
    event.stopPropagation?.();
    view.scrollBy(useHorizontal ? step : 0, useHorizontal ? 0 : step);
  }

  setLegend(legend) {
    this.legend = legend;
  }

  /**
   * 设置滚动条滑块样式（对齐 v2 d4b1d451）
   */
  setScrollbarStyle(style: ScrollbarStyle) {
    this.scrollView.setScrollbarStyle(style);
  }

  setPaddings(paddings: Paddings) {
    this.paddings = getPaddings(paddings);
  }
  /**
 * 初始化事件监听
 */
  initEventListener(eventHandler: EventHandler, dependency: Dependency) {
    dependency.effect('ScrollLengend_initEventListener', () => {
      if (this.scrollView) {
        eventHandler.registerListener('mousedown', this.onMouseDown);
        eventHandler.registerListener('mousemove', this.onMouseMoveForScroll);
        eventHandler.registerListener('mouseleave', this.onMouseLeaveForScroll);
        eventHandler.registerListener('mouseup', this.scrollView.onMouseUp);
        eventHandler.registerListener('mousewheel', this.onMouseWheel);
      } else if (this.legendClick) {
        eventHandler.registerListener('click', this.legendClick);
      }
      // 用于 emphasis.focus 联动：额外挂 mousemove/mouseleave 到 hover 命中
      eventHandler.registerListener('mousemove', this.onMouseMoveForHover);
      eventHandler.registerListener('mouseleave', this.onMouseLeaveForHover);

      const handleSizeChange = () => {
        this.scrollView.resetInnerViewRect();
      };

      eventHandler.registerBatchEventListener(EventNameEnum.sizeChange, handleSizeChange);

      // 对齐 v2 559832c7：cleanup 与注册分支对称地全量清理，否则旧实例销毁时
      // 鼠标监听残留，堆积的旧监听会抢占新实例的注册（刷新后图例不能点击）。
      // 清理条件与上方注册逻辑及 detachEventListener 保持一致
      return () => {
        if (this.scrollView) {
          eventHandler.unRegisterListener('mousedown', this.onMouseDown);
          eventHandler.unRegisterListener('mousemove', this.onMouseMoveForScroll);
          eventHandler.unRegisterListener('mouseleave', this.onMouseLeaveForScroll);
          eventHandler.unRegisterListener('mouseup', this.scrollView.onMouseUp);
          eventHandler.unRegisterListener('mousewheel', this.onMouseWheel);
        } else if (this.legendClick) {
          eventHandler.unRegisterListener('click', this.legendClick);
        }
        eventHandler.unRegisterListener('mousemove', this.onMouseMoveForHover);
        eventHandler.unRegisterListener('mouseleave', this.onMouseLeaveForHover);
        eventHandler.unRegisterBatchEventListener(EventNameEnum.sizeChange, handleSizeChange);
      };
    }, []);
  }
  /**
 * 处理鼠标点击
 * @param event
 * @returns
 */
  public onMouseDown(event) {
    const pos = getEventPosition(event);
    if (!checkPoint(pos)) {
      return;
    }
    if (this.scrollView) {
      const r = this.scrollView.getDrawedRect();
      if (validateRect(r) && isInRect(r, pos.x, pos.y)) {
        const realPos = this.scrollView.getPositionFromCanvas(pos);
        this.legendClick?.({ offsetX: realPos.x, offsetY: realPos.y });
      } else {
        this.scrollView?.onMouseDown(event);
      }
    } else if (this.legend?.isVisible()) {
      this.legendClick({ offsetX: pos.x, offsetY: pos.y });
    }
  }
  /**
 * 获取被点击的图例item
 * @param event
 * @returns
 */
  getLegendItemByPos(event) {
    if (!event) {
      return;
    }
    const pos = getEventPosition(event);
    // 修复：原逻辑为 `checkPoint(pos) || !...isVisible()`，pos 合法时反而 return，
    // 导致 hover 命中始终为空；改为 !checkPoint(pos) 才正确
    if (!checkPoint(pos) || !this.legend?.isVisible()) {
      return;
    }
    if (this.scrollView) {
      const r = this.scrollView.getDrawedRect();
      if (validateRect(r) && isInRect(r, pos.x, pos.y)) {
        const realPos = this.scrollView.getPositionFromCanvas(pos);
        return this.legend.getLegendItemByPos(realPos.x, realPos.y);
      }
    } else {
      return this.legend.getLegendItemByPos(pos.x, pos.y);
    }
  }
  /**
 * 卸载
 */
  detachEventListener() {
    if (this.eventHandler) {
      if (this.scrollView) {
        this.eventHandler.unRegisterListener('mousedown', this.onMouseDown);
        this.eventHandler.unRegisterListener('mousemove', this.onMouseMoveForScroll);
        this.eventHandler.unRegisterListener('mouseleave', this.onMouseLeaveForScroll);
        this.eventHandler.unRegisterListener('mouseup', this.scrollView.onMouseUp);
        this.eventHandler.unRegisterListener('mousewheel', this.onMouseWheel);
      } else if (this.legendClick) {
        this.eventHandler.unRegisterListener('click', this.legendClick);
      }
      // 对称清理 emphasis.focus hover 相关监听
      this.eventHandler.unRegisterListener('mousemove', this.onMouseMoveForHover);
      this.eventHandler.unRegisterListener('mouseleave', this.onMouseLeaveForHover);
    }
  }

  /**
   * 设置最大高度
   * @param height
   */
  setMaxHeight(height) {
    this.maxHeight = height;
  }
  /**
   * 获取最大高度
   * @returns
   */
  getMaxHeight() {
    return this.maxHeight;
  }
  /**
   * 计算预设尺寸。
   * 父级纵向布局会传入可用宽度：只有以实际可用宽度测量，窄容器下才能算出真实行数与高度，
   * 否则 applySize 先按旧宽度算高、calculateLayout 再按新宽度重排，两边不一致导致图例不可滚动
   * （对齐 v2 11ad161a）
   * @param availableWidth 父布局传入的可用宽度，缺省取图例自身宽度
   * @returns
   */
  public applySize(availableWidth = this.legend?.getWidth()) {
    if (!this.legend?.isVisible()) {
      return;
    }
    const config = this.getLayoutConfig();
    const width = Math.min(
      availableWidth,
      convertPercent(availableWidth, config?.width, availableWidth),
      convertPercent(availableWidth, config?.maxWidth, availableWidth),
    );
    const maxHeight = Number.isFinite(this.maxHeight) ? this.maxHeight : Infinity;
    const rect = rectMinusPaddings({ x: 0, y: 0, width, height: maxHeight }, this.paddings);
    const { height } = this.measureLayout(Math.max(0, rect.width), maxHeight);
    const size = sizeAddPaddings({ width: Math.max(0, rect.width), height }, this.paddings);
    return { ...size, ...config };
  }

  /**
   * 以给定宽度测量图例：按需为纵向滚动条预留宽度，并判断是否需要横向滚动条
   * @param width 内容区宽度
   * @param maxHeight 最大高度
   * @returns 滚动条宽度、内容实际宽高与最终高度
   */
  private measureLayout(width: number, maxHeight: number) {
    const configuredWidth = this.scrollView.scrollbarStyle?.barWidth ?? this.scrollView.barWidth;
    const barWidth = Math.max(0, Math.min(configuredWidth, width - 1, maxHeight - 1));
    this.legend.setWidth(width);
    this.legend.calculate();

    let contentWidth = this.legend.getInnerWidth();
    let contentHeight = this.legend.getHeight();
    let horizontal = contentWidth > width;
    const vertical = contentHeight + (horizontal ? barWidth : 0) > maxHeight;
    if (vertical && barWidth > 0) {
      this.legend.setWidth(width - barWidth);
      this.legend.calculate();
      contentWidth = this.legend.getInnerWidth();
      contentHeight = this.legend.getHeight();
      horizontal = contentWidth > width - barWidth;
    }
    return {
      barWidth,
      contentWidth,
      contentHeight,
      height: Math.min(maxHeight, contentHeight + (horizontal ? barWidth : 0)),
    };
  }

  /**
   * 计算布局
   * @param tempRect
   * @returns
   */
  public calculateLayout(tempRect: Rect): void {
    super.calculateLayout(tempRect);
    if (!validateRect(tempRect)) {
      return;
    }
    const rect = rectMinusPaddings(tempRect, this.paddings);
    const width = Math.max(0, rect.width);
    const maxHeight = Math.max(0, Math.min(rect.height, Number.isFinite(this.maxHeight) ? this.maxHeight : Infinity));
    const view = this.scrollView;
    this.legend.setPosition(rect.x, rect.y);
    const { barWidth, contentWidth, contentHeight, height } = this.measureLayout(width, maxHeight);
    // 记录当前滚动位置，重设画布范围后恢复，避免每次重排都跳回顶部
    const oldX = view.viewLeftTop.x - view.x;
    const oldY = view.viewLeftTop.y - view.y;

    view.setOnDirty(() => this.dirtyItself());
    view.setPosition(rect.x, rect.y);
    view.setWidth(width);
    view.setHeight(height);
    view.barWidth = barWidth;
    view.setShowScrollbar(barWidth > 0);
    view.setRangeRect({ x: rect.x, y: rect.y, width: contentWidth, height: contentHeight });
    view.setInnerViewRect(null);
    view.setViewLeftTop({ x: rect.x, y: rect.y });
    view.resetInnerViewRect();
    view.scrollBy(oldX || 0, oldY || 0);
  }


  /**
   * 获取脏矩形区域
   * @returns
   */
  public getDirtyRect() {
    const r = this.scrollView?.getDirtyRect();
    let dirtyRect = super.getDirtyRect();
    if (validateRect(r)) {
      dirtyRect = mergeRect(r, dirtyRect);
    } else {
      const r = this.legend?.getRect();
      dirtyRect = mergeRect(r, dirtyRect);
    }
    return dirtyRect;
  }

  // public getRect() {
  //   let pRect = super.getDirtyRect();
  //   if (this.scrollView) {
  //     const r1 = this.scrollView.getRect();
  //     pRect = mergeRect(pRect, r1);
  //     return pRect;
  //   }
  //   if (this.legend?.isVisible?.()) {
  //     const r2 = this.legend.getRect();
  //     pRect = mergeRect(pRect, r2);
  //   }
  //   return pRect;
  // }


  /**
   * 绘制方法
   * @param ctx
   * @returns
   */
  draw(ctx: CanvasRenderingContext2D) {
    if (this.legend?.isVisible() !== true) {
      return;
    }
    if (this.scrollView) {
      const r = this.scrollView.getRect();
      if (!validateRect(r) ||  (r.width === 0 && r.height === 0)) {
        return;
      }

      ctx.clearRect(r.x, r.y, r.width, r.height);
      ctx.save();
      const clipRect = this.scrollView.getClipView();
      if (validateRect(clipRect)) {
        this.scrollView.applyTransform(ctx);
        clipDrawRect(ctx, () => {
          this.legend.draw(ctx);
        }, clipRect);
      }
      ctx.restore();
      this.scrollView.draw(ctx);
    } else {
      this.legend.draw(ctx);
    }
  }
  /**
   * 销毁方法
   */
  public destroy(): void {
    super.destroy();
    this.scrollView.destroy();
  }
}

