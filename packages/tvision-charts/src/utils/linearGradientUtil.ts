import { checkPoint, getNumberFromPixel, hex2Rgba, isNum, isPercent, isPX, percentToFloat } from './commonUtil';
import { Matrix, pointMultiplyMatrix } from './matrixUtil';

interface ColorStop {
  offset: number;
  color: string;
}
export interface LinearGradientData {
  xOffset: number | string,
  yOffset: number | string;
  colorStops?: Array<ColorStop>;
}

export function buildLinearGradient(
  ctx: CanvasRenderingContext2D,
  data: LinearGradientData,
  x: number,
  y: number,
  defaultColor: string,
  matrix = new Matrix(),
  rect?: { width?: number; height?: number },
) {
  let gradient = null;

  // 解析单个偏移值，支持数字、像素(px)和百分比(%)（对齐 v2 e7ab2568）
  const parseOffset = (offset: number | string, totalSize: number): number => {
    if (isNum(offset)) {
      return offset as number;
    }
    if (isPX(offset)) {
      return getNumberFromPixel(offset, 0);
    }
    if (isPercent(offset)) {
      const ratio = percentToFloat(offset);
      return isNum(ratio) ? ratio * totalSize : 0;
    }
    return 0;
  };

  // 获取渐变的宽度和高度（用于百分比计算）
  const gradientWidth = rect?.width || 0;
  const gradientHeight = rect?.height || 0;

  const getPos = (xOffset: number | string, yOffset: number | string) => {
    const parsedX = parseOffset(xOffset, gradientWidth);
    const parsedY = parseOffset(yOffset, gradientHeight);

    // 如果是数字或已解析的值，直接返回
    if (isNum(parsedX) && isNum(parsedY)) {
      return { x: parsedX, y: parsedY };
    }

    return pointMultiplyMatrix({ x: parsedX, y: parsedY }, matrix);
  };
  const p = getPos(data.xOffset, data.yOffset);

  if (checkPoint(p)) {
    const width = p.x;
    const height = p.y;
    const x1 = x + width;
    const y1 = y + height;
    gradient = ctx.createLinearGradient(x, y, x1, y1);
    const targetColor = '#ffffff';
    const colorStops = [
      { offset: 0, color: defaultColor },
      { offset: 1, color: hex2Rgba(targetColor, 0.2) },
    ];
    for (let i = 0; i < 2 && data?.colorStops?.length > 0; i++) {
      const cStop = data?.colorStops[i];
      if (isNum(cStop?.offset)) {
        colorStops[i].offset = cStop.offset;
      }
      if (cStop?.color) {
        colorStops[i].color = cStop.color;
      }
    }

    for (let i = 2; i < data?.colorStops?.length; i++) {
      const cStop = data?.colorStops[i];
      if (isNum(cStop?.offset)) {
        colorStops.push({
          offset: cStop.offset,
          color: cStop?.color || hex2Rgba(targetColor, 0),
        });
      }
    }

    colorStops.forEach((item) => {
      gradient.addColorStop(item.offset, item.color);
    });
  }
  return gradient;
}
