/**
 * 顶层canvas的交互逻辑
 */
import { pointMultiplyMatrix, Matrix, matrixCompare, getInverseMatrix } from '../utils/matrixUtil';
import AbstractAxis from '../coordinate/AbstractAxis';
import HorizontalValueAxis from '../coordinate/horizontalValueAxis';
import VerticalCategoryAxis from '../coordinate/verticalCategoryAxis';
import HorizontalCategoryAxis from '../coordinate/horizontalCategoryAxis';
import VerticalValueAxis from '../coordinate/verticalValueAxis';
import { get, quicklyForEach, getByPath, quicklyFindInArray, isNum, equal } from '../utils/commonUtil';
import { drawLine, drawArc, drawLines, getPolygonPath, validateRect, drawRect, isInRect } from '../utils/drawUtil';
import Rect from '../interface/Rect';
import { Coordinate } from '../coordinate/coordinate';
import { OptionManager } from '../option/optionManager';
import DataContainer from '../dataContainer';
import { ValueRange } from '../interface/ValueRange';
import { ChartTypeEnum } from '../utils/constant';
const AXIS_POINT_TYPE = {
  LINE: 'line',
  CROSS: 'cross',
  SHADOW: 'shadow',
  NONE: 'none',
};
const LINE_TYPE = {
  SOLID: 'solid',
  DASHED: 'dashed',
  DOTTED: 'dotted',
};
export default class Interaction {
  public coordinate: Coordinate;
  public optionManager: OptionManager;
  public dataContainer: DataContainer;
  public matrixCache: Array<{ matrix: Matrix; inverseMatrix: Matrix }> = [];

  public constructor(optionManager, dataContainer, coordinate) {
    this.setOptionManager(optionManager);
    this.setDataContainer(dataContainer);
    this.setCoordinate(coordinate);
  }
  public setCoordinate(coordinate) {
    this.coordinate = coordinate;
  }
  public setOptionManager(optionManager) {
    this.optionManager = optionManager;
  }
  public setDataContainer(dataContainer) {
    this.dataContainer = dataContainer;
  }
  public drawHoverBar(ctx, data) {
    // 绘制鼠标hover状态的矩形
    const items = data?.items || [];
    const MIN_HEIGHT = 10;
    items.forEach((item) => {
      if (item.rectInfo?.height < MIN_HEIGHT) {
        drawRect(ctx, item.rectInfo.x, item.rectInfo.y, item.rectInfo.width, MIN_HEIGHT, item.color, item.color);
      }
    });
  }

  public drawMarkPoints(ctx, x, y, data, circleRadius = 4) {
    const handle = (xAxisIndex, yAxisIndex, categoryAxis: AbstractAxis, valueAxis: AbstractAxis) => {
      const axisData = categoryAxis.getFromAxisParam('data', []);
      const maxIndex = get(axisData, 'length');
      const matrix: any = this.coordinate.createTransformMatrix(xAxisIndex, yAxisIndex);
      // 从缓存中获取逆矩阵
      const inverseTranMatrix = this.getInverseMatrixFromCache(matrix);
      if (!inverseTranMatrix) {
        return;
      }
      // 从画布的坐标计算出索引点
      const p = pointMultiplyMatrix({ x, y }, inverseTranMatrix);
      let index = Math.round(p.x) || 0;
      index = index < 0 ? 0 : index;
      if (index >= maxIndex) {
        return;
      }

      if (!valueAxis) {
        return;
      }
      const valueAxisStartPoint = valueAxis.getStart();
      const valueAxisEndPoint = valueAxis.getEnd();
      const pos = pointMultiplyMatrix({ x: index, y: 0 }, matrix);
      // markLine, 平行于数值轴
      // 默认数值轴是y轴
      let markLineStart = { x: pos.x, y: valueAxisStartPoint.y };
      let markLineEnd = { x: pos.x, y: valueAxisEndPoint.y };
      if (valueAxis instanceof HorizontalValueAxis) {
        // x轴是数值轴
        markLineStart = { x: valueAxisStartPoint.x, y: pos.y };
        markLineEnd = { x: valueAxisEndPoint.x, y: pos.y };
      }
      const axisPointer = this.optionManager.getFromOption('tooltip.axisPointer');
      const lineWidth = get(axisPointer, 'lineStyle.width', 1);
      const lineColor = get(axisPointer, 'lineStyle.color', '#c0c0c0');
      const lineType = get(axisPointer, 'lineStyle.type');
      const axisPointType = get(axisPointer, 'type');
      ctx.save();
      if (get(axisPointer, 'show') !== false) {
        if (axisPointType === AXIS_POINT_TYPE.LINE || axisPointType === AXIS_POINT_TYPE.CROSS) {
          let lineDash: number[];
          if (lineType === LINE_TYPE.DASHED) {
            lineDash = [4, 2];
          } else if (lineType === LINE_TYPE.DOTTED) {
            lineDash = [2, 2];
          }
          // 画竖直的标识线
          drawLine(
            ctx,
            markLineStart,
            markLineEnd,
            lineColor,
            lineWidth,
            lineDash,
          );
        } else if (axisPointType === AXIS_POINT_TYPE.SHADOW) {
          const scaleInfo = valueAxis.getScaleInfo() || ({} as any);
          const valueRange = { min: scaleInfo.minSupport, max: scaleInfo.maxSupport };
          this.drawAxisPointerShadow(ctx, index, valueRange, matrix, this.coordinate.getCoordinateRect());
          const showHoverBar = this.optionManager.getFromOption('tooltip.showHoverBar');
          showHoverBar && this.drawHoverBar(ctx, data);
        }
      }
      // 画出与折线相交的点
      const { selectedPoints } = data;
      const coordinateRect = this.coordinate.getCoordinateRect();
      quicklyForEach(selectedPoints, (selectedPoint) => {
        if (selectedPoint?.point) {
          const id = selectedPoint.chartLineId;
          const chartLine = this.dataContainer.getPipelineById(id);
          if (!chartLine) {
            return;
          }
          if (!(chartLine.getSeriesType() === ChartTypeEnum.line.valueOf()) || !chartLine.isVisible()
            || !isInRect(coordinateRect, selectedPoint.point.x, selectedPoint.point.y)) {
            // 不绘制锚点:
            // 1、隐藏的折线
            // 2、交点不在坐标系内
            return;
          }
          drawArc(ctx, selectedPoint.point.x, selectedPoint.point.y, circleRadius, selectedPoint.color, '#FFF', selectedPoint.opacity);
        }
      });
      ctx.restore();
      // markLine对垂直线，平行于类目轴
      // 默认类目轴是x轴
      let markLineVerticalStart = { x: categoryAxis.getStart().x, y };
      let markLineVerticalEnd = { x: categoryAxis.getEnd().x, y };
      if (categoryAxis instanceof VerticalCategoryAxis) {
        // y轴是类目轴
        markLineVerticalStart = { x, y: categoryAxis.getStart().y };
        markLineVerticalEnd = { x, y: categoryAxis.getEnd().y };
      }
      if (axisPointType === AXIS_POINT_TYPE.CROSS) {
        drawLines(ctx, [markLineVerticalStart, markLineVerticalEnd], '#c0c0c0', 1, [2, 1]);
      }
      ctx.restore();
    };

    if (ctx) {
      const classify = this.coordinate.getClassify();
      const xFirstMap = getByPath(this.coordinate.getSeriesMap(), ['xFirstMap']);
      quicklyForEach(classify.category.horizontal, (xAxisIndex) => {
        // 处理x轴是类目轴的情况
        const horizontalCategoryAxis: HorizontalCategoryAxis = this.coordinate
          .getHorizontalAxisByIndex(xAxisIndex) as HorizontalCategoryAxis;
        const map = getByPath(xFirstMap, [xAxisIndex], {});
        const keys = Object.keys(map);
        const verticalIndex = quicklyFindInArray(keys, (key) => {
          const verticalAxis = this.coordinate.verticalAxisArray[key];
          if (verticalAxis instanceof VerticalValueAxis) {
            const valueRange = verticalAxis.getValueRange();
            if (valueRange?.max - valueRange?.min >= 0) {
              return key;
            }
          }
        });
        if (verticalIndex >= 0) {
          handle(
            xAxisIndex,
            verticalIndex,
            horizontalCategoryAxis,
            this.coordinate.getVerticalAxisByIndex(verticalIndex) as VerticalValueAxis,
          );
        }
      });

      const yFirstMap = getByPath(this.coordinate.getSeriesMap(), 'yFirstMap');
      quicklyForEach(classify.category.vertical, (yAxisIndex) => {
        // 处理y轴是类目轴的情况
        const verticalCategoryAxis: VerticalCategoryAxis = this.coordinate
          .getVerticalAxisByIndex(yAxisIndex) as VerticalCategoryAxis;
        const map = getByPath(yFirstMap, [yAxisIndex], {});
        const keys = Object.keys(map);
        const horizontalIndex = quicklyFindInArray(keys, (key) => {
          const verticalAxis = this.coordinate.horizontalAxisArray[key];
          if (verticalAxis instanceof HorizontalValueAxis) {
            const valueRange = verticalAxis.getValueRange();
            if (valueRange?.max - valueRange?.min >= 0) {
              return key;
            }
          }
        });
        handle(
          horizontalIndex,
          yAxisIndex,
          verticalCategoryAxis,
          this.coordinate.getHorizontalAxisByIndex(horizontalIndex) as HorizontalValueAxis,
        );
      });
    }
  }

  public drawAxisPointerShadow(ctx, index: number, valueRange: ValueRange, matrix: Matrix, clipRect: Rect) {
    if (!valueRange || !isNum(valueRange.min) || !isNum(valueRange.max)) {
      return;
    }
    if (!(matrix instanceof Matrix)) {
      return;
    }
    // 向左移动半个刻度
    const xStart = index - 0.5;
    // 向右移动半个刻度
    const xEnd = index + 0.5;
    // 获取填充矩形的四个角
    const points = [
      pointMultiplyMatrix({ x: xStart, y: valueRange.min }, matrix),
      pointMultiplyMatrix({ x: xEnd, y: valueRange.min }, matrix),
      pointMultiplyMatrix({ x: xEnd, y: valueRange.max }, matrix),
      pointMultiplyMatrix({ x: xStart, y: valueRange.max }, matrix),
    ];
    const shadowStyle = this.optionManager.getFromOption('tooltip.axisPointer.shadowStyle', {});
    const color = get(shadowStyle, 'color', '#E5E5E5');
    let opacity = get(shadowStyle, 'opacity');
    if (typeof opacity !== 'number') {
      opacity = 0.5;
    }
    ctx.save();
    if (validateRect(clipRect)) {
      ctx.beginPath();
      ctx.rect(clipRect.x, clipRect.y, clipRect.width, clipRect.height);
      ctx.clip();
    }
    // 填充区域的path
    getPolygonPath(ctx, points);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;

    if (!equal(shadowStyle.shadowColor, null)) {
      // 填充区域的阴影
      ctx.shadowColor = shadowStyle.shadowColor;
      if (!equal(shadowStyle.shadowBlur, null)) {
        ctx.shadowBlur = shadowStyle.shadowBlur;
      }
      if (!equal(shadowStyle.shadowOffsetX, null)) {
        ctx.shadowOffsetX = shadowStyle.shadowOffsetX;
      }
      if (!equal(shadowStyle.shadowOffsetY, null)) {
        ctx.shadowOffsetY = shadowStyle.shadowOffsetY;
      }
    }
    ctx.fill();
    ctx.restore();
  }

  public getInverseMatrixFromCache(matrix) {
    // 缓存求逆矩阵结果
    if (!(matrix instanceof Matrix)) {
      return;
    }
    for (let i = 0; i < this.matrixCache.length; i++) {
      const m = this.matrixCache[i].matrix;
      if (matrixCompare(matrix, m)) {
        // 如果matrix存在，直接取结果
        return this.matrixCache[i].inverseMatrix.clone();
      }
    }

    if (this.matrixCache.length > 10) {
      // 缓存的矩阵不超过超过10个
      this.matrixCache.shift();
    }

    const inverseMatrix = getInverseMatrix(matrix);
    // 保存计算结果
    this.matrixCache.push({ matrix: matrix.clone(), inverseMatrix });
    return inverseMatrix.clone();
  }
}
