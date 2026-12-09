import { MARKLINE_LABEL_COLOR } from 'tvision-token';
import { BubblePosition, Direction, HorizontalAlign, VerticalAlign } from '../utils/constant';
import Rect from '../interface/Rect';
import { buildPath, calculateRect, drawArc, drawLine, drawTriangle, extendRect, getBubblePosition, getTrianglePoints, mergeRect, validateRect } from '../utils/drawUtil';
import PrimitivePoint from '../interface/PrimitivePoint';
import { checkPoint, getPointMapFromRect, simpleFilter } from '../utils/commonUtil';
import MultiRotateTextRender, { MultiRotateTextRenderPropsBasicType } from '../render/multiRotateTextRender';
import PointInfo from '../interface/pointInfo';

export interface SymbolShapeParam {
  x?: number;
  y?: number;
  color?: string;
  fillColor?: string;
  size?: number;
}

export interface TriangleShapeParam extends SymbolShapeParam{
  direction: Direction;
}

export interface LineShapeParam extends SymbolShapeParam {
  points: PrimitivePoint[];
  dashArray?: number[];
  lineWidth?: number;
}

export class SymbolShape {
  x = 0;
  y = 0;
  color;
  fillColor;
  size = 0;
  rect: Rect;
  constructor(param: SymbolShapeParam) {
    this.x = param.x;
    this.y = param.y;
    this.color = param.color;
    this.fillColor = param.fillColor;
    this.size = param.size;
  }
  getRect()  {
    if (!this.rect) {
      this.calculate();
    }
    return this.rect;
  }
  calculate() {
  }
  draw(_ctx) {}
}

export class CircleShape extends SymbolShape {
  calculate = () => {
    const rect = {
      x: this.x - this.size,
      y: this.y - this.size,
      width: 2 * this.size,
      height: 2 * this.size,
    };
    this.rect = rect;
  };

  draw = (ctx) => {
    drawArc(
      ctx,
      this.x,
      this.y,
      this.size,
      this.color,
      this.color,
    );
  };
}

export class LineShape extends SymbolShape {
  points: PrimitivePoint[];
  dashArray?: number[];
  lineWidth = 1;
  constructor(param: LineShapeParam) {
    super(param);
    this.points = param.points;
    this.dashArray = param.dashArray;
    if (param.lineWidth) {
      this.lineWidth = param.lineWidth;
    }
  }

  getRect(): Rect {
    const rect = calculateRect(this.points);
    if (validateRect(rect)) {
      return extendRect(rect, this.lineWidth, this.lineWidth);
    }
  }
  draw(ctx) {
    const points = simpleFilter(this.points, (item) => {
      if (checkPoint(item)) {
        return item;
      }
    });
    if (points.length === 2) {
      drawLine(ctx, points[0], points[1], this.color, this.lineWidth, this.dashArray);
    }
  }
}

export class TriangleShape extends SymbolShape {
  direction: Direction;
  constructor(param: TriangleShapeParam) {
    super(param);
    this.direction = param.direction;
  }
  calculate = () => {
    const points = getTrianglePoints({
      x: this.x,
      y: this.y,
      r: this.size,
      direction: this.direction,
    });
    const rect = calculateRect(points);
    this.rect = rect;
  };

  draw = (ctx) => {
    drawTriangle(ctx, {
      x: this.x,
      y: this.y,
      r: this.size,
      direction: this.direction,
      color: this.color,
      fillColor: this.color,
    });
  };
}

export interface BubbleTextShapeParam extends SymbolShapeParam {
  maxPointLabel: PointInfo;
  label: string;
  fontColor: string;
  viewRect: Rect;
  strokeStyle?: string;
  advancedFormatter: (param: any) => any;
  opacity?: number;
}

export class BubbleTextShape extends SymbolShape {
  textRender: MultiRotateTextRender;
  maxPointLabel: PointInfo;
  label: string;
  fontColor: string;
  viewRect: Rect;
  points: PrimitivePoint[] = [];
  strokeStyle: string;
  opacity?: number;
  advancedFormatter: (param: any) => any;
  constructor(param: BubbleTextShapeParam) {
    super(param);
    this.maxPointLabel = param.maxPointLabel;
    this.label = param.label;
    this.fontColor = param.fontColor ?? MARKLINE_LABEL_COLOR;
    this.viewRect = param.viewRect;
    this.advancedFormatter = param.advancedFormatter;
    this.strokeStyle = param.strokeStyle;
    this.opacity = param.opacity;
  }
  calculate(): void {
    const ARROW_HEIGHT = 5;
    const { point: arrowsPoint, xValue } = this.maxPointLabel;
    let maxPointLabelInfo = this.maxPointLabel;
    const yValue = this.maxPointLabel.getValue();
    const FONT = '12px sans-serif';
    const FONT_BOLD = 'bold 12px sans-serif';
    if (!this.viewRect || !arrowsPoint) {
      return;
    }

    let textRenderParam: MultiRotateTextRenderPropsBasicType[][] = [
      [{
        text: this.label,
        color: this.fontColor,
        textStyle: undefined,
        font: FONT,
      }],
    ];


    const position = getBubblePosition(this.viewRect, arrowsPoint, this.label);
    if (this.advancedFormatter) {
      maxPointLabelInfo = this.advancedFormatter({ xValue, yValue });

      textRenderParam = [
        [
          { text: maxPointLabelInfo.xValue, color: this.fontColor, textStyle: null, font: FONT },
          { text: ' ', color: this.fontColor, textStyle: null, font: FONT },
          { text: maxPointLabelInfo.yValue, color: this.fontColor, textStyle: null, font: FONT_BOLD },
        ],
      ];
    }
    this.textRender = new MultiRotateTextRender(textRenderParam);
    this.textRender.calculateSize();
    let pointMap: ReturnType<typeof getPointMapFromRect>;
    let textRect: Rect;
    switch (position) {
      case BubblePosition.TOP_RIGHT:
        this.textRender.setPosition(
          arrowsPoint.x, arrowsPoint.y - ARROW_HEIGHT,
          HorizontalAlign.LEFT, VerticalAlign.BOTTOM,
        );

        textRect = this.textRender.getRect();
        pointMap = getPointMapFromRect(textRect);

        if (pointMap) {
          this.points = [
            pointMap.leftTop,
            pointMap.rightTop,
            pointMap.rightBottom,
            { x: pointMap.leftBottom.x + ARROW_HEIGHT, y: pointMap.leftBottom.y },
            arrowsPoint,
            pointMap.leftBottom,
          ];
        }
        break;
      case BubblePosition.TOP_LEFT:
        this.textRender.setPosition(
          arrowsPoint.x, arrowsPoint.y - ARROW_HEIGHT,
          HorizontalAlign.RIGHT, VerticalAlign.BOTTOM,
        );

        textRect = this.textRender.getRect();
        pointMap = getPointMapFromRect(textRect);

        if (pointMap) {
          this.points = [
            pointMap.leftTop,
            pointMap.rightTop,
            pointMap.rightBottom,
            arrowsPoint,
            { x: pointMap.rightBottom.x - ARROW_HEIGHT, y: pointMap.rightBottom.y },
            pointMap.rightBottom,
          ];
        }

        break;
      case BubblePosition.BUTTON_LEFT:
        this.textRender.setPosition(
          arrowsPoint.x, arrowsPoint.y + ARROW_HEIGHT,
          HorizontalAlign.RIGHT, VerticalAlign.TOP,
        );

        textRect = this.textRender.getRect();
        pointMap = getPointMapFromRect(textRect);

        if (pointMap) {
          this.points = [
            pointMap.leftTop,
            { x: pointMap.rightTop.x - ARROW_HEIGHT, y: pointMap.rightTop.y },
            arrowsPoint,
            pointMap.rightTop,
            pointMap.rightBottom,
            pointMap.leftBottom,
          ];
        }
        break;
      case BubblePosition.BUTTON_RIGHT:
        // todo
        this.textRender.setPosition(
          arrowsPoint.x, arrowsPoint.y + ARROW_HEIGHT,
          HorizontalAlign.LEFT, VerticalAlign.TOP,
        );

        textRect = this.textRender.getRect();
        pointMap = getPointMapFromRect(textRect);

        if (pointMap) {
          this.points = [
            pointMap.leftTop,
            arrowsPoint,
            { x: pointMap.leftTop.x + ARROW_HEIGHT, y: pointMap.leftTop.y },
            pointMap.rightTop,
            pointMap.rightBottom,
            pointMap.leftBottom,
          ];
        }
        break;
      default:
    }
  }

  getRect() {
    if (!this.rect) {
      this.calculate();
      let rect = calculateRect(this.points);
      rect = mergeRect(rect, this.textRender?.getRect());
      this.rect = rect;
    }

    return this.rect;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.points.length > 1 && (this.strokeStyle || this.fillColor)) {
      ctx.save();
      buildPath(ctx, this.points);
      if (this.strokeStyle) {
        ctx.strokeStyle = this.strokeStyle;
        ctx.stroke();
      }
      if (this.fillColor) {
        ctx.fillStyle = this.fillColor;
        ctx.globalAlpha = this.opacity;
        ctx.fill();
      }
      ctx.restore();
    }
    this.textRender?.draw?.(ctx);
  }
}
