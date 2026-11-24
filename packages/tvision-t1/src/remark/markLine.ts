import {  validateRect, clipDrawRect, mergeRect } from '../utils/drawUtil';
import {
  get,
  checkPoint,
  simpleFilter,
  quicklyForEach,
  getMax,
  getMin,
  isNum,
  getByPath,
  equal,
  isFun,
} from '../utils/commonUtil';
import CoordinateControl from '../coordinate/coordinateControl';
import { OptionManager } from '../option/optionManager';
import { pointMultiplyMatrix } from '../utils/matrixUtil';
import DataContainer from '../dataContainer';
import { ChartTypeEnum, CIRCLE, DASHED, DEFAULT_CIRCLE_RADIUS, DEFAULT_FONT_FAMILY, DEFAULT_TRIANGLE_SIDE_LENGTH, Direction, TRIANGLE } from '../utils/constant';
import RotateTextRender from '../render/rotateTextRender';

import AbstractAxis from '../coordinate/AbstractAxis';
import Rect from '../interface/Rect';
import BasicRenderItem from '../render/BasicRenderItem';
import PrimitivePoint from '../interface/PrimitivePoint';
import { BubbleTextShape, CircleShape, LineShape, SymbolShape, SymbolShapeParam, TriangleShape, TriangleShapeParam } from './symbolShape';
export class GlobalMarkLine extends BasicRenderItem {
  optionManager: OptionManager;
  coordinateControl: CoordinateControl;
  dataContainer: DataContainer;
  configs: Array<{
    textRender: RotateTextRender;
    shapes: SymbolShape[];
  }> = [];
  constructor(
    optionManager: OptionManager,
    coordinateControl: CoordinateControl,
    dataContainer: DataContainer,
  ) {
    super();
    this.optionManager = optionManager;
    this.coordinateControl = coordinateControl;
    this.dataContainer = dataContainer;
  }
  public calculateMarkLine() {
    const markLine = this.optionManager.getFromOption('markLine');
    if (!(markLine?.data) || !(markLine?.lineStyle)) {
      return;
    }
    const configs: Array<{
      textRender: RotateTextRender;
      shapes: SymbolShape[];
    }> = [];
    let resultResult;
    markLine.data.forEach((element) => {
      const configItem = this.buildMarkLineItem(
        element,
        markLine,
        this.coordinateControl,
        this.dataContainer,
      );
      configs.push(configItem);
    });
    this.configs = configs;

    configs.forEach(({ textRender, shapes }) => {
      resultResult = mergeRect(textRender?.getRect(), resultResult);
      shapes.forEach((item) => {
        resultResult = mergeRect(item.getRect(), resultResult);
      });
    });
    this.rect = resultResult;
  }

  getRect() {
    if (!this.rect) {
      this.calculateMarkLine();
    }
    return this.rect;
  }

  public draw(ctx) {
    if (!this.rect) {
      this.calculateMarkLine();
    }
    const clipRect = this.getClipRect();
    this.configs.forEach((item) => {
      item.textRender?.draw(ctx);
      item.shapes.forEach((ele) => {
        if (ele instanceof LineShape) {
          if (validateRect(clipRect)) {
            clipDrawRect(ctx, (ctx) => {
              ele?.draw(ctx);
            }, clipRect);
            return;
          }
          ele.draw(ctx);
          return;
        }
        ele?.draw(ctx);
      });
    });
  }

  private getClipRect(): Rect {
    const rect = this.coordinateControl.getCoordinate().getCoordinateRect();
    const clipRect = { x: rect.x - 5, y: rect.y - 5 - 16, width: rect.width + 10, height: rect.height + 10 + 16 };
    return clipRect;
  }

  private buildMarkLineItem(element, markLine, coordinateControl: CoordinateControl, dataContainer): {
    textRender: RotateTextRender;
    shapes: SymbolShape[];
  } {
    let symbolType = getByPath(markLine, ['symbol']);
    let { lineStyle } = markLine;
    let label = get(markLine, 'label');
    // 获取y轴的索引
    let yAxisIndex = get(markLine, 'yAxisIndex', 0);
    // 获取x轴的索引
    let xAxisIndex = get(markLine, 'xAxisIndex', 0);
    let footPoint: any = {};
    let startPoint: any = {};
    lineStyle = getByPath(element, ['lineStyle'], lineStyle);
    // markline两端的图形
    symbolType = getByPath(element, ['symbol'], symbolType);
    // 文本
    label = getByPath(element, ['label'], label);
    if (isNum(element.yAxisIndex)) {
      yAxisIndex = element.yAxisIndex;
    }
    if (isNum(element.xAxisIndex)) {
      xAxisIndex = element.xAxisIndex;
    }

    const coordinateInfo = coordinateControl.getCoordinateInfo(0, yAxisIndex);
    if (!coordinateInfo.transformMatrix) return;
    const rect = coordinateControl.getCoordinate().getCoordinateRect();
    const xAxisLength = rect.width;
    const yAxisLength = rect.height;
    if (Array.isArray(element)) {
      // 若传入数组，则分别确定了阈值线两边的端点
      element.forEach((item, j) => {
        if (item.lineStyle) {
          lineStyle = item.lineStyle;
        }
        if (item.label) {
          label = item.label;
        }
        if (item.yAxisIndex || item.yAxisIndex === 0) {
          yAxisIndex = item.yAxisIndex;
        }
        const coordinateInfo = coordinateControl.getCoordinateInfo(xAxisIndex, yAxisIndex);
        if (!coordinateInfo.transformMatrix) return;

        // 阈值线横坐标
        if (item.xAxis) {
          const xAxisList = coordinateControl.getHorizontalAxisArray();
          if (xAxisList instanceof Array) {
            const xAxis = xAxisList[0];
            if (!xAxis) {
              return;
            }
            if (!xAxis.isValueAxis() && xAxis.axisParam.data instanceof Array) {
              const xAxisData: number[] = xAxis.axisParam.data;
              xAxisData.forEach((ele, i) => {
                if (ele === item.xAxis && i >= coordinateInfo.startIndex && i <= coordinateInfo.endIndex) {
                  const target = pointMultiplyMatrix(
                    { x: i - coordinateInfo.startIndex, y: 0 },
                    coordinateInfo.transformMatrix,
                  );
                  if (j === 0) {
                    startPoint.x = target?.x;
                  } else {
                    footPoint.x = target?.x;
                  }
                }
              });
            }
          }
        }

        // 阈值线纵坐标
        if (isNum(item.yAxis)) {
          const target = pointMultiplyMatrix({ x: 0, y: item.yAxis }, coordinateInfo.transformMatrix);
          if (j === 0) {
            startPoint.y = target?.y;
          } else {
            footPoint.y = target?.y;
          }
        }

        if (startPoint.x > footPoint.x) {
          const temp = { ...startPoint };
          startPoint = { ...footPoint };
          footPoint = temp;
        }
        // 圆形和三角形端点统一逻辑
        if ([CIRCLE, TRIANGLE].includes(item.symbol)) {
          if (j === 0) {
            symbolType = [item.symbol];
          } else {
            symbolType = [...symbolType, item.symbol];
          }
        }
      });
      // 若传入一个对象，则绘制横向（yAxis决定）或竖向（xAxis决定）的阈值线
    } else {
      // 竖向阈值线
      if (isNum(element.xAxis)) {
        const xAxisList = coordinateControl.getHorizontalAxisArray();
        if (xAxisList instanceof Array) {
          const xAxis = xAxisList[0];
          if (!xAxis) {
            return;
          }
          if (!xAxis.isValueAxis() && xAxis.axisParam?.data instanceof Array) {
            const xAxisData: Array<number> = xAxis.axisParam.data;
            xAxisData.forEach((ele, i) => {
              if (ele === element.xAxis && i >= coordinateInfo.startIndex && i <= coordinateInfo.endIndex) {
                startPoint = pointMultiplyMatrix(
                  { x: i - coordinateInfo.startIndex, y: 0 },
                  coordinateInfo.transformMatrix,
                );
                footPoint = {
                  x: startPoint.x,
                  y: startPoint.y - yAxisLength,
                };
              }
            });
          }
        }
      }

      // 横向阈值线
      if (isNum(element.yAxis)) {
        startPoint = pointMultiplyMatrix({ x: 0, y: element.yAxis }, coordinateInfo.transformMatrix);
        footPoint = {
          x: startPoint.x + xAxisLength,
          y: startPoint.y,
        };
      }
    }
    /**
   * 绘制阈值线
   */
    const { textRender, shapes } = calculateThresholdLine({
      footPoint,
      startPoint,
      lineStyle,
      xAxisLength,
      yAxisLength,
      symbolType,
      label,
    }, element);


    // 绘制峰值线
    const array = buildPeakLine(markLine, { element, dataContainer, yAxisIndex, coordinateControl });
    return {
      textRender,
      shapes: shapes.concat(array),
    };
  }
}

/**
 * 绘制峰值线
 * @param ctx
 * @param markLine
 * @param extendParams
 */
function buildPeakLine(markLine, extendParams) {
  let shapes: SymbolShape[] = [];
  const { element, dataContainer, yAxisIndex, coordinateControl } = extendParams;
  // 绘制峰值线
  if (element.type) {
    const pipelines = simpleFilter(dataContainer.getPipelines(), (pipe) => {
      const seriesType = pipe.getSeriesType();
      if ([ChartTypeEnum.line, ChartTypeEnum.bar].includes(seriesType)) {
        return pipe;
      }
    });
    const yIndex2chartLineMap = {};
    quicklyForEach(pipelines, (pipe) => {
      const yIndex = pipe.getYAxisIndex();
      if (!yIndex2chartLineMap[yIndex]) {
        yIndex2chartLineMap[yIndex] = [];
      }
      yIndex2chartLineMap[yIndex].push(pipe);
    });
    for (const yIndex of Object.keys(yIndex2chartLineMap)) {
      if (equal(yIndex, yAxisIndex)) {
        // 与产品确认，默认只展示左Y轴的峰值,全局markLine过滤掉index不为的线
        if (element.type === 'max') {
          const array = buildMarkLineByChartLineGroup(coordinateControl, yIndex2chartLineMap[yIndex], false, markLine);
          shapes = shapes.concat(array);
        }
        if (element.type === 'min') {
          const array = buildMarkLineByChartLineGroup(coordinateControl, yIndex2chartLineMap[yIndex], true, markLine);
          shapes = shapes.concat(array);
        }
      }
    }
  }
  return shapes;
}
/**
 * 绘制阈值线
 * @param ctx
 * @param markLine
 * @param extendParams
 */
function calculateThresholdLine(extendParams, element): {
  textRender?: RotateTextRender;
  shapes: SymbolShape[];
} {
  let labelRender: RotateTextRender;
  let shapes: SymbolShape[] = [];
  const { footPoint, startPoint, lineStyle, xAxisLength, yAxisLength, symbolType, label } = extendParams;
  const { xAxis, yAxis } = element;


  // 竖向阈值线
  const isVertical = xAxis || xAxis === 0;
  // 横向阈值线
  const isHorizontal = yAxis || yAxis === 0;
  // 绘制
  if (checkPoint(footPoint) && checkPoint(startPoint)) {
    let extra = { x: 0, y: 0 };
    const position = label?.position || 'end';
    const labelOffsetY = label?.offsetY || 0;
    labelRender = new RotateTextRender();
    const distance = (label?.distance && Number(label.distance)) || 12;
    const middleX = (startPoint.x + footPoint.x) / 2;
    const middleY = (startPoint.y + footPoint.y) / 2;
    const angle = Math.atan((footPoint.y - startPoint.y) / (footPoint.x - startPoint.x));

    // 绘制阈值线和label文本
    // eslint-disable-next-line max-len
    extra = calculateThresholdLineLabel(label, startPoint, footPoint, labelRender, lineStyle, angle, position, extra, xAxisLength, yAxisLength, labelOffsetY, distance, middleX, middleY);

    // 绘制阈值线
    const dashArray = get(lineStyle, 'normal.type') === DASHED ? [4, 4] : undefined;
    if (position === 'end') {
      shapes.push(new LineShape({
        points: [{ x: footPoint.x - extra.x, y: footPoint.y - extra.y }, startPoint],
        color: lineStyle.normal.color,
        lineWidth: lineStyle.normal.width,
        dashArray,
      }));
    } else if (position === 'start') {
      shapes.push(new LineShape({
        points: [footPoint, { x: startPoint.x + extra.x, y: startPoint.y + extra.y }],
        color: lineStyle.normal.color,
        lineWidth: lineStyle.normal.width,
        dashArray,
      }));
    } else if (position === 'middle') {
      shapes.push(new LineShape({
        points: [footPoint, startPoint],
        color: lineStyle.normal.color,
        lineWidth: lineStyle.normal.width,
        dashArray,
      }));
    }
    // 绘制阈值线两边的点
    if (symbolType === CIRCLE) {
      const result = buildCircleSymbol(position, startPoint, lineStyle, footPoint, extra);
      shapes = shapes.concat(result);
    } else if (symbolType === TRIANGLE) {
      const result = buildTriangleSymbol(position, startPoint, lineStyle, footPoint, extra);
      shapes = shapes.concat(result);
    } else if (symbolType && Array.isArray(symbolType)) {
      // 垂直阈值线底部
      // eslint-disable-next-line max-len
      const result = buildCustomSymbol(symbolType, position, startPoint, extra, lineStyle, isVertical, isHorizontal, footPoint);
      shapes = shapes.concat(result);
    }
  }
  return {
    textRender: labelRender,
    shapes,
  };
}


// eslint-disable-next-line max-len
function buildCustomSymbol(
  symbolType: any[],
  position: any,
  startPoint: any,
  extra: { x: number; y: number; },
  lineStyle: any,
  isVertical: any,
  isHorizontal: any,
  footPoint: PrimitivePoint,
) {
  const shapes: SymbolShape[] = [];
  if (symbolType[0] === CIRCLE) {
    const startX = position === 'start' ? startPoint.x + extra.x : startPoint.x;
    shapes.push(new CircleShape({
      x: startX,
      y: startPoint.y + extra.y,
      size: DEFAULT_CIRCLE_RADIUS,
      color: lineStyle.normal.color,
      fillColor: lineStyle.normal.color,
    }));
  } else if (symbolType[0] === TRIANGLE) {
    const startX = position === 'start' ? startPoint.x + extra.x : startPoint.x;
    // 这里方向确定
    let direction = Direction.RIGHT;
    if (isVertical) direction = Direction.TOP;
    if (isHorizontal) direction = Direction.RIGHT;
    shapes.push(new TriangleShape({
      x: startX,
      y: startPoint.y + extra.y,
      size: DEFAULT_TRIANGLE_SIDE_LENGTH,
      direction,
      color: lineStyle.normal.color,
      fillColor: lineStyle.normal.color,
    }));
  }
  // 垂直阈值线顶部
  if (symbolType[1] === CIRCLE) {
    const endX = position === 'end' ? footPoint.x - extra.x : footPoint.x;
    shapes.push(new CircleShape({
      x: endX,
      y: footPoint.y - extra.y,
      size: DEFAULT_CIRCLE_RADIUS,
      color: lineStyle.normal.color,
      fillColor: lineStyle.normal.color,
    }));
  } else if (symbolType[1] === TRIANGLE) {
    const endX = position === 'end' ? footPoint.x - extra.x : footPoint.x;
    // 这里方向确定
    let direction = Direction.LEFT;
    if (isVertical) direction = Direction.BOTTOM;
    if (isHorizontal) direction = Direction.LEFT;

    shapes.push(new TriangleShape({
      x: endX,
      y: footPoint.y - extra.y,
      size: DEFAULT_TRIANGLE_SIDE_LENGTH,
      direction,
      color: lineStyle.normal.color,
      fillColor: lineStyle.normal.color,
    }));
  }
  return shapes;
}

// eslint-disable-next-line max-len
function buildTriangleSymbol(position: any, startPoint: any, lineStyle: any, footPoint: any, extra: { x: number; y: number; }) {
  let params: Array<TriangleShapeParam> = [];
  if (position === 'end') {
    params = [
      {
        x: startPoint.x,
        y: startPoint.y,
        size: DEFAULT_CIRCLE_RADIUS,
        direction: Direction.RIGHT,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
      {
        x: footPoint.x - extra.x,
        y: footPoint.y - extra.y,
        size: DEFAULT_CIRCLE_RADIUS,
        direction: Direction.LEFT,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
    ];
  } else if (position === 'start') {
    params = [
      {
        x: startPoint.x + extra.x,
        y: startPoint.y + extra.y,
        size: DEFAULT_CIRCLE_RADIUS,
        direction: Direction.RIGHT,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
      {
        x: footPoint.x,
        y: footPoint.y,
        size: DEFAULT_CIRCLE_RADIUS,
        direction: Direction.LEFT,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
    ];
  } else if (position === 'middle') {
    params = [
      {
        x: startPoint.x,
        y: startPoint.y,
        size: DEFAULT_CIRCLE_RADIUS,
        direction: Direction.RIGHT,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
      {
        x: footPoint.x,
        y: footPoint.y,
        size: DEFAULT_CIRCLE_RADIUS,
        direction: Direction.LEFT,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
    ];
  }

  return params.map(item => new TriangleShape(item));
}

/**
 * 绘制圆形图案
 * @param position
 * @param ctx
 * @param startPoint
 * @param lineStyle
 * @param footPoint
 * @param extra
 */
function buildCircleSymbol(
  position: any,
  startPoint: any,
  lineStyle: any,
  footPoint: any,
  extra: { x: number; y: number; },
) {
  let params: Array<SymbolShapeParam> = [];
  if (position === 'end') {
    params = [
      {
        x: startPoint.x,
        y: startPoint.y,
        size: DEFAULT_CIRCLE_RADIUS,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
      {
        x: footPoint.x - extra.x,
        y: footPoint.y - extra.y,
        size: DEFAULT_CIRCLE_RADIUS,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
    ];
  } else if (position === 'start') {
    params = [
      {
        x: startPoint.x + extra.x,
        y: startPoint.y + extra.y,
        size: DEFAULT_CIRCLE_RADIUS,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
      {
        x: footPoint.x,
        y: footPoint.y,
        size: DEFAULT_CIRCLE_RADIUS,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
    ];
  } else if (position === 'middle') {
    params = [
      {
        x: startPoint.x,
        y: startPoint.y,
        size: DEFAULT_CIRCLE_RADIUS,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
      {
        x: footPoint.x,
        y: footPoint.y,
        size: DEFAULT_CIRCLE_RADIUS,
        color: lineStyle.normal.color,
        fillColor: lineStyle.normal.color,
      },
    ];
  }
  return params.map(item => new CircleShape(item));
}

/**
 * 绘制阈值线label
 * @param label
 * @param startPoint
 * @param footPoint
 * @param labelRender
 * @param lineStyle
 * @param angle
 * @param position
 * @param extra
 * @param xAxisLength
 * @param yAxisLength
 * @param labelOffsetY
 * @param distance
 * @param middleX
 * @param middleY
 * @param ctx
 * @returns
 */
function calculateThresholdLineLabel(
  label: any,
  startPoint: any,
  footPoint: any,
  labelRender: RotateTextRender,
  lineStyle: any,
  angle: number,
  position: any,
  extra: { x: number; y: number; },
  xAxisLength: any,
  yAxisLength: any,
  labelOffsetY: any,
  distance: number,
  middleX: number,
  middleY: number,
): PrimitivePoint {
  if (label?.formatter) {
    let labelText = label.formatter;
    if (typeof label.formatter === 'function') {
      labelText = label.formatter({ startPoint, footPoint });
    }
    labelRender.setText(labelText);
    labelRender.setColor(lineStyle.normal.color);
    labelRender.setFont(`${12}px ${DEFAULT_FONT_FAMILY}`);
    labelRender.setPaddingByMap({ paddingTop: 0, paddingBottom: 0, paddingLeft: 5, paddingRight: 5 });
    labelRender.calculateSize();
    const textRect = labelRender.getSize();
    // console.log('textRect', textRect);
    labelRender.setAngle(angle);
    // 字体旋转是中心旋转，需要计算误差 --todo
    const offset = { x: 0, y: 0 };
    offset.x = (textRect.width / 2) * (1 - Math.cos(angle));
    offset.y = (textRect.width / 2) * Math.sin(angle);
    if (position === 'end') {
      extra = calTextExtra(textRect.width, footPoint.x, footPoint.y, angle, xAxisLength, yAxisLength);
      labelRender.setPosition(footPoint.x - offset.x, footPoint.y + offset.y - extra.y - labelOffsetY, 'left', 'middle');
    } else if (position === 'start') {
      extra = calTextExtra(textRect.width, startPoint.x, startPoint.y, angle, xAxisLength, yAxisLength, 'start');
      labelRender.setPosition(
        startPoint.x - offset.x + extra.x,
        startPoint.y - offset.y + extra.y - labelOffsetY,
        'right',
        'middle',
      );
    } else if (position === 'middle') {
      const offsetX = distance * Math.sin(angle);
      const offsetY = distance * Math.cos(angle);
      labelRender.setPosition(middleX + offsetX, middleY - offsetY, 'middle', 'middle');
    }
  }
  return extra;
}

// 计算文字超出坐标区域的x、y值 (todo倾斜、竖直)
function calTextExtra(textLength, lineX, lineY, angle, xAxisLength, yAxisLength, type = 'end') {
  let extra = { x: 0, y: 0 };
  let extraX = 0;
  let extraY = 0;
  if (type === 'end') {
    // 超出x轴的长度
    extraX = textLength * Math.cos(angle) + lineX - xAxisLength - 25;
    // 超出y轴的长度
    extraY = textLength * Math.sin(angle) + lineY - yAxisLength;
  } else if (type === 'start') {
    // 超出x轴的长度
    extraX = textLength * Math.cos(angle) - lineX + 25;
    // console.log('extraX', textLength, Math.cos(angle), lineX, extraX);
    // 超出y轴的长度
    extraY = textLength * Math.sin(angle) - lineY;
    // console.log('extraY', textLength, Math.sin(angle), lineY, extraY);
  }
  if (extraX > 0) {
    extra = {
      x: extraX,
      y: extraX * Math.tan(angle),
    };
  }
  if (extraY > Math.max(0, extra.y) && Math.tan(angle) !== 0) {
    extra = {
      x: extraY / Math.tan(angle),
      y: extraY,
    };
  }
  // console.log('extra', extra);
  return extra;
}

function buildMarkLineByChartLineGroup(
  coordinateControl: CoordinateControl,
  pipelines,
  forMin = false,
  markLine,
): SymbolShape[] {
  let thePointInfo;
  let theChartLine;
  let key = '';
  let fun;
  if (!forMin) {
    key = 'maxPointInfo';
    fun = getMax;
  } else {
    key = 'minPointInfo';
    fun = getMin;
  }


  const shapes: SymbolShape[] = [];

  quicklyForEach(pipelines, (pipe) => {
    if (!thePointInfo) {
      thePointInfo = getByPath(pipe, [key]);
      theChartLine = pipe;
    } else {
      const theValue = thePointInfo.getValue();
      const curPointInfo = pipe?.[key];
      const newValue = curPointInfo?.getValue?.();
      if (fun(theValue, newValue) !== theValue) {
        thePointInfo = pipe?.[key];
        theChartLine = pipe;
      }
    }
  });

  let startPoint;
  let horizontalPoint;
  let footPoint;
  if (theChartLine && checkPoint(thePointInfo?.point)) {
    const pos = thePointInfo.point;
    const yAxisIndex = theChartLine.getYAxisIndex();
    const xAxisIndex = theChartLine.getXAxisIndex();
    const horizontal: AbstractAxis = coordinateControl.coordinate.getHorizontalAxisByIndex(xAxisIndex);
    const vertical: AbstractAxis = coordinateControl.coordinate.getVerticalAxisByIndex(yAxisIndex);
    footPoint = horizontal.getProjection(pos);
    horizontalPoint = vertical.getProjection(pos);
    startPoint = pos;
  }

  const lineStyle = get(markLine, 'lineStyle');
  const normal = getByPath(lineStyle, ['normal']);
  const dashArray = get(lineStyle, 'normal.type') === DASHED ? [4, 4] : undefined;
  if (normal) {
    if (checkPoint(footPoint) && checkPoint(startPoint)) {
      shapes.push(new LineShape({
        points: [footPoint, startPoint],
        color: normal.color,
        lineWidth: normal.width,
        dashArray,
      }));
    }

    if (checkPoint(startPoint) && checkPoint(horizontalPoint)) {
      shapes.push(new LineShape({
        points: [horizontalPoint, startPoint],
        color: normal.color,
        lineWidth: normal.width,
        dashArray,
      }));
    }
  }
  const precision = get(markLine, 'precision');
  const opacity = get(lineStyle, 'normal.opacity') || 1;
  let label;
  if (thePointInfo) {
    let value = thePointInfo.getValue();
    if (precision !== undefined && isNum(value)) {
      value = value.toFixed(precision);
    }
    if (isFun(get(markLine, 'label.formatter'))) {
      label = markLine.label.formatter({ xValue: thePointInfo.getXValue(), yValue: value });
    } else {
      label = `(${thePointInfo.getXValue()}, ${value})`;
    }
  }

  if (checkPoint(footPoint) && checkPoint(startPoint)) {
    // 绘制markLine的label
    if (label && thePointInfo) {
      const strokeStyle = get(markLine, 'bubble.strokeStyle');
      const fillStyle = get(markLine, 'bubble.fillStyle');
      const fontColor = get(markLine, 'bubble.fontColor');
      shapes.push(new BubbleTextShape({
        viewRect: coordinateControl.getCoordinate().getCoordinateRect(),
        label,
        maxPointLabel: thePointInfo,
        strokeStyle,
        fillColor: fillStyle,
        advancedFormatter: get(markLine, 'label.advancedFormatter'),
        fontColor,
        opacity,
      }));
    }
  }
  return shapes;
}
