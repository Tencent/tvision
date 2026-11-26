import { calculateRect, drawRect, mergeRect, validateRect } from '../utils/drawUtil';
import { checkPoint, convertToNum, getByPath, getCommonRect, isNum, quicklyFindInArray, quicklyForEach, simpleFilter } from '../utils/commonUtil';
import CoordinateControl from '../coordinate/coordinateControl';
import { OptionManager } from '../option/optionManager';
import { pointMultiplyMatrix } from '../utils/matrixUtil';
import Point from '../interface/point';
import BasicRenderItem from '../render/BasicRenderItem';
import PrimitivePoint from '../interface/PrimitivePoint';
import Rect from '../interface/Rect';

interface InnerItem {
  x?: number;
  y?: number;
  yAxis?: string | number;
  xAxis?: string | number;
  itemStyle: any;
}

interface AreaInnerItem {
  data?: InnerItem;
  yAxisIndex?: number;
  xAxisIndex?: number;
}

// 默认颜色
const defaultColor = ['#FCC4C4', '#FFBFA3', '#BCDEB6'];


export class GlobalMarkArea extends BasicRenderItem {
  optionManager: OptionManager;
  coordinateControll: CoordinateControl;
  rect: Rect;
  configs: Array<{
    rect: Rect;
    itemStyle: any;
  }> = [];
  constructor(optionManager: OptionManager, coordinateControl: CoordinateControl) {
    super();
    this.optionManager = optionManager;
    this.coordinateControll = coordinateControl;
  }

  public getRect() {
    if (!this.rect) {
      this.calculateArea();
    }
    return this.rect;
  }

  public calculateArea() {
    const markArea = this.optionManager.getFromOption('markArea');
    if (!(markArea?.data)) {
      return;
    }
    let resultRect = null;
    const coordinate = this.coordinateControll.getCoordinate();
    const rect = coordinate?.getCoordinateRect?.();
    markArea.data.forEach((item: AreaInnerItem) => {
      if (!coordinate) {
        return;
      }
      const yAxisIndex = item?.yAxisIndex || 0;
      const xAxisIndex = item?.xAxisIndex || 0;

      // x轴
      const xAxisVertex = coordinate.getHorizontalAxisByIndex(xAxisIndex);
      // y轴
      const yAxisVertex = coordinate.getVerticalAxisByIndex(yAxisIndex);
      // x是否是value轴
      const xAxisIsValue = xAxisVertex?.isValueAxis?.();
      // y是否是value轴
      const yAxisIsValue = yAxisVertex?.isValueAxis?.();
      // x轴data
      const xAxisData = getByPath(xAxisVertex?.getAxisParam?.(), ['data']);
      // y轴data
      const yAxisData = getByPath(yAxisVertex?.getAxisParam?.(), ['data']);

      const coordinateInfo = this.coordinateControll.getCoordinateInfo(xAxisIndex, yAxisIndex);
      const pointArray: PrimitivePoint[] = [];
      let itemStyle = markArea.itemStyle || {};
      quicklyForEach(item?.data, (element: InnerItem) => {
        if (!element) {
          return;
        }
        if (element.itemStyle) {
          itemStyle = element.itemStyle;
        }

        const p1: any = {} as any;
        const p2: any = {} as any;
        if (isNum(element.x)) {
          const v = convertToNum(element.x);
          p1.x = v;
          p2.x = v;
        } else {
          if (!xAxisIsValue) {
          // x轴是类目轴，需要比较
            quicklyFindInArray(xAxisData, (val, index) => {
              if (val === element.xAxis) {
                const trueIndex = index - coordinateInfo.startIndex;
                if (trueIndex >= 0) {
                // // 垂直x轴的一条直线的x值
                // p1.x = pointMultiplyMatrix({ x: trueIndex - 0.5, y: 0 }, coordinateInfo.transformatrix)?.x;
                // // 垂直x轴的另一条直线的x值
                // p2.x = pointMultiplyMatrix({ x: trueIndex + 0.5, y: 0 }, coordinateInfo.transformatrix)?.x;
                  const v = pointMultiplyMatrix({ x: trueIndex, y: 0 }, coordinateInfo.transformMatrix)?.x;
                  p1.x = v;
                  p2.x = v;
                }
                return true;
              }
            });
          } else if (isNum(element.xAxis)) {
          // x轴是value轴
          // 垂直x轴的一条直线的x值
            const value = pointMultiplyMatrix({ x: 0, y: element.xAxis } as Point, coordinateInfo.transformMatrix).x;
            p1.x = value;
            p2.x = value;
          }
        }
        if (isNum(element.y)) {
          const v = convertToNum(element.y);
          p1.y = v;
          p2.y = v;
        } else {
          if (!yAxisIsValue) {
          // y轴是类目轴，需要比较
            quicklyFindInArray(yAxisData, (val, index) => {
              if (val === element.yAxis) {
                const trueIndex = index - coordinateInfo.startIndex;
                if (trueIndex >= 0) {
                // // 垂直y轴的一条直线的y值
                // p1.y = pointMultiplyMatrix({ x: trueIndex - 0.5, y: 0 }, coordinateInfo.transformatrix)?.y;
                // // 垂直y轴的一条直线的y值
                // p2.y = pointMultiplyMatrix({ x: trueIndex + 0.5, y: 0 }, coordinateInfo.transformatrix)?.y;
                  const v = pointMultiplyMatrix({ x: trueIndex, y: 0 }, coordinateInfo.transformMatrix)?.y;
                  p1.y = v;
                  p2.y = v;
                }
                return true;
              }
            });
          } else if (isNum(element.yAxis)) {
          // y轴是value轴
          // 垂直y轴的一条直线的x值
            const value = pointMultiplyMatrix({ x: 0, y: element.yAxis } as Point, coordinateInfo.transformMatrix).y;
            p1.y = value;
            p2.y = value;
          }
        }

        if (isNum(p1.x) && !isNum(p1.y)) {
          p1.y = rect?.y;
          p2.y = rect?.y + rect?.height;
        }
        if (!isNum(p1.x) && isNum(p1.y)) {
          p1.x = rect?.x;
          p2.x = rect?.x + rect.width;
        }
        pointArray.push(p1);
        pointArray.push(p2);
      });

      const newArray = simpleFilter(pointArray, (p: Point) => {
        if (checkPoint(p)) {
          return p;
        }
      });

      const tempRect = calculateRect(newArray);
      if (validateRect(tempRect)) {
        // 两个矩形共同的部分
        const cRect = getCommonRect(tempRect, rect);
        if (validateRect(cRect)) {
          resultRect = mergeRect(cRect, resultRect);
          this.configs.push({
            rect: cRect,
            itemStyle,
          });
        }
      }
    });
    this.rect = resultRect;
  }
  public draw(ctx) {
    const coordinateRect = this.coordinateControll.coordinate.getCoordinateRect();
    const drawAreaRectFun = (ctx, rect, itemStyle) => {
      // 根据点构造矩形
      if (validateRect(rect)) {
        // 两个矩形共同的部分
        const cRect = getCommonRect(rect, coordinateRect);
        if (validateRect(cRect)) {
          // 绘制矩形
          drawRect(
            ctx,
            cRect.x,
            cRect.y,
            cRect.width,
            cRect.height,
            null,
            itemStyle.color || defaultColor[0],
            itemStyle.opacity,
          );
        }
      }
    };

    this.configs.forEach((config) => {
      drawAreaRectFun(ctx, config.rect, config.itemStyle);
    });
  }
}
