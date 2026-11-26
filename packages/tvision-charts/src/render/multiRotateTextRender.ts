import PrimitivePoint from '../interface/PrimitivePoint';
import Rect from '../interface/Rect';
import { Paddings } from '../interface/paddings';
import { TextStyle, buildFontProperty } from '../utils/FontProperty';
import { convertToNum, equal, getPointFromRect, quicklyForEach } from '../utils/commonUtil';
import {
  calculatePosition,
  calculateRect,
  calculateRectLeftTopPosition,
  drawTextMultiLineVerticalMiddle,
  getTextSize,
  rectAddPaddings,
  roundRectPath,
  setPaddingsIfNotEqual,
  validateRect,
} from '../utils/drawUtil';
import { getRotate, getTranslateMatrix, matrixMultiply, pointMultiplyMatrix } from '../utils/matrixUtil';
/**
 * 文本渲染单元
 */
export interface MultiRotateTextRenderPropsBasicType {
  // 文本
  text: string;
  // 文本样式
  textStyle: TextStyle,
  // 文件字体
  font?: string;
  // 文本颜色
  color?: string;
  // 背景
  background?: {
    // 背景颜色
    color?: string;
    // 背景透明度
    opacity?: number;
  };
}

/**
 * 文本渲染单元二维数组
 */
export type MultiRotateTextRenderPropsBasicArrays = MultiRotateTextRenderPropsBasicType[][];

interface Size {
  width: number;
  height: number;
}

export interface MultiRotateTextRenderDataPropsBasicType {
  renderProps: MultiRotateTextRenderPropsBasicType;
  // 用户数据,用于formatter函数
  userData?: any;
};

// 将用户配置数据补充成标准渲染单元
export function normalUserParam(param: any): MultiRotateTextRenderDataPropsBasicType[][] {
  const emptyStyle = undefined;
  if (typeof param === 'string') {
    // 单元是个string，设置默认样式
    return [
      [{ renderProps: { text: param, textStyle: emptyStyle }, userData: param }],
    ];
  }
  if (typeof param === 'number') {
    // 单元是数字，转成字符串，设置默认样式
    return [
      [{ renderProps: { text: [param, ''].join(''), textStyle: emptyStyle }, userData: param }],
    ];
  }
  if (param instanceof Array) {
    return param.map((item): MultiRotateTextRenderDataPropsBasicType[] => {
      if (typeof item === 'string') {
        return [{
          renderProps: { text: item, textStyle: emptyStyle },
          userData: item,
        }];
      }

      if (typeof item === 'number') {
        return [{
          renderProps: { text: [item, ''].join(''), textStyle: emptyStyle },
          userData: item,
        }];
      }

      if (item instanceof Array) {
        return item.map((ele): MultiRotateTextRenderDataPropsBasicType => {
          if (typeof ele === 'string') {
            return {
              renderProps: { text: ele, textStyle: emptyStyle },
              userData: ele,
            };
          }
          if (typeof ele === 'number') {
            return {
              renderProps: { text: [ele, ''].join(''), textStyle: emptyStyle },
              userData: ele,
            };
          }
          return {
            renderProps: ele,
            userData: ele,
          };
        });
      }
      return [{
        renderProps: item,
        userData: item,
      }];
    });
  }
};

type InnerType = MultiRotateTextRenderDataPropsBasicType;
function getRenderProps(param: InnerType) {
  // 提取text渲染所用的数据，其他的数据丢掉
  return param?.renderProps;
}
function getRenderPropsFromArray(param: InnerType) {
  // 提取text渲染所用的数据，其他的数据丢掉
  if (param instanceof Array) {
    return param.map(item => getRenderProps(item));
  }
}
export function filterMultiRotateTextRenderProps(param: (InnerType[][] | InnerType[] | InnerType)) {
  // 提取text渲染所用的数据，其他的数据丢掉
  if (param instanceof Array) {
    return param.map((ele) => {
      if (ele instanceof Array) {
        return getRenderPropsFromArray(ele as any);
      }
      return getRenderProps(ele as any);
    });
  }
  return getRenderProps(param);
}

/**
 * 计算一行渲染元的尺寸数组
 * @param ts
 * @returns
 */
function getOneLineTextSizeMap(ts: MultiRotateTextRenderPropsBasicType[]) {
  return ts?.map?.((item: MultiRotateTextRenderPropsBasicType) => {
    let font = item.font;
    const fontProps = buildFontProperty(font);
    fontProps.setMap(item.textStyle);
    font = fontProps.toString();
    const size = getTextSize(item.text, font, true);
    return { textConfig: item, size, font };
  });
}

/**
 * 计算多行渲染单元的尺寸二维数组
 * @param tss
 * @returns
 */
export function getMultiLineTextSizeMap(tss: MultiRotateTextRenderPropsBasicArrays) {
  return tss?.map?.((ts) => {
    const result = getOneLineTextSizeMap(ts);
    return result;
  });
}

/**
 *计算多行渲染单元最终尺寸
 * @param param
 * @returns
 */
export function getSizeFromMultiLineTextSizeMap(param: {
  textConfig: MultiRotateTextRenderPropsBasicType,
  size: { width: number; height: number; }
}[][]) {
  let maxHeight = 0;
  let maxWidth = 0;
  quicklyForEach(param, (row) => {
    // 处理每一行
    let width = 0;
    let mHeight = 0;
    quicklyForEach(row, (item) => {
      // 处理每行里的每个元素
      if (mHeight < item.size.height) {
        // 高度为子元素最大高度
        mHeight = item.size.height;
      }
      // 宽度为子元素宽度之和
      width = width + convertToNum(item.size.width, 0);
    });
    if (width > maxWidth) {
      // 最终宽度为所有行的最大宽度
      maxWidth = width;
    }
    // 最终高度为每行高度之和
    maxHeight = maxHeight + mHeight;
  });
  return {
    width: maxWidth,
    height: maxHeight,
  };
}

/**
 * 绘制多行文本渲染单元
 * @param ctx
 * @param param
 * @param allSize
 * @param p
 * @param horizontalAlign
 */
export function drawMultiLineText(ctx: CanvasRenderingContext2D, param: {
  textConfig: MultiRotateTextRenderPropsBasicType,
  size: Size,
}[][], allSize: Size, p: PrimitivePoint, horizontalAlign = 'left') {
  let y = p.y;


  quicklyForEach(param, (row: Array<{
    textConfig: MultiRotateTextRenderPropsBasicType,
    size: Size
  }>) => {
    let maxHeight = 0;
    let rowWidth = 0;
    quicklyForEach(row, (item: {
      textConfig: MultiRotateTextRenderPropsBasicType,
      size: Size
    }) => {
      if (maxHeight < item.size.height) {
        // 一行的高度为子元素的最大高度
        maxHeight = item.size.height;
      }
      // 一行的宽度为子元素宽度之和
      rowWidth = rowWidth + item.size.width;
    });
    if (maxHeight > 0) {
      // 高度大于0则绘制
      // 整行所需尺寸
      const tempRect: Rect = {
        x: p.x,
        y,
        width: allSize.width,
        height: maxHeight,
      };

      const startPoint = calculatePosition(
        tempRect,
        { width: rowWidth, height: maxHeight },
        { horizontal: horizontalAlign, vertical: 'middle' },
      );
      let rect = {
        x: startPoint.x,
        y,
        width: rowWidth,
        height: maxHeight,
      };

      quicklyForEach(row, (item: {
        textConfig: MultiRotateTextRenderPropsBasicType,
        size: Size
      }) => {
        // 处理一行里的每个渲染单元
        const width = convertToNum(item?.size?.width, 0);
        const align = { horizontal: 'left', vertical: 'middle' };
        const newRect = { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        const pos = calculatePosition(newRect, item.size, align, align);
        let font = item.textConfig.font;

        const fontPro = buildFontProperty(font);
        fontPro.setMap(item.textConfig.textStyle);
        font = fontPro.toString();
        const fontColor = item.textConfig.color || item.textConfig.textStyle?.color;
        drawTextMultiLineVerticalMiddle(
          ctx,
          item.textConfig.text,
          pos.x,
          pos.y,
          fontColor,
          font,
          undefined,
          true,
        );
        // 一行中剩余的rect
        rect = {
          x: rect.x + width,
          y: rect.y,
          width: rect.width - width,
          height: rect.height,
        };
      });
      // 换行
      y = y + maxHeight;
    }
  });
}

/**
 * 多行旋转文本渲染
 */
export default class MultiRotateTextRender {
  public x = 0;
  public y = 0;
  public posX = 0;
  public posY = 0;
  public vertical;
  // 水平方向对齐方式
  public horizontal;
  // 切屑角度
  public angle = 0;
  // 是否重新计算
  public needCalculate = true;
  // 所占用矩形区域
  public rect;
  // 所占用尺寸
  public size: Size;
  public textSize: Size;
  public textSizeMap: { textConfig: MultiRotateTextRenderPropsBasicType, size: Size, font: string; }[][];
  // 是否可见
  public visible: boolean = true;
  // 多行文本渲染单元
  public text: MultiRotateTextRenderPropsBasicType[][];
  // 背景色
  public backgroundColor;
  // 边框色
  public borderColor;
  // 边框圆角
  public borderRadius;
  // paddingså
  public paddings: Paddings = { paddingLeft: 4, paddingRight: 4, paddingTop: 0, paddingBottom: 0 };
  // 额外数据
  public additionalData: any;
  /** 文字描边 */
  public textBorder = null;
  public textAlign: 'left' | 'right' | 'middle' = 'middle';
  // 点击回调
  public clickCallback;
  public constructor(textParam: MultiRotateTextRenderPropsBasicType[][] | undefined = undefined) {
    this.text = textParam;
  }
  public setAngle(angle) {
    if (this.angle !== angle) {
      // 旋转角度变化，需要重新计算
      this.angle = angle;
      this.needCalculate = true;
      if (!equal(this.posX, null) && !equal(this.posY, null)) {
        this.setPosition(this.posX, this.posY, this.horizontal, this.vertical);
      }
    }
  }
  /**
   * 设置背景色
   * @param backgroundColor
   */
  public setBackgroundColor(backgroundColor) {
    this.backgroundColor = backgroundColor;
  }
  /**
   * 设置边框色
   * @param borderColor
   */
  public setBorderColor(borderColor) {
    this.borderColor =  borderColor;
  }
  public setText(text: MultiRotateTextRenderPropsBasicType[][]) {
    if (this.text !== text) {
      this.text = text;
      this.needCalculate = true;
    }
  }
  public getText() {
    return this.text;
  }
  /**
   * 修改可见性
   * @param flag
   */
  public setVisible(flag) {
    this.visible = flag;
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    return this.visible;
  }

  /**
   * 计算所需尺寸
   */
  public calculateSize() {
    this.needCalculate = false;
    const textSizeMap = getMultiLineTextSizeMap(this.text);
    this.textSizeMap = textSizeMap;
    const textSize = getSizeFromMultiLineTextSizeMap(textSizeMap);
    this.textSize = textSize;
    // 假设矩形左上角在坐标(0,0)
    const rect = { x: 0, y: 0, width: textSize.width, height: textSize.height };
    let newRect = rectAddPaddings(rect, this.paddings);

    if (this.angle !== 0 && validateRect(newRect)) {
      // 获取矩形四个角所在的点
      const oldRectPoints = getPointFromRect(newRect);
      const translate = getTranslateMatrix(-newRect.width / 2, -newRect.height / 2);
      const rotate = getRotate(this.angle);
      const m = matrixMultiply(translate, rotate);
      // 对四个顶点进行旋转
      const points = oldRectPoints.map(p => pointMultiplyMatrix(p, m));
      // 计算包围矩形
      newRect = calculateRect(points);
    }
    this.size = { width: newRect.width, height: newRect.height } as Size;
  }
  public calculate() {
    return this.calculateSize();
  }
  /**
   * 设置位置
   * @param x
   * @param y
   * @param horizontal
   * @param vertical
   * @returns
   */
  public setPosition(x, y, horizontal: any = undefined, vertical: any = undefined) {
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
    const pos = calculateRectLeftTopPosition(this.size, x, y, horizontal, vertical);
    this.x = pos.x;
    this.y = pos.y;
  }
  /**
   * 设置padding
   * @param paddingMap
   */
  public setPaddingByMap(paddingMap) {
    const tempPaddings = setPaddingsIfNotEqual(this.paddings, paddingMap);
    if (tempPaddings !== this.paddings) {
      this.paddings = tempPaddings;
      this.needCalculate = true;
    }
  }
  /**
   * 设置边框圆角
   * @param borderRadius
   */
  public setBorderRadius(borderRadius: number) {
    this.borderRadius = convertToNum(borderRadius);
  }
  /**
   * 获取所在矩形
   * @returns
   */
  public getRect() {
    const size: Size = this.getSize();
    return { x: this.x, y: this.y, width: size.width, height: size.height };
  }
  /**
   * 获取尺寸
   * @returns
   */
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
  public offsetMove = function (x: number, y: number) {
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
  public getAdditionalData() {
    return this.additionalData;
  }
  public setTextAlign(textAlign: CanvasTextAlign) {
    switch (textAlign) {
      case 'left':
      case 'start':
        this.textAlign = 'left';
        break;
      case 'right':
      case 'end':
        this.textAlign = 'right';
        break;
      default:
        this.textAlign = 'middle';
        break;
    }
  }
  public getTextAlign() {
    return this.textAlign;
  }

  public draw(ctx: CanvasRenderingContext2D) {
    if (!this.visible) {
      return;
    }
    if (!this.textSizeMap) {
      return;
    }
    // size包括了paddings， textSize不包含paddings
    // const size: Size = this.getSize();
    const textSize = this.textSize;
    // 假设绘制区域的左上角在坐标(0,0)
    const virtualPos: PrimitivePoint = { x: 0, y: 0 };
    // 增加padding
    const virtualRect = rectAddPaddings(
      { x: virtualPos.x, y: virtualPos.y, width: textSize.width, height: textSize.height },
      this.paddings,
    );
    const size = this.getSize();

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.translate(size.width / 2, size.height / 2);
    ctx.rotate(this.angle);

    ctx.translate(-virtualRect.width / 2, -virtualRect.height / 2);
    const startPoint =  {
      x: virtualPos.x + this.paddings.paddingLeft,
      y: virtualPos.y + this.paddings.paddingTop,
    };
    if (this.backgroundColor || this.borderColor) {
      ctx.save();
      if (this.borderRadius > 0) {
        // 矩形圆角
        roundRectPath(
          ctx,
          virtualPos.x,
          virtualPos.y,
          virtualRect.width,
          virtualRect.height,
          this.borderRadius,
        );
      } else {
        // 矩形无圆角
        ctx.beginPath();
        ctx.rect(
          virtualPos.x,
          virtualPos.y,
          virtualRect.width,
          virtualRect.height,
        );
        ctx.closePath();
      }
      if (this.backgroundColor) {
        // 背景色
        ctx.fillStyle = this.backgroundColor;
        ctx.fill();
      }

      if (this.borderColor) {
        // 绘制边框
        ctx.strokeStyle = this.borderColor;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawMultiLineText(ctx, this.textSizeMap, textSize, startPoint, this.textAlign);
    ctx.restore();
  }

  // 设置click回调
  public setOnClick(callback) {
    this.clickCallback = callback;
  }

  // 调用用户设置回调
  public onClick() {
    this.clickCallback?.({ data: this.additionalData });
  }
}
