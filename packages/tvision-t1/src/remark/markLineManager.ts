import { mergeRect } from '../utils/drawUtil';
import CoordinateControl from '../coordinate/coordinateControl';
import HorizontalCategoryAxis from '../coordinate/horizontalCategoryAxis';
import VerticalCategoryAxis from '../coordinate/verticalCategoryAxis';
import { OptionManager } from '../option/optionManager';
import BasicRenderItem from '../render/BasicRenderItem';
import {
  checkPoint,
  convertToNum,
  getByPath,
  getIndexRangeFromPercent,
  getXYFromMouseEvent,
  isNum,
  quicklyForEach,
  getPointProjectFromRect,
} from '../utils/commonUtil';
import { pointMultiplyMatrix } from '../utils/matrixUtil';
import AnnotationMarkLine from './AnnotationMarkLine';

const DEFAULT_TRIANGLE_FILL_COLOR = '#ff584c';
const DEFAULT_LINE_WIDTH = 1;
const DEFAULT_TRIANGLE_SIZE = 8;

/**
 * marline管理类
 */
export default class MarkLineManager extends BasicRenderItem {
  public annotationMarkLines: Array<AnnotationMarkLine> = [];
  public containerRenderItem: BasicRenderItem = new BasicRenderItem();
  public constructor() {
    super();
    this.handleMouseUp = this.handleMouseUp.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseEnter = this.handleMouseEnter.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
  }
  /**
   * 响应mouseup事件
   * @param event
   */
  public handleMouseUp(event) {
    const { x, y } = getXYFromMouseEvent(event);
    this.containerRenderItem.onMouseUp(x, y, null, event);
  }
  /**
 * 响应mousedown事件
 * @param event
 */
  public handleMouseDown(event) {
    const { x, y } = getXYFromMouseEvent(event);
    this.containerRenderItem.onMouseDown(x, y, null, event);
  }
  /**
   * 响应mouseenter事件
   * @param event
   */
  public handleMouseEnter(event) {
    const { x, y } = getXYFromMouseEvent(event);
    this.containerRenderItem.onMouseEnter(x, y, null, event);
  }
  /**
   * 响应mouseleave事件
   * @param event
   */
  public handleMouseLeave(event) {
    const { x, y } = getXYFromMouseEvent(event);
    this.containerRenderItem.onMouseLeave(x, y, null, event);
  }
  /**
 * 响应mousemove事件
 * @param event
 */
  public handleMouseMove(event) {
    const { x, y } = getXYFromMouseEvent(event);
    this.containerRenderItem.onMouseMove(x, y, null, event);
  }
  /**
   * 绘制marklin
   * @param ctx CanvasRenderingContext2D
   */
  public drawMarkLine(ctx: CanvasRenderingContext2D) {
    quicklyForEach(this.annotationMarkLines, (markLine: AnnotationMarkLine) => {
      if (markLine instanceof AnnotationMarkLine) {
        markLine.draw(ctx);
      }
    });
  }

  getRect() {
    let rect;
    this.annotationMarkLines.forEach((item) => {
      rect = mergeRect(item.getRect(), rect);
    });
    return rect;
  }

  public draw(ctx: CanvasRenderingContext2D) {
    this.drawMarkLine(ctx);
  }

  public handleData(optionManager: OptionManager, coordinateControl: CoordinateControl) {
    const markLine = optionManager.getFromOption('markLine');
    if (!markLine?.data || !markLine.lineStyle) {
      return;
    }

    this.annotationMarkLines = [];
    this.containerRenderItem.removes(this.containerRenderItem.getChildren());

    quicklyForEach(markLine.data, (item) => {
      if (item && item.relativeAxis instanceof Array) {
        const horizontalArray = coordinateControl.getHorizontalAxisArray();
        const verticalArray = coordinateControl.getVerticalAxisArray();
        let axis: HorizontalCategoryAxis | VerticalCategoryAxis = null as any;
        if (item.xAxisIndex >= 0) {
          axis = getByPath(horizontalArray, [item.xAxisIndex]);
        } else if (item.yAxisIndex >= 0) {
          axis = getByPath(verticalArray, [item.yAxisIndex]);
        }
        if (!axis || axis.isValueAxis()) {
          return;
        }
        const length = axis.getFromAxisParam('data.length');
        const { startPercent } = axis;
        const { endPercent } = axis;
        const info = coordinateControl.getCoordinateInfo();
        const indexResult = getIndexRangeFromPercent(length, startPercent, endPercent);
        if (indexResult.startIndex >= 0 && indexResult.endIndex >= 0) {
          quicklyForEach(item.relativeAxis, (obj) => {
            if (isNum(obj.percent)) {
              let floatIndex;
              if (length === 1) {
                floatIndex = 0;
              } else {
                floatIndex = (length - 1) * convertToNum(obj.percent);
              }

              if (floatIndex >= indexResult.startIndex && floatIndex <= indexResult.endIndex) {
                // floatIndex处于startIndex和endIndex之间
                // 获取在floatIndex在x轴上的点
                const startPoint = pointMultiplyMatrix({ x: floatIndex - indexResult.startIndex, y: 0 }, axis?.matrix);
                if (checkPoint(startPoint)) {
                  const annotationLine = new AnnotationMarkLine();
                  // 获取点在rect四条边的投影
                  const pointMap = getPointProjectFromRect(startPoint, info?.rect);
                  let end;
                  if (axis.isVerticalAxis()) {
                    if (checkPoint(pointMap?.right)) {
                      // 点在矩形右侧边上的点
                      end = pointMap?.right;
                    } else {
                      end = { x: startPoint.x + 0.01, y: startPoint.y };
                    }
                  } else {
                    if (checkPoint(pointMap?.top)) {
                      // 点在矩形上方边上的点
                      end = pointMap?.top;
                    } else {
                      end = { x: startPoint.x, y: startPoint.y - 0.01 };
                    }
                  }

                  annotationLine.setStart(startPoint);
                  annotationLine.setEnd(end);
                  const triangleStyle = getByPath(obj, ['triangleStyle']);
                  // 三角形填充色
                  const fillColor = getByPath(triangleStyle, ['fillColor'], DEFAULT_TRIANGLE_FILL_COLOR);
                  // 三角形边框色
                  const strokeColor = getByPath(triangleStyle, ['strokeColor'], DEFAULT_TRIANGLE_FILL_COLOR);
                  // 三角形大小
                  const triangleSize = getByPath(obj, ['size'], DEFAULT_TRIANGLE_SIZE);
                  annotationLine.setTriangleSize(triangleSize);
                  annotationLine.setTriangleFillColor(fillColor);
                  annotationLine.setTriangleStrokeColor(strokeColor);
                  const lineStyle = getByPath(obj, ['lineStyle']);
                  // markline线宽
                  const lineWidth = getByPath(lineStyle, ['width'], DEFAULT_LINE_WIDTH);
                  annotationLine.setLineWidth(lineWidth);
                  // markline颜色
                  const lineColor = getByPath(lineStyle, ['color'], DEFAULT_TRIANGLE_FILL_COLOR);
                  annotationLine.setLineColor(lineColor);

                  annotationLine.calculateLayout();
                  // 鼠标放到markline 三角形的回调
                  annotationLine.setTriangleOnEnterCallback(item.onEnter, { ...obj });
                  // 鼠标离开markline 三角形的回调
                  annotationLine.setTriangleOnLeaveCallback(item.onLeave, { ...obj });
                  this.annotationMarkLines.push(annotationLine);
                  this.containerRenderItem.add(annotationLine);
                }
              }
            }
          });
        }
      }
    });
  }
  public destroy(): void {
    this.annotationMarkLines = [];
    this.containerRenderItem.removes(this.containerRenderItem.getChildren());
  }
}
