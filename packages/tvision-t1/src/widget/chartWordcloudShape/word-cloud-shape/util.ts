import type {
  CloudWordType,
  GeometricMaskShape,
  IPointLike,
  LayoutConfigType,
  SegmentationOutputType,
  TextShapeMask,
} from './interface';

export const memoize = <T extends (...args: any) => any>(func: T) => {
  let lastArgs: any[] = [];
  let lastResult: any = null;

  return ((...args: any[]) => {
    if (lastArgs.length > 0 && args.every((val, i) => val === lastArgs[i])) {
      return lastResult;
    }

    lastArgs = args;
    lastResult = (func as any)(...args);

    return lastResult;
  }) as T;
};

export const clamp = function (input: number, min: number, max: number): number {
  if (input < min) {
    return min;
  }
  if (input > max) {
    return max;
  }
  return input;
};

export function clamper(a: number, b: number): (x: number) => number {
  let t;
  if (a > b) {
    t = a;
    a = b;
    b = t;
  }
  return (x: number) => Math.max(a, Math.min(b, x));
}

export function interpolateDate(a: Date, b: Date) {
  const aVal = a.valueOf();
  const bVal = b.valueOf();

  const d = new Date();
  return (t: number) => {
    d.setTime(aVal * (1 - t) + bVal * t);
    return d;
  };
}

export function interpolateNumber(a: number, b: number): (x: number) => number {
  return (t: number) => a * (1 - t) + b * t;
}

export function interpolateNumberRound(a: number, b: number): (x: number) => number {
  return function (t) {
    return Math.round(a * (1 - t) + b * t);
  };
}

export const isNil = (value: any): value is null | undefined => value === null || value === undefined;

export const isValid = <T>(value: T): value is NonNullable<T> => value !== null && value !== undefined;

export function range(start: number, stop?: number, step?: number): number[] {
  if (!isValid(stop)) {
    stop = start;
    start = 0;
  }
  if (!isValid(step)) {
    step = 1;
  }

  let i = -1;
  const n = Math.max(0, Math.ceil((stop - start) / step)) | 0;
  const range = new Array(n);

  i += 1;
  while (i < n) {
    range[i] = start + i * step;
    i += 1;
  }

  return range;
}

function ascending(a: number, b: number) {
  return a < b ? -1 : a > b ? 1 : a >= b ? 0 : NaN;
}

/**
 * 通过二分法，查找数组a中大于数值x的第一个元素的序号
 * @param a
 * @param x
 * @param lo
 * @param hi
 * @returns
 */
export function bisect(a: number[], x: number, lo = 0, hi?: number) {
  if (isNil(hi)) {
    hi = a.length;
  }
  while (lo < (hi as number)) {
    const mid: number = (lo + (hi as number)) >>> 1;
    if (ascending(a[mid], x) > 0) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

export const isNumber = (value: any, fuzzy = false): value is number => {
  const type = typeof value;
  if (fuzzy) {
    return type === 'number';
  }
  return type === 'number' || isType(value, 'Number');
};

export const isArray = (value: any): value is Array<any> =>
  Array.isArray ? Array.isArray(value) : isType(value, 'Array');

export const isValidUrl = (value: string) => {
  // TODO: 匹配其他形式的 url
  const exp = /^(http(s)?:\/\/)\w+[^\s]+(\.[^\s]+){1,}$/;
  const urlPattern = new RegExp(exp);
  return urlPattern.test(value);
};

export const isBase64 = (value: string): boolean => {
  const exp = /^data:image\/(?:gif|png|jpeg|bmp|webp|svg\+xml)(?:;charset=utf-8)?;base64,(?:[A-Za-z0-9]|[+/])+={0,2}/g;
  const urlPattern = new RegExp(exp);
  return urlPattern.test(value);
};

export function isFunction(value: unknown): value is Function {
  return typeof value === 'function';
}

const isType = (value: any, type: string): boolean => Object.prototype.toString.call(value) === `[object ${type}]`;

export const isString = (value: any, fuzzy = false): value is string => {
  const type = typeof value;
  if (fuzzy) {
    return type === 'string';
  }

  return type === 'string' || isType(value, 'String');
};

export function toNumber(a: any) {
  return Number(a);
}

/**
 * 获取数组中的最大值
 * @param arr 数组
 * @param compareFn 比较函数，返回正数表示 a > b，返回负数表示 a < b，返回 0 表示相等
 * @returns
 */
export const maxInArray = <T>(arr: T[], compareFn?: (a: T, b: T) => number): T | undefined => {
  if (arr.length === 0) {
    return undefined;
  }
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    const value = arr[i];
    if (compareFn?.(value, max) ?? (value as unknown as number) - (max as unknown as number) > 0) {
      max = value;
    }
  }
  return max;
};

/**
 * degree -> radian
 * @param degree
 * @returns radian
 */
export function degreeToRadian(degree: number) {
  return degree * (Math.PI / 180);
}

export interface ICreateCanvasParams {
  id?: string;
  width?: number;
  height?: number;
  dpr?: number;
}

export function createCanvas(params: ICreateCanvasParams) {
  const canvas = document.createElement('canvas');
  params.id && (canvas.id = params.id ?? `canvas_id_${Math.random()}`);
  // 默认dpr
  const dpr = params.dpr ?? window.devicePixelRatio;
  if (params.width && params.height) {
    canvas.style.width = `${params.width}px`;
    canvas.style.height = `${params.height}px`;
    canvas.width = params.width * dpr;
    canvas.height = params.height * dpr;
  }
  return canvas;
}

export const generateIsEmptyPixel = (backgroundColor?: string) => {
  if (!backgroundColor || backgroundColor === '#fff') {
    return (imageData: ImageData, y: number, x: number) => {
      const { width } = imageData;
      return (
        imageData.data[y * width * 4 + x * 4 + 3] === 0
        || (imageData.data[y * width * 4 + x * 4 + 0] === 255
          && imageData.data[y * width * 4 + x * 4 + 1] === 255
          && imageData.data[y * width * 4 + x * 4 + 2] === 255)
      );
    };
  }

  /* Determine bgPixel by creating
      another canvas and fill the specified background color. */
  // eslint-disable-next-line no-undef
  const bctx = createCanvas({ width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });

  if (!bctx) {
    throw new Error('DASHBOARD word-cloud-shape generateIsEmptyPixel bctx is undefined');
  }

  bctx.fillStyle = backgroundColor;
  bctx.fillRect(0, 0, 1, 1);
  const bgPixel = bctx.getImageData(0, 0, 1, 1).data;

  return (imageData: ImageData, y: number, x: number) => {
    const { width } = imageData;

    return [0, 1, 2, 3].every((i) => imageData.data[(y * width + x) * 4 + i] === bgPixel[i]);
  };
};

const drawTextMask = (shape: TextShapeMask, width: number, height: number, ctx: CanvasRenderingContext2D) => {
  const {
    fontFamily = 'sans-serif',
    fontWeight = 'normal',
    fontStyle = 'normal',
    fontVariant = 'normal',
    fill,
    text,
    hollow,
  } = shape;

  let baseFontSize = 12;

  ctx.font = `${fontStyle} ${fontVariant} ${fontWeight} ${baseFontSize}px ${fontFamily}`;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill ?? 'black';
  const textMetrics = ctx.measureText(text);
  /** 斜体计算字体宽度存在不准的情况，暂时通过方法来解决 */
  const scale = fontStyle !== 'normal' ? 1.1 : 1;
  const actualWidth = isValid(textMetrics.actualBoundingBoxRight) && isValid(textMetrics.actualBoundingBoxLeft)
      ? Math.ceil(scale * (Math.abs(textMetrics.actualBoundingBoxRight) + Math.abs(textMetrics.actualBoundingBoxLeft)))
      : 0;
  const textWidth = Math.max(Math.ceil(textMetrics.width), actualWidth, baseFontSize);

  if (hollow) {
    ctx.globalCompositeOperation = 'xor';
  }
  if (textWidth > width) {
    const scale = Math.min(width / textWidth, height / baseFontSize);
    ctx.fillText(text, width / 2, height / 2);
    ctx.scale(scale, scale);
  } else {
    baseFontSize = Math.floor((baseFontSize * width) / textWidth);
    baseFontSize = Math.min(baseFontSize, height);

    ctx.font = `${fontStyle} ${fontVariant} ${fontWeight} ${baseFontSize}px ${fontFamily}`;
    ctx.fillText(text, Math.floor(width / 2), Math.floor(height / 2));
  }
};

type ShapeFunction = {
  [key: string]: () => (theta: number) => number;
};

export const shapes: ShapeFunction = {
  triangleForward,
  triangleUpright: triangle,
  triangle, // 三角形
  diamond, // 菱形
  square, // 方形
  star, // 星形
  cardioid, // 心形
  circle, // 圆形
  pentagon, // 五角形
};

function diamond() {
  return function (theta: number) {
    const thetaPrime = theta % ((2 * Math.PI) / 4);
    return 1 / (Math.cos(thetaPrime) + Math.sin(thetaPrime));
  };
}
function star() {
  return function (theta: number) {
    const thetaPrime = (theta + 0.955) % ((2 * Math.PI) / 10);
    if (((theta + 0.955) % ((2 * Math.PI) / 5)) - (2 * Math.PI) / 10 >= 0) {
      return 1 / (Math.cos((2 * Math.PI) / 10 - thetaPrime) + 3.07768 * Math.sin((2 * Math.PI) / 10 - thetaPrime));
    }
    return 1 / (Math.cos(thetaPrime) + 3.07768 * Math.sin(thetaPrime));
  };
}
function square() {
  return function (theta: number) {
    return Math.min(1 / Math.abs(Math.cos(theta)), 1 / Math.abs(Math.sin(theta)));
  };
}

function triangle() {
  return function (theta: number) {
    const thetaPrime = (theta + (Math.PI * 3) / 2) % ((2 * Math.PI) / 3);
    return 1 / (Math.cos(thetaPrime) + Math.sqrt(3) * Math.sin(thetaPrime));
  };
}
function triangleForward() {
  return function (theta: number) {
    const thetaPrime = theta % ((2 * Math.PI) / 3);
    return 1 / (Math.cos(thetaPrime) + Math.sqrt(3) * Math.sin(thetaPrime));
  };
}
function cardioid() {
  return function (theta: number) {
    return 1 + Math.sin(theta);
  };
}
function circle() {
  return function () {
    return 1;
  };
}

function pentagon() {
  return function (theta: number) {
    const thetaPrime = (theta + 0.955) % ((2 * Math.PI) / 5);
    return 1 / (Math.cos(thetaPrime) + 0.726543 * Math.sin(thetaPrime));
  };
}

// eslint-disable-next-line complexity
export function getMaxRadiusAndCenter(shape: string, size: [number, number]) {
  const w = size[0];
  const h = size[1];
  let maxRadius = 1;
  const center = [size[0] >> 1, size[1] >> 1];

  switch (shape) {
    case 'cardioid':
      center[1] = ~~((h / 2.7) * 0.4);
      maxRadius = Math.floor(Math.min(w / 2.3, h / 2.6));
      break;
    case 'triangleForward':
      maxRadius = h / Math.sqrt(0.75) > w ? Math.floor(w / 2) : Math.floor(h / (2 * Math.sqrt(0.75)));
      break;
    case 'triangle':
    case 'triangleUpright':
      center[1] = ~~(h / 1.5);
      maxRadius = Math.floor(Math.min(h / 1.5, w / 2));
      break;
    case 'circle':
    case 'diamond':
    case 'square':
    case 'star':
    case 'pentagon':
      maxRadius = Math.floor(Math.min(w / 2, h / 2));
      break;
    case 'rect':
    default:
      maxRadius = Math.floor(Math.max(w / 2, h / 2));
      break;
  }
  return { maxRadius, center };
}

export const getShapeFunction = (type: string) => {
  if (shapes[type]) {
    return shapes[type]();
  }

  return shapes.circle();
};

/**
 * 根据弧度及半径计算极坐标系下的坐标点
 * @param centerX 圆心坐标
 * @param radius 半径
 * @param angleInRadian 弧度
 * @returns 返回笛卡尔坐标点
 */
export function polarToCartesian(center: IPointLike, radius: number, angleInRadian: number): { x: number; y: number } {
  if (!radius) {
    return { x: center.x, y: center.y };
  }

  return {
    x: center.x + radius * Math.cos(angleInRadian),
    y: center.y + radius * Math.sin(angleInRadian),
  };
}

export const generateCardioidPoints = (center: IPointLike, radius: number, startAngle = 0, count: number) => {
  const angle = (2 * Math.PI) / count;
  const func = getShapeFunction('cardioid');

  return new Array(count).fill(0).map((entry, index) => {
    const theta = startAngle + index * angle;
    const r = radius * func(theta);
    const res = polarToCartesian(center, r, theta);
    return res;
  });
};

export const drawRegularPolygon = (ctx: CanvasRenderingContext2D, points: IPointLike[]) => {
  ctx.beginPath();
  points.forEach((p: IPointLike, index: number) => {
    if (index === 0) {
      ctx.moveTo(p.x, p.y);
    } else {
      ctx.lineTo(p.x, p.y);
    }
  });

  ctx.closePath();
  ctx.fill();
};

export const drawCardioid = (ctx: CanvasRenderingContext2D, points: IPointLike[]) => {
  ctx.beginPath();
  let prev: IPointLike;
  points.forEach((p: IPointLike, index: number) => {
    if (index === 0) {
      ctx.moveTo(p.x, p.y);
    } else {
      ctx.bezierCurveTo(p.x, p.y, prev.x, prev.y, p.x, p.y);
    }
    prev = p;
  });

  ctx.closePath();
  ctx.fill();
};

export const generatePoints = (center: IPointLike, radius: number, startAngle = 0, count: number) => {
  const angle = (2 * Math.PI) / count;
  return new Array(count).fill(0).map((entry, index) => polarToCartesian(center, radius, startAngle + index * angle));
};

// eslint-disable-next-line complexity
const drawGeometricMask = (shape: GeometricMaskShape, width: number, height: number, ctx: CanvasRenderingContext2D) => {
  const { fill, hollow } = shape;
  const { center, maxRadius } = getMaxRadiusAndCenter(shape.shape, [width, height]);

  ctx.fillStyle = fill ?? 'black';

  if (hollow) {
    ctx.globalCompositeOperation = 'xor';
  }
  const cx = center[0];
  const cy = center[1];

  if (shape.shape === 'cardioid') {
    drawCardioid(ctx, generateCardioidPoints({ x: cx, y: cy }, maxRadius, 0, 100));
  } else if (shape.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(cx, cy, maxRadius, 0, 2 * Math.PI, true);
    ctx.fill();
  } else if (shape.shape === 'diamond') {
    drawRegularPolygon(ctx, generatePoints({ x: cx, y: cy }, maxRadius, -Math.PI / 2, 4));
  } else if (shape.shape === 'square') {
    drawRegularPolygon(ctx, generatePoints({ x: cx, y: cy }, maxRadius, -Math.PI / 4, 4));
  } else if (shape.shape === 'pentagon') {
    drawRegularPolygon(ctx, generatePoints({ x: cx, y: cy }, maxRadius, Math.PI / 2, 5));
  } else if (shape.shape === 'triangle' || shape.shape === 'triangleUpright') {
    drawRegularPolygon(ctx, generatePoints({ x: cx, y: cy }, maxRadius, -Math.PI / 2, 3));
  } else if (shape.shape === 'triangleForward') {
    drawRegularPolygon(ctx, generatePoints({ x: cx, y: cy }, maxRadius, 0, 3));
  } else if (shape.shape === 'star') {
    const outterPoints = generatePoints({ x: cx, y: cy }, maxRadius, -Math.PI / 2, 5);
    const innerPoints = generatePoints(
      { x: cx, y: cy },
      maxRadius / (2 * Math.cos(Math.PI / 5)),
      -Math.PI / 2 + Math.PI / 5,
      5,
    );
    const points: any[] = [];
    for (let i = 0; i < 5; i++) {
      points.push(outterPoints[i]);
      points.push(innerPoints[i]);
    }
    drawRegularPolygon(ctx, points);
  } else {
    ctx.fillRect(0, 0, width, height);
  }
};

export const generateMaskCanvas = (
  shape: TextShapeMask | GeometricMaskShape,
  width: number,
  height: number,
  cacheCanvas?: HTMLCanvasElement,
) => {
  const { backgroundColor = '#fff' } = shape;

  const maskCanvas = cacheCanvas
    || createCanvas({
      width,
      height,
      dpr: 1,
    });
  const tempContext = maskCanvas.getContext('2d', { willReadFrequently: true });
  if (!tempContext) {
    throw new Error('DASHBOARD word-cloud-shape unit generateMaskCanvas tempContext is undefined');
  }
  if (cacheCanvas) {
    const prevWidth = cacheCanvas.width;
    const prevHeight = cacheCanvas.height;
    tempContext.clearRect(0, 0, prevWidth, prevHeight);
    cacheCanvas.style.width = `${width}px`;
    cacheCanvas.style.height = `${height}px`;
    cacheCanvas.width = width;
    cacheCanvas.height = height;
  }
  tempContext.fillStyle = backgroundColor;
  tempContext.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

  if ((shape as TextShapeMask).type === 'text') {
    drawTextMask(shape as TextShapeMask, maskCanvas.width, maskCanvas.height, tempContext);
  } else if ((shape as GeometricMaskShape).type === 'geometric') {
    drawGeometricMask(shape as GeometricMaskShape, maskCanvas.width, maskCanvas.height, tempContext);
  }

  return maskCanvas;
};

export enum WORDCLOUD_SHAPE_HOOK_EVENT {
  BEFORE_WORDCLOUD_SHAPE_LAYOUT = 'beforeWordcloudShapeLayout',
  AFTER_WORDCLOUD_SHAPE_LAYOUT = 'afterWordcloudShapeLayout',

  AFTER_WORDCLOUD_SHAPE_DRAW = 'afterWordcloudShapeDraw',
}

export const colorListEqual = (arr0: string[], arr1: string[]) => {
  if (arr1.length === 1 && arr1[0] === '#537EF5') {
    // 填充词默认值认为与核心词一致
    return true;
  }

  if (!Array.isArray(arr0) || !Array.isArray(arr1) || arr0.length !== arr1.length) {
    return false;
  }

  for (let i = 0; i < arr0.length; i++) {
    if (arr0[i] !== arr1[i]) {
      return false;
    }
  }

  return true;
};

/**
 * 随机拟合
 */
export const fakeRandom = () => {
  let i = -1;
  const arr = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  return () => {
    i = (i + 1) % arr.length;
    return arr[i];
  };
};

/**
 * 判断是否为中文
 */
export const isChinese = (text: string) => /^[\u4e00-\u9fa5]+$/.test(text);

/**
 * 计算字符长度，中文为1，符号/字母/其他字符为0.5
 */
export const calTextLength = (text: string /* , textLengthLimit?: number*/) => {
  if (isNil(text)) {
    return 0;
  }

  let length = 0;
  for (const char of text) {
    isChinese(char) ? (length += 1) : (length += 0.53);
  }
  return length;
  // return length > textLengthLimit ? textLengthLimit + 1.5 : textLengthLimit;
};

/**
 * 使用 ResourceLoader 加载图片，返回的是一个HTMLImageElement | HTMLCanvasElement;
 */
export function loadImage(url: string): Promise<HTMLImageElement> | null {
  if (!url || (!isValidUrl(url) && !isBase64(url) && !url.startsWith('<svg'))) {
    return null;
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve(img);
    };
    img.onerror = (error) => {
      reject(error);
    };
    let srcUrl = url;
    if (url.startsWith('<svg')) {
      srcUrl = `data:image/svg+xml;base64,${btoa(url)}`;
    }
    img.src = srcUrl;
  });
}

/**
 * 绘制连通区域相关信息，用于 debug
 * 红色为边缘、黑方块为中心、黑色数字为面积
 */
export function paintLabels(segmentationOutput: SegmentationOutputType) {
  const {
    size,
    segmentation: { regions, labels },
    shapeBounds,
    shapeCenter,
  } = segmentationOutput;
  const paintCanvas = createCanvas({ width: size[0], height: size[1] });
  const ctx = paintCanvas.getContext('2d');
  const colorList = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#00FFFF', '#FF00FF'];

  if (!ctx) {
    throw new Error('DASHBOARD word-cloud-shape util paintLabels ctx is undefined');
  }

  for (let i = 0; i < size[1]; i++) {
    for (let j = 0; j < size[0]; j++) {
      if (labels[i * size[0] + j] === 0) {
        ctx.fillStyle = '#fff';
      } else {
        ctx.fillStyle = colorList[labels[i * size[0] + j] % colorList.length];
      }
      ctx.fillRect(j, i, 1, 1);
    }
  }

  regions.forEach((region: any) => {
    const {
      center: [x, y],
      area,
      boundary,
      maxPoint,
      label,
    } = region;
    // 绘制中心点
    ctx.fillStyle = '#000';
    ctx.fillRect(x, y, 3, 3);
    ctx.font = '15px serif';
    ctx.fillText(area, x, y);

    // 绘制边缘
    for (const [x, y] of boundary) {
      ctx.fillStyle = '#f00';
      ctx.fillRect(x, y, 1, 1);
    }

    // 绘制最大点
    const [iMin, iMax, jMin, jMax] = maxPoint;
    ctx.fillStyle = '#00f';
    ctx.font = '15px serif';
    ctx.fillRect(jMin, iMin, 3, 3);
    ctx.fillText(`${label}_min`, jMin, iMin);
    ctx.fillRect(jMax, iMax, 3, 3);
    ctx.fillText(`${label}_max`, jMax, iMax);
  });

  // 绘制边界
  const { x1, y1, width, height } = shapeBounds;
  ctx.strokeStyle = '#000';
  ctx.strokeRect(x1, y1, width, height);

  // 绘制整个 shape 的中心点
  ctx.fillStyle = '#000';
  ctx.fillRect(shapeCenter[0], shapeCenter[1], 3, 3);
  ctx.fillText('shape center', shapeCenter[0], shapeCenter[1]);

  // eslint-disable-next-line no-undef
  document.body.prepend(paintCanvas);
}

/**
 * 绘制 board
 */
export function paint(board: number[], paintSize: [number, number]) {
  const curSize = paintSize;
  const imageData = new ImageData(curSize[0], curSize[1]);
  const array = imageData.data;
  const w32 = paintSize[0] >> 5;

  for (let y = 0; y < curSize[1]; y++) {
    for (let x = 0; x < w32; x++) {
      const value = board[y * w32 + x];
      const string = (value >>> 0).toString(2).padStart(32, '0');
      for (let k = 0; k < 32; k++) {
        if (string[k] === '1') {
          // 占用像素, 填充白色
          array[((x << 5) + y * curSize[0] + k) * 4 + 0] = 255;
          array[((x << 5) + y * curSize[0] + k) * 4 + 1] = 255;
          array[((x << 5) + y * curSize[0] + k) * 4 + 2] = 255;
          array[((x << 5) + y * curSize[0] + k) * 4 + 3] = 255;
        } else {
          // 未占用像素, 填充黑色
          array[((x << 5) + y * curSize[0] + k) * 4 + 0] = 0;
          array[((x << 5) + y * curSize[0] + k) * 4 + 1] = 0;
          array[((x << 5) + y * curSize[0] + k) * 4 + 2] = 0;
          array[((x << 5) + y * curSize[0] + k) * 4 + 3] = 255;
        }
        // 数组元素分割线, 填充红色, 间隔32px
        if (k === 0) {
          array[((x << 5) + y * curSize[0] + k) * 4 + 0] = 255;
          array[((x << 5) + y * curSize[0] + k) * 4 + 1] = 0;
          array[((x << 5) + y * curSize[0] + k) * 4 + 2] = 0;
          array[((x << 5) + y * curSize[0] + k) * 4 + 3] = 255;
        }
      }
    }
  }

  // eslint-disable-next-line no-undef
  const canvas = document.createElement('canvas');
  // canvas.width = curSize[0];
  // canvas.height = curSize[1];
  [canvas.width, canvas.height] = curSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('DASHBOARD word-cloud-shape paint ctx is undefined');
  }
  ctx.putImageData(imageData, 0, 0);
  // eslint-disable-next-line no-undef
  document.body.prepend(canvas);
}

/**
 * 绘制单词，查看布局效果
 */
export function draw(
  words: CloudWordType[],
  fillingWords: CloudWordType[],
  layoutConfig: LayoutConfigType,
  resizeFactor = 1,
) {
  // eslint-disable-next-line no-undef
  const canvas = document.createElement('canvas');
  // const radians = Math.PI / 180;
  const { size } = layoutConfig;
  canvas.width = size[0] * resizeFactor;
  canvas.height = size[1] * resizeFactor;
  const ctx = canvas.getContext('2d');

  words.forEach((word) => {
    word.visible && drawText(word);
  });
  fillingWords.forEach((word) => {
    word.visible && drawText(word /* , '#308ebc'*/);
  });

  // eslint-disable-next-line no-undef
  document.body.prepend(canvas);

  function drawText(word: CloudWordType /* , color?: string*/) {
    if (!ctx) {
      throw new Error('DASHBOARD word-cloud-shape uitl drawText context is undefined');
    }
    ctx.save();
    ctx.textAlign = 'center';
    // ctx.textBaseline = 'middle'
    ctx.font = `${word.fontStyle} ${word.fontWeight} ${word.fontSize * resizeFactor}px ${word.fontFamily}`;
    // ctx.fillStyle = color || colorList[~~(Math.random() * colorList.length)]
    ctx.globalAlpha = word.opacity;
    ctx.translate(word.x * resizeFactor, word.y * resizeFactor);
    if (word.rotate) {
      ctx.rotate((word.rotate * Math.PI) / 180);
    }
    ctx.fillText(word.text, 0, word.fontSize * 0.3 * resizeFactor);
    // ctx.fillStyle = '#f00'
    // ctx.beginPath()
    // ctx.arc(0, 0, 1, 0, 2 * Math.PI)
    // ctx.fill()
    ctx.restore();
  }
}

/**
 * 绘制螺旋线
 */

export function drawSpiral(spiral: any, center: [number, number], maxR: number, size: [number, number]) {
  // eslint-disable-next-line no-undef
  const canvas = document.createElement('canvas');
  // canvas.width = size[0];
  // canvas.height = size[1];
  [canvas.width, canvas.height] = size;
  const ctx = canvas.getContext('2d');
  const dt = 1;
  let dxdy;
  let dx;
  let dy;
  let t = -dt;

  if (!ctx) {
    throw new Error('DASHBOARD word-cloud-shape uitl drawSpiral context is undefined');
  }

  while ((dxdy = spiral((t += dt)))) {
    // dx = dxdy[0];
    // dy = dxdy[1];
    [dx, dy] = dxdy;
    if (Math.min(Math.abs(dx), Math.abs(dy)) >= maxR) {
      break;
    }

    // ctx.beginPath()
    // ctx.moveTo(center[0] + dx, center[1] + dy)
    // ctx.lineTo(center[0] + dx, center[1] + dy)
    // ctx.stroke()
    ctx.fillStyle = '#f00';
    ctx.fillRect(center[0] + dx, center[1] + dy, 3, 3);
  }

  // eslint-disable-next-line no-undef
  document.body.prepend(canvas);
}

export function functor(d: any) {
  return typeof d === 'function'
    ? d
    : function () {
        return d;
      };
}

interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function isPointInRectangle(point: IPointLike, rectangle: Rectangle): boolean {
  return (
    point.x >= rectangle.x
    && point.x <= rectangle.x + rectangle.width
    && point.y >= rectangle.y
    && point.y <= rectangle.y + rectangle.height
  );
}

export function getWordInfo(eventX: number, eventY: number, words: any[], scale = 1) {
  let preferredWordInfo: any = null;
  let secondaryWordInfo: any = null;
  if (!words) {
    return;
  }
  // eslint-disable-next-line @typescript-eslint/prefer-for-of
  for (let idx = 0; idx < words.length; idx++) {
    const { bounds, isFillingWord, x, y } = words[idx];
    if (isFillingWord) {
      break;
    }
    const { dTop, dBottom, dLeft, dRight } = bounds;
    const isInScaleArea = isPointInRectangle(
      { x: eventX, y: eventY },
      {
        x: x - ((dLeft + dRight) * scale) / 2,
        y: y - dTop + (dTop + dBottom) / 2 - (scale * (dTop + dBottom)) / 2,
        width: (dLeft + dRight) * scale,
        height: (dTop + dBottom) * scale,
      },
    );
    const isInOriginArea = isPointInRectangle(
      { x: eventX, y: eventY },
      {
        x: x - (dLeft + dRight) / 2,
        y: y - dTop,
        width: dLeft + dRight,
        height: dTop + dBottom,
      },
    );
    if (isInScaleArea && isInOriginArea) {
      // 这里没有直接退出，是因为size大的词语会包含size小的词语，取size小的更加准确
      preferredWordInfo = words[idx];
    } else if (isInScaleArea) {
      secondaryWordInfo = words[idx];
    }
  }

  return preferredWordInfo || secondaryWordInfo;
}
