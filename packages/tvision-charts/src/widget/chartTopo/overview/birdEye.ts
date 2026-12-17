/** 拓扑鸟瞰图 */
import { setCanvasSize, drawRect, isInRect, validateRect } from '../../../utils/drawUtil';
import {
  getScaleMatrix,
  pointMultiplyMatrix,
  getTranslateMatrix,
  matrixMultiply,
  getInverseMatrix,
} from '../../../utils/matrixUtil';
import { getRectCenter, hex2Rgba, removeDom } from '../../../utils/commonUtil';
import TopoGroup from '../TopoGroup';
import TopoLink from '../TopoLink';
import TopoNode from '../TopoNode';
import { createCanvas, createOverviewContainer } from './birdEyeHelp';
import { dragStatus } from '../TopoCommon';
import { createMouseEventFromTouchEvent, getEventPosition } from '../../../event/EventHandler';
import { distance } from '../../../utils/vectorUtil';
const DEFAULT_SIZE = 260;
export default class BirdEye {
  private extendParam;
  private overviewDom;
  private parentDom: HTMLElement;
  private renderCanvas;
  private scrollView;
  private operateCanvas;
  private height = DEFAULT_SIZE;
  private width = DEFAULT_SIZE;
  // 缩略图 dark 配色开关（对齐 v2 c7425648「topo图dark主题适配」）
  private isDark = false;
  private matrix;
  // 拖拽操作层的矩形
  private dragInfo = {
    // 拖拽的状态
    status: dragStatus.IDLE,
    // 拓扑图的可视区域
    clipView: null,
    // 当前绘制的鸟瞰图中的矩形
    realRect: null,
    // 上一次鼠标拖拽的位置
    lastEvtPos: { x: null, y: null },
    // 上一次拖着后的矩形位置
    lastRealRect: null,
  };
  private padding = 10;

  public constructor(extendParam) {
    this.extendParam = extendParam;
    this.scrollView = this.extendParam.scrollView;
    this.parentDom = extendParam.parentDom;
    this.isDark = extendParam.isDark;
    // 实现拖拽或者点击事件
    this.handleMouseUp = this.handleMouseUp.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleTouchMove = this.handleTouchMove.bind(this);
    this.handleTouchEnd = this.handleTouchEnd.bind(this);
    this.initOverview();
    this.initListener();
  }

  public setParentDom(dom: HTMLElement) {
    if (this.parentDom !== dom) {
      this.detachEventListener(this.overviewDom);
      this.removeViewDom();
      this.parentDom = dom;
      this.initOverview();
      this.initListener();
    }
  }

  /**
   *初始化拖拽层的监听
   */
  initListener() {
    if (this.overviewDom) {
      this.detachEventListener(this.overviewDom);
      this.overviewDom.addEventListener('mousedown', this.handleMouseDown);
      this.overviewDom.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    }
  }

  detachEventListener(dom) {
    const overviewDom = dom;
    if (overviewDom?.removeEventListener) {
      overviewDom.removeEventListener('mousedown', this.handleMouseDown);
      overviewDom.removeEventListener('mousemove', this.handleMouseMove);
      overviewDom.removeEventListener('mouseup', this.handleMouseUp);
      overviewDom.removeEventListener('touchstart', this.handleTouchStart);
      overviewDom.removeEventListener('touchmove', this.handleTouchMove);
      overviewDom.removeEventListener('touchend', this.handleTouchEnd);
      overviewDom.removeEventListener('touchcancel', this.handleTouchEnd);
    }
  }

  removeViewDom() {
    this.parentDom ? removeDom(this.overviewDom, this.parentDom) : removeDom(this.overviewDom);
    this.overviewDom = null;
  }

  destroy() {
    if (this.overviewDom?.removerEventListener) {
      this.detachEventListener(this.overviewDom);
      this.overviewDom.removerEventListener('mousedown', this.handleMouseDown);
      this.overviewDom.removerEventListener('mousemove', this.handleMouseMove);
      this.overviewDom.removerEventListener('mouseup', this.handleMouseUp);
    }

    this.detachEventListener(this.overviewDom);
    this.removeViewDom();
    this.parentDom = null;
  }


  /**
   * 分两层canvas展示
   * 渲染层绘制拓扑节点和链路
   * 操作层绘制当前界面可见的部分
   */
  initOverview() {
    if (!this.overviewDom) {
      this.overviewDom = createOverviewContainer(this.width, this.height, this.isDark);
      this.renderCanvas = createCanvas();
      this.operateCanvas = createCanvas();
      setCanvasSize(this.renderCanvas, this.width, this.height);
      setCanvasSize(this.operateCanvas, this.width, this.height);
      this.overviewDom.appendChild(this.renderCanvas);
      this.overviewDom.appendChild(this.operateCanvas);
      this.extendParam.parentDom.appendChild(this.overviewDom);
    }
    if (this.extendParam.parentDom) {
      this.parentDom = this.extendParam.parentDom;
      if (!this.parentDom.contains(this.overviewDom)) {
        this.parentDom.appendChild(this.overviewDom);
      }
    }
    // 移动端触摸拖拽时阻止浏览器默认手势
    this.overviewDom.style.touchAction = 'none';
  }


  /** 显示鸟瞰图 */
  public show(style) {
    // 显示鸟瞰图
    this.setOverviewStyle(style);
    this.overviewDom.style.display = 'block';

    this.update();
  }

  private setOverviewStyle({ width, height, bottom, left, right }) {
    if (width) {
      this.overviewDom.style.width = `${width}px`;
      this.width = width;
    }
    if (height) {
      this.overviewDom.style.height =  `${height}px`;
      this.height = height;
    }
    if (bottom) {
      this.overviewDom.style.bottom = `${bottom}px`;
    }
    if (left) {
      this.overviewDom.style.left = `${left}px`;
      this.overviewDom.style.right = null;
    }
    if (right) {
      this.overviewDom.style.right = `${right}px`;
      this.overviewDom.style.left = null;
    }
    setCanvasSize(this.renderCanvas, this.width, this.height);
    setCanvasSize(this.operateCanvas, this.width, this.height);
  }

  /** 显示鸟瞰图 */
  public update() {
    if (this.overviewDom.style.display !== 'block') {
      return;
    }
    // 获取变换矩阵
    this.matrix = this.createMatrix();

    // 绘制核心渲染层
    this.drawRenderLevel();

    // 绘制操作层
    this.drawOperateLevel();
  }

  private drawOperateLevel() {
    const operateCtx = this.operateCanvas?.getContext?.('2d');
    this.clearContextRect(operateCtx);
    const realClipView = this.scrollView.getClipView();
    if (!validateRect(realClipView)) {
      return;
    }
    this.dragInfo.clipView = realClipView;
    // 把可拖拽的区域缓存起来
    const realClipViewPoint = { x: realClipView.x, y: realClipView.y };

    const rectPoint = pointMultiplyMatrix(
      realClipViewPoint,
      this.matrix,
    );
    const ctrlPoint: any = pointMultiplyMatrix(
      {
        x: Math.abs(realClipView.width + realClipViewPoint.x),
        y: Math.abs(realClipView.height + realClipViewPoint.y),
      },
      this.matrix,
    );
    this.dragInfo.realRect = {
      x: rectPoint.x,
      y: rectPoint.y,
      width: ctrlPoint.x - rectPoint.x,
      height: ctrlPoint.y - rectPoint.y,
    };
    drawRect(
      operateCtx,
      rectPoint.x,
      rectPoint.y,
      ctrlPoint.x - rectPoint.x,
      ctrlPoint.y - rectPoint.y,
      this.isDark ? 'rgb(33, 116, 255)' : 'rgb(64, 126, 228)',
      this.isDark ? 'rgb(0, 0, 0)' : '#ffffffff',
      0.5,
    );
  }

  private drawOperateLevelByUser(newRect) {
    const operateCtx = this.operateCanvas?.getContext?.('2d');
    this.clearContextRect(operateCtx);
    drawRect(
      operateCtx,
      newRect.x,
      newRect.y,
      newRect.width,
      newRect.height,
      this.isDark ? 'rgb(33, 116, 255)' : 'rgb(64, 126, 228)',
      this.isDark ? 'rgb(0, 0, 0)' : '#ffffffff',
      0.5,
    );
  }

  private drawRenderLevel() {
    // 绘制节点和链路
    const pipelines = this.extendParam?.dataContainer?.pipelines;
    if (!pipelines) {
      return;
    }
    this.clearContextRect(this.renderCanvas?.getContext?.('2d'));
    pipelines.forEach((els) => {
      if (els instanceof TopoNode || els instanceof TopoGroup) {
        const copyNode = els.getClone();
        copyNode.setLabel('', true);
        copyNode.setSize({ width: 5, height: 5 }, true);
        const location = pointMultiplyMatrix(
          { x: copyNode.location.x, y: copyNode.location.y },
          this.matrix,
        );
        copyNode.setLocation(location, true);
        copyNode.draw(this.renderCanvas?.getContext?.('2d'));
      } else if (els instanceof TopoLink) {
        const copyLink = els.getClone();
        copyLink.setLabel('');

        const fromNode = els.fromNode.getClone();
        fromNode.setSize({ width: 5, height: 5 }, true);
        const locationFromNode = pointMultiplyMatrix(
          { x: fromNode.location.x, y: fromNode.location.y },
          this.matrix,
        );
        fromNode.setLocation(locationFromNode, true);
        copyLink.setFromNode(fromNode);

        const toNode = els.toNode.getClone();
        const locationToNode = pointMultiplyMatrix(
          { x: toNode.location.x, y: toNode.location.y },
          this.matrix,
        );
        toNode.setLocation(locationToNode, true);
        toNode.setSize({ width: 5, height: 5 }, true);
        copyLink.setToNode(toNode);

        copyLink.width = 1;
        copyLink.showArrow = false;
        copyLink.setStyle('edgeType', els.styles.edgeType);
        copyLink.setColor(hex2Rgba(els.color, 0.5));
        copyLink.draw(this.renderCanvas?.getContext?.('2d'));
      }
    });
  }
  /** 隐藏鸟瞰图 */
  public hide() {
    this.overviewDom.style.display = 'none';
  }

  public clearContextRect(ctx) {
    const rect = this.getRect();
    if (rect && ctx) {
      ctx.save();
      ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
      ctx.restore();
    }
  }

  public getRect() {
    return {
      x: 0,
      y: 0,
      width: this.width,
      height: this.height,
    };
  }

  /**
   * 变换矩阵
   * @returns
   */
  public createMatrix() {
    const innerViewRect = this.scrollView?.getInnerViewRect?.();
    const targetRect = {
      x: 0,
      y: 0,
      height: this.height - this.padding,
      width: this.width - this.padding,
    };
    const sourceRect = {
      x: 0,
      y: 0,
      height: innerViewRect.height,
      width: innerViewRect.width,
    };
    const yScale = sourceRect.height === 0 || targetRect.height === 0
      ? 0
      : targetRect.height / sourceRect.height;
    const xScale = sourceRect.width === 0 || targetRect.width === 0
      ? 0
      : targetRect.width / sourceRect.width;
    const scaleMatrix = getScaleMatrix(xScale, yScale);
    const sourceTran = getTranslateMatrix(
      -getRectCenter(innerViewRect).x,
      -getRectCenter(innerViewRect).y,
    );
    const targetTran = getTranslateMatrix(this.width / 2, this.height / 2);

    const worldMatrix = matrixMultiply(sourceTran, scaleMatrix, targetTran);
    return worldMatrix;
  }

  public handleMouseUp() {
    if (this.dragInfo.status === dragStatus.DRAGGING) {
      this.dragInfo.status = dragStatus.IDLE;
    }
    this.dragInfo.lastEvtPos = null;
    this.dragInfo.realRect =  this.dragInfo.lastRealRect;
    this.overviewDom.removeEventListener('mousemove', this.handleMouseMove);
    this.overviewDom.removeEventListener('mouseup', this.handleMouseUp);
    this.overviewDom.removeEventListener('touchmove', this.handleTouchMove);
    this.overviewDom.removeEventListener('touchend', this.handleTouchEnd);
    this.overviewDom.removeEventListener('touchcancel', this.handleTouchEnd);
  }
  public handleTouchStart(event: TouchEvent) {
    event.preventDefault();
    const mouseEvent = createMouseEventFromTouchEvent(event, 'mousedown');
    if (!mouseEvent) {
      return;
    }
    this.overviewDom.removeEventListener('touchmove', this.handleTouchMove);
    this.overviewDom.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    this.overviewDom.removeEventListener('touchend', this.handleTouchEnd);
    this.overviewDom.addEventListener('touchend', this.handleTouchEnd, { passive: false });
    this.overviewDom.removeEventListener('touchcancel', this.handleTouchEnd);
    this.overviewDom.addEventListener('touchcancel', this.handleTouchEnd, { passive: false });
    this.handleMouseDown(mouseEvent as any);
  }
  public handleTouchMove(event: TouchEvent) {
    event.preventDefault();
    const mouseEvent = createMouseEventFromTouchEvent(event, 'mousemove');
    if (!mouseEvent) {
      return;
    }
    this.handleMouseMove(mouseEvent as any);
  }
  public handleTouchEnd(event: TouchEvent) {
    event.preventDefault();
    this.handleMouseUp();
  }
  public handleMouseDown(event: MouseEvent) {
    event.preventDefault();
    const pos = getEventPosition(event);
    this.overviewDom.removeEventListener('mousemove', this.handleMouseMove);
    this.overviewDom.addEventListener('mousemove', this.handleMouseMove);
    this.overviewDom.removeEventListener('mouseup', this.handleMouseUp);
    this.overviewDom.addEventListener('mouseup', this.handleMouseUp);
    if (!this.dragInfo.clipView) {
      return;
    }
    if (isInRect(this.dragInfo.realRect, pos.x, pos.y)) {
      // 记录选中的对象并修改拖拽的状态
      this.dragInfo.status = dragStatus.DRAG_START;
      // 记录mouse开始的坐标
      this.dragInfo.lastEvtPos = pos;
      // 修改鼠标的状态，可拖拽
      this.overviewDom.style.cursor = 'move';
    } else {
      // 修改鼠标的状态， 不可拖拽
      this.overviewDom.style.cursor = 'default';
      // 绘制矩形到这个位置，并拓扑图联动
      // if (this.dragInfo.status == dragStatus.IDLE) {
      if (this.dragInfo?.realRect) {
        const lastRect = {
          x: pos.x - this.dragInfo.realRect.width / 2,
          y: pos.y - this.dragInfo.realRect.height / 2,
          width: this.dragInfo.realRect.width,
          height: this.dragInfo.realRect.height,
        };
        this.drawOperateLevelByUser(lastRect);
        // this.dragInfo.realRect = lastRect;
        this.dragInfo.lastRealRect = lastRect;
      }
      this.handleMouseUp();

      // 拓扑图联动
      const inverseMatrix = getInverseMatrix(this.matrix);
      const location = pointMultiplyMatrix(
        { x: pos.x, y: pos.y },
        inverseMatrix,
      );
      this.scrollView.setViewCenter(location);
      this.scrollView.notifyChange();
      // }
    }
  }
  public handleMouseMove(event: MouseEvent) {
    event.preventDefault();
    const pos = getEventPosition(event);
    if (this.dragInfo.status === dragStatus.DRAG_START
      && (!this.dragInfo.lastEvtPos || distance(pos, this.dragInfo.lastEvtPos))) {
      this.dragInfo.status = dragStatus.DRAGGING;
    } else if (this.dragInfo.status === dragStatus.DRAGGING) {
      // 正在拖拽
      const moveX = this.dragInfo.realRect.x + pos.x - this.dragInfo.lastEvtPos.x;
      const moveY = this.dragInfo.realRect.y + pos.y - this.dragInfo.lastEvtPos.y;
      let  movePoint = {
        x: moveX > 0 ? moveX : 0,
        y: moveY > 0 ? moveY : 0,
      };
      movePoint = {
        x: movePoint.x + this.dragInfo.realRect.width < this.width
          ? movePoint.x : this.width - this.dragInfo.realRect.width,
        y: movePoint.y + this.dragInfo.realRect.height < this.height
          ? movePoint.y : this.height - this.dragInfo.realRect.height,
      };
      // 绘制用户拖动后的矩形
      const lastRect = {
        x: movePoint.x,
        y: movePoint.y,
        width: this.dragInfo.realRect.width,
        height: this.dragInfo.realRect.height,
      };
      this.drawOperateLevelByUser(lastRect);
      // this.dragInfo.realRect = lastRect;
      this.dragInfo.lastRealRect = lastRect;

      // 拓扑图联动
      const inverseMatrix = getInverseMatrix(this.matrix);
      const location = pointMultiplyMatrix(
        { x: movePoint.x + this.dragInfo.realRect.width / 2, y: movePoint.y + this.dragInfo.realRect.height / 2 },
        inverseMatrix,
      );
      this.scrollView.setViewCenter(location);
      this.scrollView.notifyChange();
    }
  }
}
