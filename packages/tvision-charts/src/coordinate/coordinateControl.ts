import { checkPoint, clone, convertToNum, getByPath, getIndexRangeFromPercent, isNum } from '../utils/commonUtil';
import {
  isInRect,
  calculateRect,
  validateRect,
  getSectionIntersect,
  rectMinusRect,
  mergeRect,
  drawRect,
} from '../utils/drawUtil';
import { OptionManager } from '../option/optionManager';
import { Coordinate } from './coordinate';
import DataContainer from '../dataContainer';
import DragActionHandler from '../event/dragActionHandler';
import { Toolbox } from '../component/toolbox/toolbox';
import EventHandler, { getEventPosition } from '../event/EventHandler';
import UserEvent from '../event/userEvent';
import HorizontalValueAxis from './horizontalValueAxis';
import VerticalCategoryAxis from './verticalCategoryAxis';
import HorizontalCategoryAxis from './horizontalCategoryAxis';
import VerticalValueAxis from './verticalValueAxis';
import AbstractAxis from './AbstractAxis';
import Interaction from '../animation/interaction';
import PrimitivePoint from '../interface/PrimitivePoint';
import BasicRenderItem from '../render/BasicRenderItem';
import { getInverseMatrix, pointMultiplyMatrix } from '../utils/matrixUtil';
import RotateTextRender from '../render/rotateTextRender';
import { AXIS_DRAW_PIXEL_OFFSET, DEFAULT_FONT_FAMILY, EventNameEnum } from '../utils/constant';
const { EVENT_IDS, Event } = UserEvent;

export default class CoordinateControl extends BasicRenderItem {
  public localElement: BasicRenderItem;
  public paddings;
  public coordinate: Coordinate;
  public optionManager: OptionManager;
  public progressBar;
  public dataContainer: DataContainer;
  public toolbox: Toolbox;
  public coordinateHeight = 0; // 高度，由width转换
  public coordinateWidth = 0; // 宽度，由height转换
  public xAxisLength; // x轴长度
  public yAxisLength; // y轴长度
  public x;
  public y;
  public dragActionHandler: DragActionHandler = new DragActionHandler();
  public needDrawZoomRect;
  // public _matrixCache: any = [];
  public eventHandler: EventHandler;
  public progressChange: Function;
  public groupId: string;
  public interaction: Interaction;
  public tempWidth = 200;
  public tempHeight = 50;
  public zoomRect = new CoordinateControlDragRect();
  public constructor() {
    super();
    this.handleMouseMoveForDrag = this.handleMouseMoveForDrag.bind(this);
    this.handleMouseUpForDrag = this.handleMouseUpForDrag.bind(this);
    this.handleMouseLeaveForDrag = this.handleMouseLeaveForDrag.bind(this);
    this.handleMouseDownForDrag = this.handleMouseDownForDrag.bind(this);
    this.dragActionHandler.setStateResetCallback(() => {});
  }
  public setSize(width, height) {
    this.tempHeight = height;
    this.tempWidth = width;
  }
  applySize()  {
    if (this.coordinate?.horizontalAxisArray.length > 0 || this?.coordinate.verticalAxisArray?.length > 0) {
      return { width: this.tempWidth, height: this.tempHeight };
    }
    return { width: 0, height: 0 };
  }
  calculateLayout(rect) {
    this.updateRegion(rect);
    this.eventHandler.dispatchBatchEvent(EventNameEnum.xAxisChange, undefined);
  }
  public setEventHandler(eventHandler) {
    this.eventHandler = eventHandler;
  }
  public setToolbox(toolbox) {
    this.toolbox = toolbox;
  }
  public setGroupId(groupId) {
    this.groupId = groupId;
  }
  public getToolbox() {
    return this.toolbox;
  }
  public setLocalElement(localElement) {
    this.localElement = localElement;
  }
  public setZoomChangeCallback(progressChange) {
    this.progressChange = progressChange;
  }
  public initCoordinate(optionManager, dataContainer: DataContainer, progressBar) {
    // 初始化coordinateController
    this.optionManager = optionManager;
    this.progressBar = progressBar;
    // 创建coordinate
    const coordinate = this.buildCoordinate();
    const stat = this.optionManager.getFromOption('stat');
    coordinate.setStat(!!stat);
    this.setCoordinate(coordinate);
    // let canvasSize = this.optionManager.getSize();
    // 计算paddings
    // this.paddings = optionManager.getGrid(canvasSize.width, canvasSize.height);
    this.dataContainer = dataContainer;
  }

  public updateRegion(rect) {
    this.x = rect.x;
    this.y = rect.y;
    this.coordinateWidth = rect.width;
    this.coordinateHeight = rect.height;
  }

  public setCoordinate(coordinate) {
    this.coordinate = coordinate;
  }

  public getCoordinate() {
    return this.coordinate;
  }

  public getXAxisLength() {
    return this.xAxisLength;
  }

  public getYAxisLength() {
    return this.yAxisLength;
  }

  public getCoordinateRegion() {
    return this.coordinate.getViewRect();
  }

  public needRefresh() {
    return this.coordinate.needRefresh() || this.needDrawZoomRect;
  }

  public drawCoordinate(bottomCtx, callback: any = undefined) {
    bottomCtx.save();
    // 坐标位移0.5像素的原因：canvas在绘制的时候，整数点坐标在屏幕像素的中间点，
    // 绘制的时候，线条会俩边都占一半，在视觉上看起来是俩个像素的效果。
    bottomCtx.translate(AXIS_DRAW_PIXEL_OFFSET, AXIS_DRAW_PIXEL_OFFSET);
    // 设置索引间隔，忽略部分x轴刻度
    this.coordinate.draw(bottomCtx);
    // 恢复save保存时的状态
    bottomCtx.restore();
    // 坐标和图例在同一层,坐标轴重绘，图例也重绘
    if (callback) {
      callback();
    }
  }

  public getCoordinateInfo(xAxisIndex = 0, yAxisIndex = 0) {
    const rightBtnValue = this.progressBar.getRightBtnValue();
    const leftBtnValue = this.progressBar.getLeftBtnValue();
    const coordinate = this.getCoordinate();
    const transformMatrix = coordinate.createTransformMatrix(xAxisIndex, yAxisIndex);
    const verticalAxis = coordinate.getVerticalAxisByIndex(yAxisIndex);
    const horizontalAxis = coordinate.getHorizontalAxisByIndex(xAxisIndex);
    let max = 0;
    if (horizontalAxis && !horizontalAxis.isValueAxis()) {
      max = getByPath(horizontalAxis.axisParam, ['data', 'length'], 0);
    } else {
      max = getByPath(verticalAxis.axisParam, ['data', 'length'], 0);
    }
    // 双数值轴下没有类目轴提供长度。退化为取该轴组合上最长的系列数据长度，
    // 使仍按类目索引定位的系列（如折线）不至于拿到空区间而完全不绘制。
    // 与 Coordinate.handleRange() 共用同一实现，避免绘制区间与数值域区间不一致。
    if (!max && horizontalAxis?.isValueAxis() && verticalAxis?.isValueAxis()) {
      max = this.dataContainer.getMaxIndexedDataLength(yAxisIndex, xAxisIndex);
    }

    let startIndex;
    let endIndex;
    if (typeof max === 'number') {
      const indexRange = getIndexRangeFromPercent(max, leftBtnValue, rightBtnValue);
      startIndex = indexRange.startIndex;
      endIndex = indexRange.endIndex;
    }
    return {
      startIndex,
      endIndex,
      transformMatrix,
      rect: coordinate.getCoordinateRect(),
      verticalAxis,
      horizontalAxis,
    };
  }

  public handleXAxisChange(callback: any = undefined) {
    // x轴缩放值发生变化
    const rightBtnValue = this.progressBar.getRightBtnValue();
    const leftBtnValue = this.progressBar.getLeftBtnValue();
    this.xAxisLength = this.coordinateWidth;
    this.yAxisLength = this.coordinateHeight;
    const { coordinate } = this;
    coordinate.setDataContainer(this.dataContainer);
    coordinate.setStartPercent(leftBtnValue);
    coordinate.setEndPercent(rightBtnValue);
    // 设置coordinate的宽
    coordinate.setWidth(this.xAxisLength);
    // 设置coordinate的长
    coordinate.setHeight(this.yAxisLength);
    coordinate.setX(this.x);
    coordinate.setY(this.y);
    coordinate.calculate();
    coordinate.computeThreshold();
    // coordinate.refresh();
    if (this.localElement) {
      this.localElement.dirtyItself();
    }
    if (callback) {
      callback();
    }
    this.eventHandler.dispatchBatchEvent(EventNameEnum.coordinateChange);
  }
  public drawMarkPoints(ctx, x, y, data, circleRadius = 4) {
    if (!this.interaction) {
      this.interaction = new Interaction(this.optionManager, this.dataContainer, this.coordinate);
    } else {
      this.interaction.setOptionManager(this.optionManager);
      this.interaction.setDataContainer(this.dataContainer);
      this.interaction.setCoordinate(this.coordinate);
    }
    this.interaction.drawMarkPoints(ctx, x, y, data, circleRadius);
  }

  public buildCoordinate() {
    let xAxises = this.optionManager.getFromOption('xAxis');
    let yAxises = this.optionManager.getFromOption('yAxis');
    const newVerticalAxis: Array<AbstractAxis> = [];
    const newHorizontalAxis: Array<AbstractAxis> = [];
    if (!(xAxises instanceof Array)) {
      xAxises = [xAxises];
    }
    if (!(yAxises instanceof Array)) {
      yAxises = [yAxises];
    }

    xAxises.forEach((xAxis) => {
      if (xAxis) {
        let temp;
        if (!Coordinate.isCategoryAxis(xAxis)) {
          temp = new HorizontalValueAxis();
        } else {
          temp = new HorizontalCategoryAxis();
        }

        temp.setAxisParam(clone(xAxis, false));
        temp.initTitleRender();
        newHorizontalAxis.push(temp);
      }
    });
    yAxises.forEach((yAxis) => {
      if (yAxis) {
        let temp;
        if (Coordinate.isCategoryAxis(yAxis)) {
          temp = new VerticalCategoryAxis();
        } else {
          temp = new VerticalValueAxis();
        }
        temp.setAxisParam(clone(yAxis, false));
        temp.initTitleRender();
        newVerticalAxis.push(temp);
      }
    });
    const coordinate = new Coordinate();
    coordinate.setClassify(this.optionManager.axisClassify());
    coordinate.verticalAxisArray = newVerticalAxis;
    coordinate.horizontalAxisArray = newHorizontalAxis;
    const seriesMap = this.optionManager.getTwoSeriesMap();
    coordinate.setSeriesMap(seriesMap);
    return coordinate;
  }

  public isInCoordinateRect(x, y) {
    const rect = this.coordinate.getCoordinateRect();
    return isInRect(rect, x, y);
  }

  public getRect() {
    return mergeRect(this.coordinate.getViewRect(), this.getCoordinateRegion());
  }
  public getHorizontalAxisArray() {
    return this.coordinate.getHorizontalAxisArray();
  }
  public getVerticalAxisArray() {
    return this.coordinate.getVerticalAxisArray();
  }
  // 拖拽的的开始坐标
  public handleMouseMoveForDrag(event) {
    const dataZoom = this.optionManager.getFromOption('dataZoom');
    if (dataZoom?.[1]?.enable === false && !this.toolbox?.isEnableZoom?.()) {
      return;
    }
    const pos = getEventPosition(event);
    if (this.dragActionHandler) {
      const rect = this.coordinate.getCoordinateRect();
      this.dragActionHandler.handleMouseMove(pos.x, rect.y || 0);
      const start = this.dragActionHandler.getStart();
      const moveEnd = this.dragActionHandler.getMoveEnd();
      this.zoomRect.setStart(start);
      this.zoomRect.setEnd(moveEnd);
      // dataZoom brushLabel：同步起止 x 轴标签文本与配置到 zoomRect
      this.syncBrushLabels(start, moveEnd);
      this.zoomRect.setVisible(true);
      this.zoomRect.dirtyItself();
    }
  }

  // 拖拽的开始
  public handleMouseDownForDrag(event) {
    const dataZoom = this.optionManager.getFromOption('dataZoom');
    if ((dataZoom?.[1]?.enable === false) && !this.toolbox?.isEnableZoom?.()) {
      return;
    }
    const pos = getEventPosition(event);
    const rect = this.getCoordinateRegion();
    if (!validateRect(rect) || !checkPoint(pos) || !isInRect(rect, pos.x, pos.y)) {
      // 只有在坐标轴区域内才允许开始拖动
      return;
    }
    if (this.dragActionHandler) {
      const rect = this.coordinate.getCoordinateRect();
      // const grid = this.optionManager.getGrid()
      this.dragActionHandler.handleMouseDown(pos.x, rect.y + rect.height, () => {});
      // dataZoom brushLabel：长按态起止同一位置，只显示一个标签
      const start = this.dragActionHandler.getStart();
      this.syncBrushLabels(start, start);
    }
    this.zoomRect.setVisible(false);
    this.zoomRect.dirtyItself();
  }

  public handleMouseUpForDrag(event) {
    const dataZoom = this.optionManager.getFromOption('dataZoom');
    if (dataZoom?.[1]?.enable === false && !this.toolbox?.isEnableZoom?.()) {
      return;
    }
    const pos = getEventPosition(event);
    if (this.dragActionHandler) {
      this.dragActionHandler.handleMouseUp(pos.x, pos.y, (start, end) => {
        const rect: any = calculateRect([start, end]);
        // 拖拽大于20像素才生效，防止误触
        if (!rect || rect.width < 20) {
          return;
        }
        const coordinateRect = this.coordinate.getCoordinateRect();
        const result: any = getSectionIntersect(rect, coordinateRect);
        if (result && validateRect(result)) {
          const paddings = rectMinusRect(result, coordinateRect);
          const lPercent = paddings.paddingLeft / coordinateRect.width;
          const rPercent = paddings.paddingRight / coordinateRect.width;
          // const tPercent = paddings.paddingTop / coordinateRect.height;
          // const bPercent = paddings.paddingBottom / coordinateRect.height;
          const rightBtnValue = this.progressBar.getRightBtnValue();
          const leftBtnValue = this.progressBar.getLeftBtnValue();
          let topPercent = this.coordinate.getTopPercent();
          let bottomPercent = this.coordinate.getBottomPercent();
          let newRightBtnValue = rightBtnValue;
          let newLeftBtnValue = leftBtnValue;

          // fix me， zoom的处理需要优化
          const offset = rightBtnValue - leftBtnValue;
          newLeftBtnValue = leftBtnValue + offset * lPercent;
          newRightBtnValue = rightBtnValue - offset * rPercent;

          if (isNum(topPercent) && isNum(bottomPercent)) {
            const tbOffset = topPercent - bottomPercent;
            topPercent = topPercent - tbOffset * rPercent;
            bottomPercent = bottomPercent + tbOffset * lPercent;
          }

          const horizontalAxis = this.coordinate.getHorizontalAxisByIndex(0);
          let newStartIndex;
          let newEndIndex;
          if (!horizontalAxis.isValueAxis()) {
            const axisData = getByPath(horizontalAxis.getAxisParam(), ['data']);
            const { startIndex } = getIndexRangeFromPercent(axisData.length, leftBtnValue, rightBtnValue);
            const matrix = this.coordinate.createTransformMatrix(0, 0);
            const inverseMatrix = getInverseMatrix(matrix);
            const startIndexPoint = pointMultiplyMatrix(start, inverseMatrix);
            const endIndexPoint = pointMultiplyMatrix(end, inverseMatrix);
            const sIndex = Math.round(convertToNum(startIndexPoint.x, -1));
            const eIndex = Math.round(convertToNum(endIndexPoint.x, -1));
            if (sIndex >= 0 && eIndex >= sIndex) {
              newStartIndex = sIndex + startIndex;
              newEndIndex = eIndex + startIndex;
              const maxSize = axisData.length > 1 ? axisData.length - 1 : axisData.length;
              newLeftBtnValue = newStartIndex / maxSize;
              newRightBtnValue = newEndIndex / maxSize;
            }
          }

          if (this.toolbox) {
            this.toolbox.addZoomRecord({ start: newLeftBtnValue, end: newRightBtnValue });
            this.toolbox.refresh();
          }

          if (this.progressChange) {
            this.progressChange(
              newLeftBtnValue,
              newRightBtnValue,
              bottomPercent,
              topPercent,
              newStartIndex,
              newEndIndex,
            );
            if (this.groupId) {
              Event.trigger(
                EVENT_IDS.dataZoom,
                { left: newLeftBtnValue, right: newRightBtnValue, coordinateControl: this },
              );
            }
          }
        }
        this.zoomRect.setVisible(false);
        this.zoomRect.dirtyItself();
      });
    }
  }

  public handleMouseLeaveForDrag() {
    if (this.dragActionHandler) {
      this.dragActionHandler.handleMouseLeave();
      this.zoomRect.setVisible(false);
      this.zoomRect.dirtyItself();
    }
  }
  public draw(ctx) {
    this.drawCoordinate(ctx);
  }

  /**
   * dataZoom brushLabel：同步拖拽框选起止 x 轴标签文本与配置到 zoomRect
   */
  private syncBrushLabels(start: PrimitivePoint, end: PrimitivePoint) {
    const cfg = this.optionManager?.getBrushLabelConfig?.();
    if (!cfg || !cfg.show) {
      this.zoomRect.setLabelConfig(cfg || null);
      return;
    }
    this.zoomRect.setLabelConfig(cfg);
    this.zoomRect.setCoordinateRect(this.coordinate.getCoordinateRect());
    if (checkPoint(start)) {
      this.zoomRect.setStartLabel(this.formatXValueByPixel(start.x, cfg.formatter));
    }
    if (checkPoint(end)) {
      this.zoomRect.setEndLabel(this.formatXValueByPixel(end.x, cfg.formatter));
    }
  }

  /**
   * 由像素 x 反算轴上的数据值（value 轴）或索引对应的类目文本（category 轴），
   * 并走用户 formatter（或轴 axisLabel.formatter）得到显示文本
   */
  private formatXValueByPixel(pixelX: number, userFormatter?: (v: any, i?: number) => string): string {
    try {
      const horizontalAxis = this.coordinate?.getHorizontalAxisByIndex?.(0);
      if (!horizontalAxis) {
        return '';
      }
      const matrix = this.coordinate.createTransformMatrix(0, 0);
      if (!matrix) {
        return '';
      }
      const inverseMatrix = getInverseMatrix(matrix);
      // 反算轴上位置。y 值随便传（因为水平轴只关心 x），复用当前绘图区上边缘
      const cRect = this.coordinate.getCoordinateRect();
      const axisPoint = pointMultiplyMatrix({ x: pixelX, y: cRect.y }, inverseMatrix);

      // 用户 formatter 优先级最高
      if (typeof userFormatter === 'function') {
        return String(userFormatter(axisPoint.x));
      }
      const axisParam = horizontalAxis.getAxisParam?.() || {};
      const axisFormatter = getByPath(axisParam, ['axisLabel', 'formatter']);

      if (!horizontalAxis.isValueAxis?.()) {
        // 类目轴：把反算得到的 x（相对索引）+ 当前起始索引 换算成真实索引
        const axisData: any[] = getByPath(axisParam, ['data'], []) || [];
        if (axisData.length === 0) {
          return '';
        }
        const rightBtnValue = this.progressBar.getRightBtnValue();
        const leftBtnValue = this.progressBar.getLeftBtnValue();
        const { startIndex } = getIndexRangeFromPercent(axisData.length, leftBtnValue, rightBtnValue);
        let idx = Math.round(convertToNum(axisPoint.x, 0)) + startIndex;
        idx = Math.max(0, Math.min(axisData.length - 1, idx));
        const raw = axisData[idx];
        const text = typeof axisFormatter === 'function' ? axisFormatter(raw, idx) : raw;
        return text == null ? '' : String(text);
      }
      // 数值轴（含时间轴）：反算得到的就是数据值
      const value = axisPoint.x;
      const text = typeof axisFormatter === 'function' ? axisFormatter(value) : value;
      return text == null ? '' : String(text);
    } catch (e) {
      return '';
    }
  }
}

export class CoordinateCtrlLocalElement extends BasicRenderItem {
  public coordinateCtrl: CoordinateControl;
  public setCoordinateController(ctrl: CoordinateControl) {
    this.coordinateCtrl = ctrl;
    if (this.coordinateCtrl) {
      this.coordinateCtrl.setLocalElement(this);
    }
  }
  public getRect() {
    if (this.coordinateCtrl) {
      return this.coordinateCtrl.getCoordinateRegion();
    }
  }
  public draw(ctx) {
    if (this.coordinateCtrl) {
      this.coordinateCtrl.drawCoordinate(ctx);
    }
  }
}

class CoordinateControlDragRect extends BasicRenderItem {
  start: PrimitivePoint;
  end: PrimitivePoint;
  /** 绘图区矩形，用于标签边界钳制 */
  private coordinateRect: { x: number; y: number; width: number; height: number };
  /** 起止标签配置（来自 optionManager.getBrushLabelConfig） */
  private labelConfig: any = null;
  private startLabelText = '';
  private endLabelText = '';
  private startLabelRender: RotateTextRender = new RotateTextRender();
  private endLabelRender: RotateTextRender = new RotateTextRender();

  getRect() {
    const rect = calculateRect([this.start, this.end]);
    if (!rect || !this.labelConfig?.show || !this.coordinateRect) {
      return rect;
    }
    // P1-6：把两个标签的真实包围盒并入脏矩形，避免窄框选 + 长文本时标签超出框选 x 两侧被裁切 / 残影
    const bounds: Array<{ x: number; y: number; width: number; height: number }> = [];
    const startBounds = this.computeLabelBounds(this.startLabelRender, this.startLabelText, this.start?.x);
    if (startBounds) bounds.push(startBounds);
    // 与 drawBrushLabels 对齐：|end.x - start.x| >= 4 才会绘制 endLabel
    if (this.start && this.end && Math.abs(this.end.x - this.start.x) >= 4) {
      const endBounds = this.computeLabelBounds(this.endLabelRender, this.endLabelText, this.end?.x);
      if (endBounds) bounds.push(endBounds);
    }
    if (!bounds.length) return rect;
    let minX = rect.x;
    let minY = rect.y;
    let maxX = rect.x + rect.width;
    let maxY = rect.y + rect.height;
    bounds.forEach((b) => {
      if (b.x < minX) minX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.x + b.width > maxX) maxX = b.x + b.width;
      if (b.y + b.height > maxY) maxY = b.y + b.height;
    });
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  }
  setStart(point: PrimitivePoint) {
    this.start = point;
  }
  setEnd(point: PrimitivePoint) {
    this.end = point;
  }
  setCoordinateRect(rect: { x: number; y: number; width: number; height: number }) {
    this.coordinateRect = rect;
  }
  setLabelConfig(cfg: any) {
    this.labelConfig = cfg;
  }
  setStartLabel(text: string) {
    this.startLabelText = text == null ? '' : String(text);
  }
  setEndLabel(text: string) {
    this.endLabelText = text == null ? '' : String(text);
  }
  draw(ctx) {
    const rect = this.getRect();
    if (validateRect(rect) && this.isVisible()) {
      // 只绘制框选区域本身（用 start/end 计算的原始矩形）
      const bodyRect = calculateRect([this.start, this.end]);
      if (validateRect(bodyRect)) {
        drawRect(ctx, bodyRect.x, bodyRect.y, bodyRect.width, bodyRect.height, null, '#006eff', 0.1);
      }
      this.drawBrushLabels(ctx);
    }
  }

  private drawBrushLabels(ctx) {
    if (!this.labelConfig?.show || !this.coordinateRect) {
      return;
    }
    const { start, end } = this;
    if (!checkPoint(start) || !checkPoint(end)) {
      return;
    }
    // 起止标签
    this.drawSingleLabel(ctx, this.startLabelRender, start.x, this.startLabelText);
    // 距离过近或起止重合时，避免重叠。距离 < 4px 只画起始一个
    if (Math.abs(end.x - start.x) >= 4) {
      this.drawSingleLabel(ctx, this.endLabelRender, end.x, this.endLabelText);
    }
  }

  private drawSingleLabel(ctx, render: RotateTextRender, anchorX: number, text: string) {
    const b = this.computeLabelBounds(render, text, anchorX);
    if (!b) return;
    render.setPosition(b.drawX, b.drawY, 'middle', b.vAlign);
    render.draw(ctx);
  }

  /**
   * 测量 brushLabel 的真实包围盒（含左右边界钳制、垂直位置），供绘制与脏矩形共用。
   *
   * 返回 null 表示该 label 不参与绘制 / 脏矩形合并（空文本或缺少 labelConfig / coordinateRect / anchorX）。
   */
  private computeLabelBounds(
    render: RotateTextRender,
    text: string,
    anchorX: number | undefined,
  ): { x: number; y: number; width: number; height: number;
       drawX: number; drawY: number; vAlign: 'top' | 'bottom' } | null {
    if (!text || !this.labelConfig || !this.coordinateRect || !isNum(anchorX)) return null;
    const s = this.labelConfig.style;
    const padding = Array.isArray(s.padding) ? s.padding : [4, 8];
    const fontWeight = s.fontWeight || 'normal';
    render.setText(text);
    render.setColor(s.color);
    render.setFont(`${fontWeight} ${s.fontSize}px ${DEFAULT_FONT_FAMILY}`);
    render.setBackgroundColor(s.backgroundColor);
    render.setBorderRadius(s.borderRadius);
    render.setPaddingByMap({
      paddingTop: padding[0],
      paddingBottom: padding[0],
      paddingLeft: padding[1],
      paddingRight: padding[1],
    });
    render.calculateSize();
    const size = render.getSize();

    const cRect = this.coordinateRect;
    const isTop = this.labelConfig.position === 'top';
    const offset = this.labelConfig.offset;
    const vAlign: 'top' | 'bottom' = isTop ? 'bottom' : 'top';
    // 垂直位置：顶部底边贴 cRect.y 上方；底部顶边贴 cRect.y + cRect.height 下方
    const drawY = isTop ? cRect.y - offset : cRect.y + cRect.height + offset;
    // 水平位置：anchor 居中 + 左右边界钳制
    const halfW = size.width / 2;
    let drawX = anchorX;
    if (drawX - halfW < cRect.x) drawX = cRect.x + halfW;
    if (drawX + halfW > cRect.x + cRect.width) drawX = cRect.x + cRect.width - halfW;

    // 以 drawX / drawY 为锚（vAlign/hAlign=middle/vAlign）反推真实左上角，供脏矩形合并
    const boxX = drawX - halfW;
    const boxY = isTop ? drawY - size.height : drawY;
    return { x: boxX, y: boxY, width: size.width, height: size.height, drawX, drawY, vAlign };
  }
}
