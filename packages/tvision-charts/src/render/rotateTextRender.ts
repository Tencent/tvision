import { Paddings } from '../interface/paddings';
import PrimitivePoint from '../interface/PrimitivePoint';
import { checkPoint, convertPercent, convertToNum, equal, isNum, isPercent } from '../utils/commonUtil';
import { DEFAULT_FONT } from '../utils/constant';
import {
  calculateRect,
  calculateRectLeftTopPosition,
  drawTextMultiLine,
  drawTextMultiLineVerticalMiddle,
  ellipsisText,
  getPaddingFromArray,
  getTextSize,
  rectAddPaddings,
  roundRectPath,
  setPaddingsIfNotEqual,
  validateRect,
} from '../utils/drawUtil';
import { getRotate, getTranslateMatrix, matrixMultiply, pointMultiplyMatrix } from '../utils/matrixUtil';
import { getPerpendicularLine, getVectorAngle, getVectorMod, getVectorRealAngle, vectorSub } from '../utils/vectorUtil';
import BasicRenderItem from './BasicRenderItem';

export default class RotateTextRender {
  // 左上角x
  public x = 0;
  // 左上角y
  public y = 0;
  public posX = 0;
  public posY = 0;
  // 偏移
  public offset = null;
  // 相对position的竖直对齐方式
  public vertical;
  // 相对 position 的水平对齐方式
  public horizontal;
  // 旋转角度
  public angle = 0;
  // 是否重新计算
  public needCalculate = true;
  // 所占用矩形区域
  public rect;
  // 尺寸
  public size;
  // 文本尺寸
  public textSize;
  // 是否可见
  public visible = true;
  // 文本
  public text;
  // 字体
  public font: any = DEFAULT_FONT;
  // 颜色
  public color;
  // 背景色
  public backgroundColor;
  // 背景透明度
  public backgroundOpacity;
  // 圆角
  public borderRadius;
  // paddings
  public paddings: Paddings = { paddingLeft: 2, paddingRight: 2, paddingTop: 0, paddingBottom: 0 };
  // 额外数据
  public additionalData;
  public clickCallback;
  public maxWidth;
  public ellipsisStr: string;
  /** 文字描边 */
  public textBorder = null;
   /** 文字对齐方式 */
   public textBaseline = null;
   public textAlign = null;
  /** 行间距 */
  public lineHeight = null;
  /** 文字阴影 */
  public textShadow = null;
  public constructor(text: string | undefined = undefined, font = DEFAULT_FONT, color = 'black') {
    this.text = text;
    this.font = font;
    this.color = color;
  }
  /**
   * 设置旋转角
   * @param angle
   */
  public setAngle(angle) {
    if (this.angle !== angle) {
      this.angle = angle;
      this.needCalculate = true;
      if (!equal(this.posX, null) && !equal(this.posY, null)) {
        this.setPosition(this.posX, this.posY, this.horizontal, this.vertical, this.offset);
      }
    }
  }
  /**
   * 设置click回调
   * @param callback
   */
  public setOnClick(callback) {
    this.clickCallback = callback;
  }
  /**
   * 设置颜色
   * @param color
   */
  public setColor(color) {
    this.color = color;
  }
  /**
   * 设置背景色
   * @param backgroundColor
   */
  public setBackgroundColor(backgroundColor) {
    this.backgroundColor = backgroundColor;
  }
  /**
   * 背景色透明度
   * @param opacity
   */
  public setBackgroundOpacity(opacity) {
    this.backgroundOpacity = opacity;
  }
  /**
   * 设置文本
   * @param text
   */
  public setText(text) {
    if (this.text !== text) {
      this.text = text;
      this.ellipsisStr = text;
      this.needCalculate = true;
    }
  }
  /**
   * 获取文本
   * @returns
   */
  public getText() {
    return this.text;
  }
  /**
   * 获取文本
   * @returns
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public setMaxWidth(width: number) {
    this.maxWidth = width;
    this.needCalculate = true;
  }
  /**
   * 设置字体
   * @param font
   */
  public setFont(font) {
    this.font = font;
  }
  /**
   * 设置边框
   * @param textBorder
   */
  public setTextBorder(textBorder: {
    textBorderColor?: string;
    textBorderWidth?: number;
    textBorderType?: string;
  }) {
    this.textBorder = textBorder
      ? {
        textBorderColor: textBorder.textBorderColor,
        textBorderWidth: textBorder.textBorderWidth,
        textBorderType: textBorder.textBorderType,
      }
      : null;
  }
  /**
   * 文本阴影
   * @param textShadow
   */
  public setTextShadow(textShadow: {
    textShadowColor?: string;
    textShadowBlur?: number;
    textShadowOffsetX?: number;
    textShadowOffsetY?: number;
  }) {
    this.textShadow = textShadow
      ? {
        textShadowColor: textShadow.textShadowColor,
        textShadowBlur: textShadow.textShadowBlur,
        textShadowOffsetX: textShadow.textShadowOffsetX,
        textShadowOffsetY: textShadow.textShadowOffsetY,
      }
      : null;
  }
  public setTextAlign(textAlign: CanvasTextAlign) {
    this.textAlign = textAlign;
  }
  public setTextBaseline(textBaseline: CanvasTextBaseline) {
    this.textBaseline = textBaseline;
  }
  public setLineHeight(lineHeight: number | string) {
    this.lineHeight = lineHeight;
  }
  /**
   * 设置可见性
   * @param flag
   */
  public setVisible(flag) {
    this.visible = flag;
  }
  /**
   * 设置可否可见
   * @returns
   */
  public isVisible() {
    return this.visible;
  }
  /**
   * 计算尺寸
   */
  public calculateSize() {
    this.needCalculate = false;
    const ellipsis = this.maxWidth > 0 ? ellipsisText(this.text, this.font, this.maxWidth) : this.text;
    this.ellipsisStr = ellipsis;
    const textSize = getTextSize(this.ellipsisStr, this.font);
    this.textSize = textSize;
    const size = {
      width: textSize.width + this.paddings.paddingLeft + this.paddings.paddingRight,
      height: textSize.height + this.paddings.paddingBottom + this.paddings.paddingTop,
    };

    let rect: any = null;
    if (this.angle === 0) {
      // 角度为0，省略旋转变换
      rect = { width: size.width, height: size.height };
    } else {
      //  假设左上角位于(0,0)
      const leftTop = { x: 0, y: 0 };
      const rightTop = { x: size.width, y: 0 };
      const leftBottom = { x: 0, y: size.height };
      const rightBottom = { x: 0 + size.width, y: size.height };
      // 矩形中心平移回(0,0)
      const translate = getTranslateMatrix(-size.width / 2, -size.height / 2);
      // 获取旋转矩阵
      const rotate = getRotate(this.angle);
      const m = matrixMultiply(translate, rotate);
      // 对四个顶点进行变换
      const points = [
        pointMultiplyMatrix(leftTop, m),
        pointMultiplyMatrix(rightTop, m),
        pointMultiplyMatrix(rightBottom, m),
        pointMultiplyMatrix(leftBottom, m),
      ];
      // 获取包围矩形
      rect = calculateRect(points);
    }

    this.size = { width: rect.width, height: rect.height };
  }
  public calculate() {
    return this.calculateSize();
  }
  /**
   * 设置位置，相对位置的竖直和水平对齐方式
   * @param x
   * @param y
   * @param horizontal
   * @param vertical
   * @param offset
   * @returns
   */
  public setPosition(x, y, horizontal: any = undefined, vertical: any = undefined, offset?: [number, number]) {
    this.x = x;
    this.y = y;
    this.posX = x;
    this.posY = y;
    if (this.needCalculate) {
      this.calculateSize();
    }
    if (!this.size || isNaN(this.size.width) || isNaN(this.size.height) || equal(x, null) || equal(y, null)) {
      return;
    }
    this.horizontal = horizontal;
    this.vertical = vertical;
    this.offset = offset;
    const pos = calculateRectLeftTopPosition(this.size, x, y, horizontal, vertical, offset);
    this.x = pos.x;
    this.y = pos.y;
  }
  /**
   * 设置paddings
   * @param paddings
   */
  public setPaddings(paddings) {
    if (paddings instanceof Array) {
      this.setPaddingByArray(paddings);
    } else if (isNum(paddings)) {
      this.setPaddingByArray(convertToNum(paddings));
    } else {
      this.setPaddingByMap(paddings);
    }
  }
  /**
   * 设置padding
   * @param paddings [上，右，下，左]
   * @returns
   */
  public setPaddingByArray(paddings) {
    if (equal(null, paddings)) {
      return;
    }
    this.setPaddingByMap(getPaddingFromArray(paddings));
  }
  public setPaddingByMap(paddingMap) {
    const tempPaddings = setPaddingsIfNotEqual(this.paddings, paddingMap);
    if (tempPaddings !== this.paddings) {
      this.paddings = tempPaddings;
      this.needCalculate = true;
    }
  }
  /**
   * 设置圆角
   * @param borderRadius
   */
  public setBorderRadius(borderRadius) {
    this.borderRadius = convertToNum(borderRadius);
  }
  /**
   * 获取所占rect
   * @returns
   */
  public getRect() {
    const size = this.getSize();
    return { x: this.x, y: this.y, width: size.width, height: size.height };
  }
  public getSize() {
    if (this.needCalculate || !this.size) {
      this.calculateSize();
    }
    return this.size;
  }
  /**
   * 平移
   * @param x
   * @param y
   */
  public offsetMove = function (x, y) {
    this.x += x;
    this.y += y;
    this.posX += x;
    this.posY += y;
  };
  /**
   * 设置额外数据
   * @param data
   */
  public setAdditionalData(data: any) {
    this.additionalData = data;
  }
  /**
   * 获取额外数据
   * @returns
   */
  public getAdditionalData() {
    return this.additionalData;
  }
  public draw(ctx) {
    if (!this.visible) {
      return;
    }


    // size包括了paddings， textSize不包含paddings
    const size = this.getSize();
    const textSize = this.textSize;
    // 假设绘制区域的左上角在坐标(0,0)
    const virutalPos: PrimitivePoint = { x: 0, y: 0 };
    // 增加padding
    const virtualRect = rectAddPaddings(
      { x: virutalPos.x, y: virutalPos.y, width: textSize.width, height: textSize.height },
      this.paddings,
    );
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.translate(size.width / 2, size.height / 2);
    ctx.rotate(this.angle);

    ctx.translate(-virtualRect.width / 2, -virtualRect.height / 2);
    const startPoint =  {
      x: virutalPos.x + this.paddings.paddingLeft,
      y: virutalPos.y + this.paddings.paddingTop,
    };
    // TODO: 旋转的时候background有误
    if (this.backgroundColor && validateRect(virtualRect)) {
      ctx.save();
      if (this.borderRadius > 0) {
        // 矩形圆角
        roundRectPath(
          ctx,
          virutalPos.x,
          virutalPos.y,
          virtualRect.width,
          virtualRect.height,
          this.borderRadius,
        );
      } else {
        ctx.beginPath();
        // 矩形无圆角
        ctx.rect(
          virutalPos.x,
          virutalPos.y,
          virtualRect.width,
          virtualRect.height,
        );
        ctx.closePath();
      }
      // 背景色// 背景色
      ctx.fillStyle = this.backgroundColor;
      if (this.backgroundOpacity >= 0) {
        ctx.globalAlpha = this.backgroundOpacity;
      }
      ctx.fill();
      ctx.restore();
    }
    if (this.textBaseline && this.textAlign) {
      drawTextMultiLine(
        ctx,
        this.ellipsisStr,
        startPoint.x,
        startPoint.y,
        this.color,
        this.font,
        this.textAlign,
        this.textBaseline,
        this.textBorder,
        false,
        this.lineHeight,
      );
    } else {
      drawTextMultiLineVerticalMiddle(
        ctx,
        this.ellipsisStr,
        startPoint.x,
        startPoint.y,
        this.color,
        this.font,
        this.textBorder,
        false,
        this.lineHeight,
      );
    }
    ctx.restore();
  }
  public getAlignPos() {
    return { x: this.posX, y: this.posY };
  }

  /**
   * 平行于某条直线
   * @param pointInLine
   * @param direction
   * @param distanceByTextHeight
   * @param upOrDown 文字在直线下方或上方
   */
  parallelLine(pointInLine: PrimitivePoint, direction: PrimitivePoint, distanceByTextHeight: string | number = '50%', upOrDown = null) {
    if (this.needCalculate) {
      this.calculateSize();
    }

    let offset = 0;
    if (isPercent(distanceByTextHeight)) {
      // 相对直线矩形是百分比
      offset = convertPercent(this.size.height, distanceByTextHeight);
    } else if (isNum(distanceByTextHeight)) {
      // 相对直线矩形是数字
      offset = convertToNum(distanceByTextHeight);
    }
    // 直线方向
    let vector = direction;
    // 水平正方向
    const horizontalVector = { x: 1, y: 0 };
    if (checkPoint(direction)) {
      const mod = getVectorMod(direction);
      if (mod == 0) {
        // 直线没有长度，点向量，方向不确定，设置为水平方向
        vector = horizontalVector;
      }
    } else {
      vector = horizontalVector;
    }

    // 计算和水平的夹角
    const angle = getVectorRealAngle(vector, horizontalVector);
    let textAngle = angle;
    if (textAngle > Math.PI / 2 && textAngle < Math.PI * 3 / 2) {
      textAngle = textAngle + Math.PI;
    }
    let textCenter = pointInLine;
    if (offset !== 0) {
      // 向下的向量，屏幕向下为正方向
      const downVector = { x: 0, y: 1 };
      const { start, end } = getPerpendicularLine(vector, pointInLine, offset);
      textCenter = end;
      const perpendicularVector = vectorSub(pointInLine, end);

      if (upOrDown == 'down' || upOrDown == 'up') {
        const downAngle = getVectorAngle(perpendicularVector, downVector);
        if (upOrDown == 'down' && downAngle < Math.PI / 2) {
          textCenter = start;
        }
      }
    }
    this.setAngle(textAngle);
    this.setPosition(textCenter.x, textCenter.y, 'center', 'middle', null); // TODO: 确认offset传什么
  }
  public onClick() {
    this.clickCallback?.({ data: this.additionalData });
  }
}


export class RotateTextRenderLocalElement extends BasicRenderItem {
  textRender: RotateTextRender;
  constructor(textRender: RotateTextRender) {
    super();
    this.textRender = textRender;
  }
  getRect() {
    return this.textRender.getRect();
  }
  draw(ctx) {
    this.textRender.draw(ctx);
  }
}
