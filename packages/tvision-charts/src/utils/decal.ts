import Rect from '../interface/Rect';
import { getPointsFromRect, getRectCenter } from './commonUtil';
import { buildPath, calculateRect } from './drawUtil';
import { getRotate, getTranslateMatrix, matrixMultiply, pointMultiplyMatrix } from './matrixUtil';

export function getUrlFromDecal(str: string): string | undefined {
  const head = 'image://';
  const index = str?.indexOf?.(head);
  if (index >= 0) {
    const s = str.substring(index + head.length);
    return s;
  }
  return;
}

/**
 * 矩形分隔带
 * @param rect
 * @param dashArrayX
 * @param dashArrayY
 * @returns
 */
export function splitGridRect(
  rect: Rect,
  dashArrayX: number[],
  dashArrayY: number[],
) {
  let w = 0;
  let h = 0;
  // y轴方向
  dashArrayY?.forEach?.((v) => {
    if (v > 0) {
      h = h + v;
    }
  });
  // x轴方向
  dashArrayX?.forEach?.((v) => {
    if (v > 0) {
      w = w + v;
    }
  });
  const arrays: Rect[][] = [];
  if (w > 0 && h > 0) {
    const wc = Math.ceil(rect.width / w);
    const hc = Math.ceil(rect.height / h);
    let nextY = rect.y;
    for (let i = 0; i < hc; i++) {
      let nextX = rect.x;
      // eslint-disable-next-line no-loop-func
      dashArrayY.forEach((height, hIndex) => {
        let row = [];
        if (!isNotPaint(hIndex)) {
          for (let j = 0; j < wc; j++) {
            // 处理第j列
            row = row.concat(splitToRect(nextX, nextY, height, dashArrayX));
            nextX = nextX + w;
          }
        }
        nextY = nextY + height;
        if (row.length > 0) {
          arrays.push(row);
        }
      });
    }
  }
  return arrays;
}

/**
 * 棋盘方格中不需要填充的部分
 * @param index
 * @returns
 */
function isNotPaint(index) {
  return index % 2 === 1;
}
/**
 * 水平方向分割成一系列的方格
 * @param x
 * @param y
 * @param height
 * @param dashArrayX
 * @returns
 */
function splitToRect(x, y, height, dashArrayX: number[]) {
  let nextX = x;
  const result = [];
  dashArrayX?.forEach((width, index) => {
    if (width > 0) {
      if (!isNotPaint(index)) {
        result.push({
          x: nextX,
          y,
          width,
          height,
        });
      }
      // 下个矩形的x起点
      nextX = nextX + width;
    }
  });
  return result;
}

/**
 * 绘制贴花
 * @param ctx
 * @param rect
 * @param dashArrayX
 * @param dashArrayY
 * @param render
 */
export function drawDecal(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  dashArrayX: number[],
  dashArrayY: number[],
  render: (ctx: CanvasRenderingContext2D, rect: Rect) => void,
) {
  const grid: Rect[][] = splitGridRect(rect, dashArrayX, dashArrayY);
  grid?.forEach?.((array) => {
    array?.forEach?.((rectangle) => {
      render(ctx, rectangle);
    });
  });
}

export interface DecalProps {
  symbol: string; // 贴花形状
  dashArrayX?: number | number[]; // x轴水平方向的分隔参数
  dashArrayY?: number | number[]; // y轴方向的分隔参数
  rotation?: number; // 旋转的角度
}

export class Decal {
  dashArrayX: number[] = [5, 5];
  dashArrayY: number[] = [5, 5];
  symbol: string;
  rotation = 0;
  color: string;
  isValid() {
    // 支持circle，rect，triangle这三种形状
    return ['circle', 'rect', 'triangle'].indexOf(this.symbol) >= 0;
  }
  init(props: DecalProps) {
    if (!props) {
      return;
    }
    this.setSymbol(props.symbol);
    this.setDashArrayX(props.dashArrayX);
    this.setDashArrayY(props.dashArrayY);
    this.setRotation(props.rotation);
  }
  /**
   * 设置填充色
   * @param color
   */
  setColor(color) {
    this.color = color;
  }
  /**
   * 设置x轴方向的分隔参数
   * @param array
   * @returns
   */
  setDashArrayX(array) {
    if (!array) {
      return;
    }
    let newArray: number[];
    if (Array.isArray(array)) {
      newArray = array;
    } else {
      newArray = [array, array];
    }
    this.dashArrayX = newArray;
  }
  /**
   * 设置y轴方向的分隔参数
   * @param array
   * @returns
   */
  setDashArrayY(array: number | number[]) {
    if (!array) {
      return;
    }
    let newArray: number[];
    if (Array.isArray(array)) {
      newArray = array;
    } else {
      newArray = [array, array];
    }
    this.dashArrayY = newArray;;
  }
  /**
   * 设置填充图形
   * @param symbol
   */
  setSymbol(symbol: string) {
    this.symbol = symbol;
  }
  /**
   * 设置选装角度
   * @param rotate
   */
  setRotation(rotate = 0) {
    this.rotation = rotate;
  }
  /**
   * 填充矩形
   * @param ctx
   * @param rect
   */
  fillRect(ctx, rect) {
    ctx.save();
    const points = getPointsFromRect(rect);
    const center = getRectCenter(rect);
    // 中心平移回0点
    const trans = getTranslateMatrix(-center.x, -center.y);
    // 矩形旋转
    const r = getRotate(this.rotation);
    // 从0点平移到原来的位置
    const t =  getTranslateMatrix(center.x, center.y);
    const m = matrixMultiply(t, r, trans);
    // 绕rect中心旋转后的rect上的四个点，此时
    const newPoints = points.map((p) => {
      const p1 = pointMultiplyMatrix(p, m);
      return p1;
    });
    // 重新计算包围矩形，用来填充图形
    const newRect = calculateRect(newPoints);
    // 变换画布，抵消掉旋转变换
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate(-this.rotation);
    ctx.translate(-center.x, -center.y);
    ctx.save();
    // 裁剪
    buildPath(ctx, newPoints, false, true);
    ctx.clip();
    drawDecal(
      ctx,
      newRect,
      this.dashArrayX,
      this.dashArrayY,
      (ctx, rectangle) => {
        this.drawForSymbol(ctx, rectangle);
      },
    );
    ctx.restore();
    ctx.restore();
  }
  /**
   * 用矩形填充
   * @param ctx
   * @param rectangle
   */
  private drawForRect(ctx: CanvasRenderingContext2D, rectangle: Rect) {
    ctx.save();
    buildPath(ctx, getPointsFromRect(rectangle), false, true);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
  /**
   * 用三角形填充
   * @param ctx
   * @param rectangle
   */
  private drawForTriangle(ctx: CanvasRenderingContext2D, rectangle: Rect) {
    const topPoint = { x: rectangle.x + rectangle.width / 2, y: rectangle.y };
    const leftPoint = { x: rectangle.x, y: rectangle.y + rectangle.height };
    const rightPoint = { x: rectangle.x + rectangle.width, y: rectangle.y + rectangle.height };
    const points = [topPoint, leftPoint, rightPoint];
    ctx.save();
    buildPath(ctx, points, false, true);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
  /**
   * 用圆形填充
   * @param ctx
   * @param rectangle
   */
  private drawForCircle(ctx: CanvasRenderingContext2D, rectangle: Rect) {
    const radius = Math.min(rectangle.width, rectangle.height) / 2;
    const center = getRectCenter(rectangle);
    ctx.save();
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
  /**
   * 用几何图形填充
   * @param ctx
   * @param rectangle
   */
  private drawForSymbol(ctx: CanvasRenderingContext2D, rectangle: Rect) {
    if (this.symbol === 'rect') {
      this.drawForRect(ctx, rectangle);
    } else if (this.symbol === 'circle') {
      this.drawForCircle(ctx, rectangle);
    } else if (this.symbol === 'triangle') {
      this.drawForTriangle(ctx, rectangle);
    }
  }
}
