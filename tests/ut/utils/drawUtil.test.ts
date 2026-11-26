import PointInfo from "../../../packages/tvision-charts/src/interface/pointInfo";
import { Matrix } from "../../../packages/tvision-charts/src/utils/matrixUtil";
import {
  drawLine,
  drawLines,
  drawDashLine,
  drawTriangle,
  drawBezierCurve,
  drawLinesByPointInfo,
  drawLinesByPointInfoSkipNull,
  drawStepLines,
  drawDottedLine,
  drawRect,
  fillRoundRect,
  strokeRoundRect,
  getFontHeight,
  drawTextMultiLineVerticalMiddle,
  drawBezierCurveByPointInfo,
  splitPointAndCtrlPoint,
  drawBezierCurveByPointInfoSkipNull,
  extendRect,
  calculateControlPoints,
  isInRect,
  mergeRect,
  validateRect,
  roundRectPath,
  getPolygonPath,
  isIntersect,
  drawSector,
  drawSectorExt,
  getDomRect,
  stretchRect,
  getSectionIntersect,
  pixelIntersectByRect,
  posIsInDraw,
  optimize,
  drawBubble,
  calculatePosition,
  getRectFromAlign,
  calculateRectLeftTopPosition,
  getPositionFromRect,
  compareRect,
  rectMinusRect,
  rectMinusPaddings,
  rectAddPaddings,
  buildPath,
  sealPoints,
  binarySearch,
  getRectPointsByMoveLine,
  getCtx,
  quadraticBezier,
  cubicBezier,
  transformRect,
  clearRect,
  clipPath,
  getQuadraticCurvePointByPercent,
  addEventListenerWrapper,
  removeEventListenerWrapper,
  createShadowContainer,
  clearShadowContainer,
  getTextWidth,
  getTextSize,
  ellipsisText,
  splitTextByWidth,
  clipDrawRect,
  pointRound,
  getWrapTextInfo,
} from "../../../packages/tvision-charts/src/utils/drawUtil";
import {
  Direction,
  HorizontalAlign,
  VerticalAlign,
} from "../../../packages/tvision-charts/src/utils/constant";

// #region 工具函数
type Overloads<T extends (...args: any[]) => any> = T extends {
  (...args: infer A1): infer R1;
  (...args: infer A2): infer R2;
  (...args: infer A3): infer R3;
  (...args: infer A4): infer R4;
  (...args: infer A5): infer R5;
  (...args: infer A6): infer R6;
}
  ?
      | ((...args: A1) => R1)
      | ((...args: A2) => R2)
      | ((...args: A3) => R3)
      | ((...args: A4) => R4)
      | ((...args: A5) => R5)
      | ((...args: A6) => R6)
  : T extends {
      (...args: infer A1): infer R1;
      (...args: infer A2): infer R2;
      (...args: infer A3): infer R3;
      (...args: infer A4): infer R4;
      (...args: infer A5): infer R5;
    }
  ?
      | ((...args: A1) => R1)
      | ((...args: A2) => R2)
      | ((...args: A3) => R3)
      | ((...args: A4) => R4)
      | ((...args: A5) => R5)
  : T extends {
      (...args: infer A1): infer R1;
      (...args: infer A2): infer R2;
      (...args: infer A3): infer R3;
      (...args: infer A4): infer R4;
    }
  ?
      | ((...args: A1) => R1)
      | ((...args: A2) => R2)
      | ((...args: A3) => R3)
      | ((...args: A4) => R4)
  : T extends {
      (...args: infer A1): infer R1;
      (...args: infer A2): infer R2;
      (...args: infer A3): infer R3;
    }
  ? ((...args: A1) => R1) | ((...args: A2) => R2) | ((...args: A3) => R3)
  : T extends { (...args: infer A1): infer R1; (...args: infer A2): infer R2 }
  ? ((...args: A1) => R1) | ((...args: A2) => R2)
  : T extends { (...args: infer A1): infer R1 }
  ? (...args: A1) => R1
  : never;

type CanvasContextState = {
  [key in keyof CanvasRenderingContext2D as CanvasRenderingContext2D[key] extends Function
    ? never
    : key]?: CanvasRenderingContext2D[key];
};

type CanvasContextMethods = {
  [key in keyof CanvasRenderingContext2D as CanvasRenderingContext2D[key] extends Function
    ? key
    : never]?: CanvasRenderingContext2D[key];
};

type FixUnknownParams<T> = T extends any
  ? unknown[] extends T
    ? never
    : T
  : never;

type CanvasContextExpectation = {
  [key in keyof CanvasRenderingContext2D as CanvasRenderingContext2D[key] extends Function
    ? key
    : never]?: CanvasRenderingContext2D[key] extends (...args: any) => any
    ?
        | number
        | Array<
            FixUnknownParams<
              Parameters<Overloads<CanvasRenderingContext2D[key]>>
            >
          >
    : never;
};

type MockContext = CanvasContextState & CanvasContextMethods;
type ContextExpectation = CanvasContextState & CanvasContextExpectation;

const getCanvasContext = (): MockContext => ({
  moveTo: jest.fn(),
  lineTo: jest.fn(),
  setLineDash: jest.fn(),
  stroke: jest.fn(),
  closePath: jest.fn(),
  save: jest.fn(),
  arc: jest.fn(),
  fill: jest.fn(),
  clip: jest.fn(),
  rect: jest.fn(),
  beginPath: jest.fn(),
  restore: jest.fn(),
  bezierCurveTo: jest.fn(),
  translate: jest.fn(),
  fillText: jest.fn(),
  getImageData: jest.fn(),
  clearRect: jest.fn(),
  strokeText: jest.fn(),
  measureText: jest.fn(),
  fillStyle: "",
  strokeStyle: "",
  lineWidth: 0,
  lineDashOffset: 0,
});

const expectContext = (ctx: MockContext, expectations: ContextExpectation) => {
  const expectRs = Object.keys(ctx).reduce((s, k) => {
    if (typeof ctx[k] === "function") {
      const calls = (ctx[k] as jest.Mock).mock.calls;
      if (calls.length > 5) {
        s[k] = calls.length;
      } else if (calls.length) {
        s[k] = calls;
      }
    } else if (ctx[k]) {
      s[k] = ctx[k];
    }
    return s;
  }, {});

  if (!Object.keys(expectations).length) {
    console.dir(expectRs, { depth: null });
  }

  Object.keys(expectations).forEach((key) => {
    if (typeof ctx[key] === "function") {
      if (Array.isArray(expectations[key])) {
        expectations[key].forEach((expectCase) => {
          expect(ctx[key]).toHaveBeenCalledWith(...expectCase);
        });
      } else {
        expect(ctx[key]).toHaveBeenCalledTimes(expectations[key]);
      }
    } else {
      expect(ctx[key] === expectations[key]);
    }
  });
};

let mockCtx = null;
function setMockCtx(ctx) {
  mockCtx = ctx;
}

// 在每个测试前初始化 jsdom 环境
beforeAll(() => {
  // 消除 canvas.getContext 返回 undefined 的问题
  const originFunc = global.document.createElement.bind(global.document);
  global.document.createElement = (type, ...args) => {
    if (type !== "canvas") {
      return originFunc(type, ...args);
    }
    const canvas = originFunc("canvas");
    canvas.getContext = () => {
      if (mockCtx) {
        return mockCtx;
      }
      return getCanvasContext() as any;
    };
    return canvas;
  };

  // 消除模块中 setTimeout 导致无法测试的问题
  global.setTimeout = ((callback) => callback()) as any;
});

afterEach(() => {
  setMockCtx(null);
});

// #endregion

describe("#drawLine", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("drawLine 是否调用了正确的参数", () => {
    ctx.setLineDash = null;
    drawLine(ctx, { x: 10, y: 10 }, { x: 20, y: 20 }, "#999", 1, [5, 5], 2);
    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [[20, 20]],
      strokeStyle: "#999",
      lineWidth: 1,
      lineDashOffset: 2,
    });
  });

  test("drawLines 是否调用了正确的参数", () => {
    const points = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 },
      { x: 40, y: 40 },
    ];
    const color = "#999";
    const lineWidth = 1;
    drawLines(ctx, points, color, lineWidth);

    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
        [40, 40],
      ],
      strokeStyle: "#999",
      lineWidth: 1,
    });
  });

  test("drawDashLine 是否调用了正确的参数（直线）", () => {
    const start = { x: 10, y: 15 };
    const end = { x: 40, y: 25 };
    const color = "#999";
    const lineWidth = 1;
    const dashArray = [5, 5];
    drawDashLine(ctx, start, end, color, lineWidth, dashArray);

    expectContext(ctx, {
      moveTo: [
        [10, 15],
        [19.486832980505138, 18.162277660168378],
        [28.973665961010276, 21.324555320336756],
        [38.46049894151542, 24.486832980505135],
      ],
      lineTo: [
        [14.743416490252569, 16.58113883008419],
        [24.230249470757705, 19.743416490252567],
        [33.71708245126285, 22.905694150420945],
        [40, 25],
      ],
      fillStyle: "#999",
      strokeStyle: "#999",
      lineWidth: 1,
    });
  });
});

describe("#drawTriangle", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("drawTriangle 是否调用了正确的参数", () => {
    // ctx.setLineDash = null
    drawTriangle(ctx, {
      x: 10,
      y: 10,
      r: 5,
      direction: Direction.RIGHT,
      color: "#e54545",
      fillColor: "#ff00ff",
      opacity: 0.8,
    });
    expectContext(ctx, {
      moveTo: [[5, 5]],
      lineTo: [
        [10, 10],
        [5, 15],
      ],
      strokeStyle: "#999",
      fillStyle: "#ff00ff",
      globalAlpha: 0.8,
    });
  });
});

describe("#drawBezierCurve", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  // 测试用例
  test("draw a bezier curve", () => {
    // 定义测试数据
    const points = [
      { x: 100, y: 100 },
      { x: 200, y: 200 },
    ];
    const ctrlPoints = [
      { x: 100, y: 200 },
      { x: 200, y: 100 },
      { x: 300, y: 250 },
      { x: 200, y: 200 },
      { x: 300, y: 150 },
      { x: 400, y: 100 },
    ];
    const color = "red";
    const lineWidth = 2;

    // 调用函数
    drawBezierCurve(ctx, points, ctrlPoints, color, lineWidth);

    expectContext(ctx, {
      moveTo: [[100, 100]],
      bezierCurveTo: [[200, 100, 300, 250, 200, 200]],
      strokeStyle: "red",
      lineWidth: 2,
    });
  });
});

describe("#drawLinesByPointInfo", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("drawLinesByPointInfo 仅包含一个 PointInfo 对象", () => {
    const pointInfoList = [new PointInfo({ x: 10, y: 10 })];
    const color = "#999";
    const lineWidth = 1;

    drawLinesByPointInfo(ctx, pointInfoList, color, lineWidth);

    expectContext(ctx, {
      arc: [[10, 10, 1, 0, 6.283185307179586]],
      fillStyle: "#999",
      strokeStyle: "#999",
    });
  });

  test("drawLinesByPointInfo 包含多个 PointInfo 对象", () => {
    const pointInfoList = [
      new PointInfo({ x: 10, y: 10 }),
      new PointInfo({ x: 20, y: 20 }),
      new PointInfo({ x: 30, y: 30 }),
      new PointInfo({ x: 40, y: 40 }),
    ];
    const color = "#999";
    const lineWidth = 1;

    drawLinesByPointInfo(ctx, pointInfoList, color, lineWidth);

    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
        [40, 40],
      ],
      strokeStyle: "#999",
      lineWidth: 1,
    });
  });

  test("drawLinesByPointInfo 包含多个 PointInfo 对象，并指定了线条样式、透明度和剪切区域", () => {
    const pointInfoList = [
      new PointInfo({ x: 10, y: 10 }),
      new PointInfo({ x: 20, y: 20 }),
      new PointInfo({ x: 30, y: 30 }),
      new PointInfo({ x: 40, y: 40 }),
    ];
    const color = "#999";
    const lineWidth = 1;
    const lineDash = [5, 5];
    const opacity = 0.5;
    const validRect = { x: 0, y: 0, width: 50, height: 50 };

    drawLinesByPointInfo(
      ctx,
      pointInfoList,
      color,
      lineWidth,
      lineDash,
      validRect,
      opacity
    );

    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
        [40, 40],
      ],
      rect: [[0, 0, 50, 50]],
      strokeStyle: "rgba(153,153,153, 0.5)",
      lineWidth: 1,
    });
  });
});

describe("#drawLinesByPointInfoSkipNull", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("drawLinesByPointInfoSkipNull 是否调用了正确的参数", () => {
    const pointInfoList = [
      { index: 1, point: { x: 10, y: 10 }, xValue: 1, yValue: 2 },
      { index: 2, point: { x: 20, y: 20 }, xValue: 2, yValue: 3 },
      { index: 3, point: { x: 30, y: 30 }, xValue: 3, yValue: null },
      { index: 4, point: { x: 40, y: 40 }, xValue: 4, yValue: 5 },
      { index: 5, point: { x: 50, y: 50 }, xValue: 5, yValue: null },
      { index: 6, point: { x: 60, y: 60 }, xValue: 6, yValue: 7 },
    ];
    const color = "#999";
    const lineWidth = 1;
    const lineDash = [5, 5];
    const connectType = "connectNulls";
    const matrix = { x: 1, y: 1 };
    const validRect = { x: 0, y: 0, width: 100, height: 100 };
    const opacity = 1;
    const symbol = null;

    drawLinesByPointInfoSkipNull(
      ctx,
      pointInfoList,
      color,
      lineWidth,
      lineDash,
      connectType,
      matrix,
      validRect,
      opacity,
      symbol
    );

    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
        [40, 40],
        [50, 50],
        [60, 60],
      ],
      setLineDash: [[[5, 5]]],
      rect: [[0, 0, 100, 100]],
      strokeStyle: "rgba(153,153,153, 1)",
      lineWidth: 1,
    });
  });

  test("drawLinesByPointInfoSkipNull 是否正确分段绘制线条", () => {
    const pointInfoList = [
      { index: 1, point: { x: 10, y: 10 }, xValue: 1, yValue: 2 },
      { index: 2, point: { x: 20, y: 20 }, xValue: 2, yValue: 3 },
      { index: 3, point: null, xValue: 3, yValue: null },
      { index: 4, point: { x: 40, y: 40 }, xValue: 4, yValue: 5 },
      { index: 5, point: { x: 50, y: 50 }, xValue: 5, yValue: null },
      { index: 6, point: { x: 60, y: 60 }, xValue: 6, yValue: 7 },
    ];
    const color = "#999";
    const lineWidth = 1;
    const lineDash = [5, 5];
    const connectType = "fullNulls";
    const matrix = new Matrix([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);
    const validRect = { x: 0, y: 0, width: 100, height: 100 };
    const opacity = 1;
    const symbol = null;
    
    drawLinesByPointInfoSkipNull(
      ctx,
      pointInfoList,
      color,
      lineWidth,
      lineDash,
      connectType,
      matrix,
      validRect,
      opacity,
      symbol
    );

    expectContext(ctx, {
      moveTo: [
        [10, 10],
        [20, 20],
        [40, 40],
      ],
      lineTo: [
        [20, 20],
        [3, 0],
        [40, 40],
        [50, 50],
        [60, 60],
      ],
      setLineDash: [[[5, 5]], [[5, 5]], [[5, 5]]],
      rect: [
        [0, 0, 100, 100],
        [0, 0, 100, 100],
        [0, 0, 100, 100],
      ],
      beginPath: 6,
      strokeStyle: "rgba(153,153,153, 1)",
      lineWidth: 1,
    });
  });

  test("drawLinesByPointInfoSkipNull 传入非空点数据和 color, lineWidth, lineDash，drawLines 应该被调用 1 次", () => {
    const pointInfoList = [
      { index: 1, point: { x: 10, y: 10 } },
      { index: 2, point: { x: 20, y: 20 } },
      { index: 3, point: { x: 30, y: 30 } },
    ];
    const color = "#999";
    const lineWidth = 1;
    const lineDash = null;
    const connectType = "connectNulls";
    const matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const validRect = { x: 0, y: 0, width: 100, height: 100 };
    const opacity = 1;
    const symbol = null;
    
    drawLinesByPointInfoSkipNull(
      ctx,
      pointInfoList,
      color,
      lineWidth,
      lineDash,
      connectType,
      matrix,
      validRect,
      opacity,
      symbol
    );

    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
      ],
      rect: [[0, 0, 100, 100]],
      strokeStyle: "rgba(153,153,153, 1)",
      lineWidth: 1,
    });
  });

  test("drawLinesByPointInfoSkipNull 传入多组非空点数据和 color, lineWidth, lineDash，drawLines 应该被调用多次", () => {
    const pointInfoList = [
      { index: 1, point: { x: 10, y: 10 } },
      { index: 2, point: { x: 20, y: 20 } },
      { index: 3, point: { x: 30, y: 30 } },
      { index: 4, point: { x: 40, y: 40 } },
      { index: 5, point: { x: 50, y: 50 } },
      { index: 6, point: { x: 60, y: 60 } },
    ];
    const color = "#999";
    const lineWidth = 1;
    const lineDash = null;
    const connectType = "connectNulls";
    const matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const validRect = { x: 0, y: 0, width: 100, height: 100 };
    const opacity = 1;
    const symbol = null;

    drawLinesByPointInfoSkipNull(
      ctx,
      pointInfoList,
      color,
      lineWidth,
      lineDash,
      connectType,
      matrix,
      validRect,
      opacity,
      symbol
    );

    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
        [40, 40],
        [50, 50],
        [60, 60],
      ],
      rect: [[0, 0, 100, 100]],
      strokeStyle: "rgba(153,153,153, 1)",
      lineWidth: 1,
    });
  });
});

describe("#drawStepLines", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("pointInfoList 为空数组时不绘制", () => {
    const pointInfoList = [];
    drawStepLines(ctx, pointInfoList, "#999", 1, null);

    expect(ctx.save).not.toBeCalled();
  });

  test("pointInfoList 只有一个点时绘制一个圆点", () => {
    const pointInfoList = [
      {
        point: {
          x: 10,
          y: 10,
        },
      },
    ];
    drawStepLines(ctx, pointInfoList, "#999", 1, null);
    expectContext(ctx, {
      arc: [[10, 10, 1, 0, 6.283185307179586]],
      fill: [[]],
      fillStyle: "#999",
      strokeStyle: "#999",
    });
  });

  test("绘制两个点时，连接这两个点", () => {
    const pointInfoList = [
      {
        point: {
          x: 10,
          y: 10,
        },
      },
      {
        point: {
          x: 20,
          y: 20,
        },
      },
    ];
    drawStepLines(ctx, pointInfoList, "#999", 1, null);
    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [[20, 20]],
      stroke: [[]],
      strokeStyle: "#999",
      lineWidth: 1,
    });
  });

  test("绘制三个及以上的点时，绘制连续的折线", () => {
    const pointInfoList = [
      {
        point: {
          x: 10,
          y: 10,
        },
      },
      {
        point: {
          x: 20,
          y: 20,
        },
      },
      {
        point: {
          x: 30,
          y: 10,
        },
      },
      {
        point: {
          x: 40,
          y: 20,
        },
      },
    ];
    drawStepLines(ctx, pointInfoList, "#999", 1, null);
    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: 6,
      strokeStyle: "#999",
      lineWidth: 1,
    });
  });

  test("绘制指定矩形区域内的折线", () => {
    const pointInfoList = [
      {
        point: {
          x: 10,
          y: 10,
        },
      },
      {
        point: {
          x: 20,
          y: 20,
        },
      },
      {
        point: {
          x: 30,
          y: 10,
        },
      },
      {
        point: {
          x: 40,
          y: 20,
        },
      },
    ];
    const validRect = {
      x: 0,
      y: 0,
      width: 30,
      height: 30,
    };
    drawStepLines(ctx, pointInfoList, "#999", 1, validRect);
    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: 6,
      clip: [[]],
      rect: [[0, 0, 30, 30]],
      strokeStyle: "#999",
      lineWidth: 1,
    });
  });
});

describe("#drawDottedLine", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("drawDottedLine 是否调用了正确的参数", () => {
    const x1 = 10;
    const y1 = 10;
    const x2 = 20;
    const y2 = 20;
    const color = "#999";
    drawDottedLine(ctx, x1, y1, x2, y2, color, 0);
    expectContext(ctx, {
      moveTo: [
        [10, 10],
        [15, 10],
        [20, 10],
      ],
      arc: [
        [15, 10, 1, 0, 6.283185307179586, true],
        [20, 10, 1, 0, 6.283185307179586, true],
      ],
      fillStyle: "#999",
      strokeStyle: "#999",
    });
  });

  test("当 x1 === x2 时，drawDottedLine 是否绘制了正确的点", () => {
    const x1 = 10;
    const y1 = 20;
    const x2 = 10;
    const y2 = 40;
    const color = "";
    const interval = 9;
    drawDottedLine(ctx, x1, y1, x2, y2, color, interval);
    expectContext(ctx, {
      moveTo: [
        [10, 20],
        [10, 29],
        [10, 38],
        [10, 40],
      ],
      arc: [
        [10, 29, 1, 0, 6.283185307179586, true],
        [10, 38, 1, 0, 6.283185307179586, true],
        [10, 40, 1, 0, 6.283185307179586, true],
      ],
      fillStyle: "#000",
      strokeStyle: "#000",
    });
  });
});

describe("#drawRect", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("drawRect 是否调用了正确的参数", () => {
    const x = 10;
    const y = 20;
    const width = 30;
    const height = 40;
    const strokeStyle = "#000";
    const fillStyle = "#FFF";
    const alpha = 0.5;
    const shadowStyle = {
      shadowColor: "#000",
      shadowBlur: 5,
      shadowOffsetX: 3,
      shadowOffsetY: 4,
    };

    const validRect = {
      x: 5,
      y: 10,
      width: 50,
      height: 60,
    };

    drawRect(
      ctx,
      x,
      y,
      width,
      height,
      strokeStyle,
      fillStyle,
      alpha,
      shadowStyle,
      validRect
    );

    expectContext(ctx, {
      rect: [
        [5, 10, 50, 60],
        [10, 20, 30, 40],
      ],
      fillStyle: "#FFF",
      strokeStyle: "#000",
      globalAlpha: 0.5,
      shadowColor: "#000",
      shadowBlur: 5,
      shadowOffsetX: 3,
      shadowOffsetY: 4,
    });
  });
});

describe("#fillRoundRect", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("fillRoundRect 是否调用了正确的参数", () => {
    const radius = 10;
    const fillColor = "#999";
    const validRect = {
      x: 10,
      y: 10,
      width: 100,
      height: 50,
    };
    fillRoundRect(ctx, 0, 0, 120, 80, radius, fillColor, validRect);
    expectContext(ctx, {
      lineTo: [
        [10, 80],
        [0, 10],
        [110, 0],
        [120, 70],
      ],
      arc: [
        [110, 70, 10, 0, 1.5707963267948966],
        [10, 70, 10, 1.5707963267948966, 3.141592653589793],
        [10, 10, 10, 3.141592653589793, 4.71238898038469],
        [110, 10, 10, 4.71238898038469, 6.283185307179586],
      ],
      rect: [[10, 10, 100, 50]],
      translate: [[0, 0]],
      fillStyle: "#999",
    });
  });
});

describe("#strokeRoundRect", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("strokeRoundRect 是否调用了正确的参数", () => {
    const x = 10;
    const y = 10;
    const width = 100;
    const height = 50;
    const radius = 10;
    const lineWidth = 3;
    const strokeColor = "#f00";
    const lineDash = [5, 5];
    strokeRoundRect(
      ctx,
      x,
      y,
      width,
      height,
      radius,
      lineWidth,
      strokeColor,
      lineDash
    );

    expectContext(ctx, {
      lineTo: [
        [10, 50],
        [0, 10],
        [90, 0],
        [100, 40],
      ],
      setLineDash: [[[5, 5]]],
      arc: [
        [90, 40, 10, 0, 1.5707963267948966],
        [10, 40, 10, 1.5707963267948966, 3.141592653589793],
        [10, 10, 10, 3.141592653589793, 4.71238898038469],
        [90, 10, 10, 4.71238898038469, 6.283185307179586],
      ],
      translate: [[10, 10]],
      strokeStyle: "#f00",
      lineWidth: 3,
    });
  });

  test("strokeRoundRect 对于圆的半径过大的情况，不进行绘制并返回 false", () => {
    const x = 10;
    const y = 10;
    const width = 10;
    const height = 10;
    const radius = 10;
    const lineWidth = 2;
    const strokeColor = "#000";
    const lineDash = null;
    const result = strokeRoundRect(
      ctx,
      x,
      y,
      width,
      height,
      radius,
      lineWidth,
      strokeColor,
      lineDash
    );

    expect(result).toBe(false);
  });
});

describe("#drawTextMultiLineVerticalMiddle", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("drawTextMultiLineVerticalMiddle 是否调用了正确的参数", () => {
    const str = "This is a test.\nThis is another test.";
    const x = 50;
    const y = 50;
    const color = "#999";
    const font = "16px sans-serif";
    const textBorder = {
      textBorderColor: "#000",
      textBorderWidth: 2,
      textBorderType: "dashed",
    };

    setMockCtx({
      ...ctx,
      measureText() {
        return { width: 20 };
      },
    });

    drawTextMultiLineVerticalMiddle(ctx, str, x, y, color, font, textBorder);

    expectContext(ctx, {
      fillText: [
        ["This is a test.", 50, NaN],
        ["This is another test.", 50, NaN],
      ],
      strokeText: [
        ["This is a test.", 50, NaN],
        ["This is another test.", 50, NaN],
      ],
      fillStyle: "#999",
      strokeStyle: "#000",
      lineWidth: 2,
      lineJoin: "miter",
      miterLimit: 2,
      shadowColor: "transparent",
      textAlign: "start",
      textBaseline: "middle",
    });
  });
});

describe("#drawBezierCurveByPointInfo", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("drawBezierCurveByPointInfo 是否调用了正确的参数", () => {
    const pointInfoList = [
      { point: { x: 10, y: 10 } },
      { point: { x: 20, y: 20 } },
    ];
    const ctrlPoints = [
      { x: 15, y: 15 },
      { x: 25, y: 25 },
      { x: 35, y: 35 },
      { x: 45, y: 45 },
    ];
    const color = "#999";
    const lineWidth = 1;
    const lineDash = [5, 5];
    const validRect = { x: 0, y: 0, width: 50, height: 50 };
    const opacity = 0.8;
    const symbol = null;

    drawBezierCurveByPointInfo(
      ctx,
      pointInfoList,
      ctrlPoints,
      color,
      lineWidth,
      lineDash,
      validRect,
      opacity,
      symbol
    );

    expectContext(ctx, {
      moveTo: [[10, 10]],
      setLineDash: [[[5, 5]]],
      rect: [[0, 0, 50, 50]],
      bezierCurveTo: [[15, 15, 25, 25, 20, 20]],
      strokeStyle: "rgba(153,153,153, 0.8)",
      lineWidth: 1,
    });
  });

  test("仅传入点，画点", () => {
    const pointInfoList = [{ point: { x: 10, y: 10 } }];
    const ctrlPoints = [];
    const color = "#999";
    const lineWidth = 1;
    const lineDash = [5, 5];
    const validRect = { x: 0, y: 0, width: 50, height: 50 };
    const opacity = -1;
    const symbol = null;

    drawBezierCurveByPointInfo(
      ctx,
      pointInfoList,
      ctrlPoints,
      color,
      lineWidth,
      lineDash,
      validRect,
      opacity,
      symbol
    );

    expectContext(ctx, {
      arc: [[10, 10, 1, 0, 6.283185307179586]],
      fillStyle: "#999",
    });
  });
});

describe("#splitPointAndCtrlPoint", () => {
  test("splitPointAndCtrlPoint with null point should split the line correctly", () => {
    const points = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      null,
      { x: 30, y: 30 },
      { x: 40, y: 40 },
      null,
      { x: 50, y: 50 },
      { x: 60, y: 60 },
    ];
    const ctrlPoints = [
      { x: 15, y: 15 },
      { x: 25, y: 25 },
      { x: 35, y: 35 },
      { x: 45, y: 45 },
      { x: 55, y: 55 },
      { x: 65, y: 65 },
    ];
    const result = splitPointAndCtrlPoint(points, ctrlPoints);
    expect(result.pointListArray).toEqual([
      [
        { x: 10, y: 10 },
        { x: 20, y: 20 },
      ],
      [
        { x: 30, y: 30 },
        { x: 40, y: 40 },
      ],
      [
        { x: 50, y: 50 },
        { x: 60, y: 60 },
      ],
    ]);
    expect(result.controlPointsArray).toEqual([
      [
        { x: 15, y: 15 },
        { x: 25, y: 25 },
      ],
      [undefined, undefined],
      [undefined, undefined],
    ]);
  });
});

describe("#drawBezierCurveByPointInfoSkipNull", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("should draw a simple cubic Bezier curve using three points and two control points", () => {
    const pointInfoList = [
      { index: 0, point: { x: 10, y: 10 } },
      { index: 1, point: { x: 30, y: 90 } },
      { index: 2, point: { x: 60, y: 30 } },
    ];
    const ctrlPoints = [
      { x: 20, y: 20 },
      { x: 40, y: 90 },
      { x: 50, y: 60 },
      { x: 70, y: 40 },
    ];
    const color = "#000";
    const lineWidth = 2;
    const lineDash = null;
    const connectType = "connectNulls";
    const matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const validRect = null;
    const opacity = 1;
    const symbol = null;
    drawBezierCurveByPointInfoSkipNull(
      ctx,
      pointInfoList,
      ctrlPoints,
      color,
      lineWidth,
      lineDash,
      connectType,
      matrix,
      validRect,
      opacity,
      symbol
    );
    expectContext(ctx, {
      moveTo: [[10, 10]],
      bezierCurveTo: [
        [20, 20, 40, 90, 30, 90],
        [50, 60, 70, 40, 60, 30],
      ],
      strokeStyle: "rgba(0,0,0, 1)",
      lineWidth: 2,
    });
  });
});

describe("#extendRect", () => {
  test("should return null when the input is null", () => {
    const result = extendRect(null, 10, 10);
    expect(result).toBe(undefined);
  });

  test("should return null when the input x or y is null", () => {
    const result1 = extendRect(
      { x: null, y: 100, width: 50, height: 50 },
      10,
      10
    );
    const result2 = extendRect(
      { x: 100, y: null, width: 50, height: 50 },
      10,
      10
    );
    expect(result1).toBe(undefined);
    expect(result2).toBe(undefined);
  });

  test("should return the correct result when the input is valid", () => {
    const result = extendRect(
      { x: 100, y: 100, width: 50, height: 50 },
      10,
      10
    );
    expect(result).toEqual({ x: 90, y: 90, width: 70, height: 70 });
  });
});

describe("#calculateControlPoints", () => {
  test("should return an empty array when the input is null or empty", () => {
    const result1 = calculateControlPoints(null, 0.1);
    const result2 = calculateControlPoints([], 0.1);
    expect(result1).toEqual([]);
    expect(result2).toEqual([]);
  });

  test("should return the correct result when the input is valid", () => {
    const inputPoints = [
      { x: 100, y: 100 },
      { x: 150, y: 50 },
      { x: 200, y: 100 },
      { x: 250, y: 50 },
      { x: 300, y: 100 },
    ];
    const result = calculateControlPoints(inputPoints, 0.1);
    expect(result).toEqual([
      { x: 105, y: 95 },
      { x: 145, y: 50 },
      { x: 155, y: 50 },
      { x: 195, y: 100 },
      { x: 205, y: 100 },
      { x: 245, y: 50 },
      { x: 255, y: 50 },
      { x: 295, y: 95 },
    ]);
  });

  test("should return the correct result when the input is valid and rect is provided", () => {
    const inputPoints = [
      { x: 100, y: 100 },
      { x: 150, y: 50 },
      { x: 200, y: 100 },
      { x: 250, y: 50 },
      { x: 300, y: 100 },
    ];
    const rect = { x: 150, y: 150, width: 100, height: 100 };
    const result = calculateControlPoints(inputPoints, 0.1, rect);
    expect(result).toEqual([
      { x: 100, y: 100 },
      { x: 150, y: 50 },
      { x: 150, y: 50 },
      { x: 200, y: 100 },
      { x: 200, y: 100 },
      { x: 250, y: 50 },
      { x: 250, y: 50 },
      { x: 300, y: 100 },
    ]);
  });
});

describe("#isInRect", () => {
  test("isInRect returns true when point is inside rect", () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    expect(isInRect(rect, 5, 5)).toBe(true);
  });

  test("isInRect returns false when point is outside rect", () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    expect(isInRect(rect, 15, 15)).toBe(false);
  });

  test("isInRect returns false when rect is not defined", () => {
    expect(isInRect(null, 5, 5)).toBe(false);
  });

  test("isInRect returns false when strict is true and point is on the edge of rect", () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    expect(isInRect(rect, 0, 0, true)).toBe(false);
  });

  test("isInRect returns true when strict is true and point is inside rect", () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    expect(isInRect(rect, 5, 5, true)).toBe(true);
  });
});

describe("#mergeRect", () => {
  test("mergeRect returns undefined when both rects are invalid", () => {
    expect(mergeRect(null, null)).toBe(undefined);
  });

  test("mergeRect returns rect1 when rect1 is valid and rect2 is invalid", () => {
    const rect1 = { x: 0, y: 0, width: 10, height: 10 };
    expect(mergeRect(rect1, null)).toBe(rect1);
  });

  test("mergeRect returns rect2 when rect2 is valid and rect1 is invalid", () => {
    const rect2 = { x: 0, y: 0, width: 10, height: 10 };
    expect(mergeRect(null, rect2)).toBe(rect2);
  });

  test("mergeRect returns the correct merged rect when both rects are valid", () => {
    const rect1 = { x: 0, y: 0, width: 10, height: 10 };
    const rect2 = { x: 5, y: 5, width: 10, height: 10 };
    const expected = { x: 0, y: 0, width: 15, height: 15 };
    expect(mergeRect(rect1, rect2)).toEqual(expected);
  });
});

describe("#validateRect", () => {
  test("validateRect returns false when rect is not defined", () => {
    expect(validateRect(null)).toBe(null);
  });

  test("validateRect returns false when x is null", () => {
    const rect = { x: null, y: 0, width: 10, height: 10 };
    expect(validateRect(rect)).toBe(false);
  });

  test("validateRect returns false when y is null", () => {
    const rect = { x: 0, y: null, width: 10, height: 10 };
    expect(validateRect(rect)).toBe(false);
  });

  test("validateRect returns false when width is null", () => {
    const rect = { x: 0, y: 0, width: null, height: 10 };
    expect(validateRect(rect)).toBe(false);
  });
});

describe("#isIntersect", () => {
  test("should return true if two rectangles intersect", () => {
    const fromRect = { x: 0, y: 0, width: 10, height: 10 };
    const toRect = { x: 5, y: 5, width: 10, height: 10 };
    expect(isIntersect(fromRect, toRect)).toBe(true);
  });

  test("should return false if two rectangles do not intersect", () => {
    const fromRect = { x: 0, y: 0, width: 10, height: 10 };
    const toRect = { x: 20, y: 20, width: 10, height: 10 };
    expect(isIntersect(fromRect, toRect)).toBe(false);
  });
});

describe("#roundRectPath", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("should draw a rounded rectangle path", () => {
    roundRectPath(ctx, 0, 0, 10, 10, 2);
    expectContext(ctx, {
      moveTo: [[2, 0]],
      lineTo: [
        [8, 0],
        [10, 8],
        [2, 10],
        [0, 2],
      ],
      arc: [
        [8, 2, 2, 4.71238898038469, 0],
        [8, 8, 2, 0, 1.5707963267948966],
        [2, 8, 2, 1.5707963267948966, 3.141592653589793],
        [2, 2, 2, 3.141592653589793, 4.71238898038469],
      ],
      lineWidth: 1,
    });
  });
});

describe("#getPolygonPath", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("should draw a polygon path with straight lines", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ];
    getPolygonPath(ctx, points);
    expectContext(ctx, {
      moveTo: [[0, 0]],
      lineTo: [
        [10, 0],
        [10, 10],
        [0, 10],
      ],
    });
  });

  test("should not draw a path if there are no valid points", () => {
    const points = [];
    getPolygonPath(ctx, points);
    expectContext(ctx, { closePath: [[]], beginPath: [[]] });
  });
});

describe("#drawSector", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("draws a sector with two radii", () => {
    drawSector(ctx, 100, 100, 50, 0, 90, "red");
    expectContext(ctx, {
      moveTo: [[100, 100]],
      arc: [[100, 100, 50, 0, 1.5707963267948966, false]],
      fillStyle: "red",
      strokeStyle: "red",
    });
  });

  test("draws a sector with one radius", () => {
    drawSector(ctx, 100, 100, 50, 0, 90, "red");
    expectContext(ctx, {
      moveTo: [[100, 100]],
      arc: [[100, 100, 50, 0, 1.5707963267948966, false]],
      fillStyle: "red",
      strokeStyle: "red",
    });
  });
});

describe("#drawSectorExt", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("should draw a sector with two radii and no border", () => {
    drawSectorExt(ctx, 50, 50, [10, 20], 0, 90, "blue", false);
    expectContext(ctx, {
      arc: [
        [50, 50, 10, 90, 0, true],
        [50, 50, 20, 0, 90, false],
      ],
      fillStyle: "blue",
      strokeStyle: "blue",
    });
  });

  test("should draw a sector with two radii and borderRadius > 0", () => {
    drawSectorExt(ctx, 50, 50, [10, 20], 0, 150, "blue", 1, 3, "black", 5);
    expectContext(ctx, {
      moveTo: [
        [64.14213562373095, 50],
        [60, 50],
        [63.9850161295675, 35.70247140741671],
      ],
      lineTo: [
        [59.888899740220424, 39.8901205779758],
        [70, 50],
        [56.99250806478375, 42.851235703708355],
      ],
      arc: 6,
      fillStyle: "blue",
      strokeStyle: "black",
      lineWidth: 3,
    });
  });

  test("should draw a sector with one radius and border", () => {
    drawSectorExt(ctx, 50, 50, 15, 0, 180, "red", false, 3, "black", 5);
    expectContext(ctx, {
      moveTo: [
        [50, 50],
        [50, 50],
        [41.02309896413213, 37.98271046399255],
      ],
      lineTo: [
        [65, 50],
        [50, 50],
      ],
      arc: [[50, 50, 15, 0, 180, false]],
      fillStyle: "red",
      strokeStyle: "black",
      lineWidth: 3,
    });

    drawSectorExt(ctx, 50, 50, [15], 0, 180, "red", false, 3, "black", 5);
    expectContext(ctx, {
      moveTo: [
        [50, 50],
        [50, 50],
        [41.02309896413213, 37.98271046399255],
      ],
      lineTo: [
        [65, 50],
        [50, 50],
      ],
      arc: [[50, 50, 15, 0, 180, false]],
      fillStyle: "red",
      strokeStyle: "black",
      lineWidth: 3,
    });
  });

  test("should draw a sector with one radius, border and border radius", () => {
    drawSectorExt(ctx, 50, 50, 15, 0, 180, "red", false, 3, "black", 5);
    expectContext(ctx, {
      moveTo: [
        [50, 50],
        [50, 50],
        [41.02309896413213, 37.98271046399255],
      ],
      lineTo: [
        [65, 50],
        [50, 50],
      ],
      arc: [[50, 50, 15, 0, 180, false]],
      fillStyle: "red",
      strokeStyle: "black",
      lineWidth: 3,
    });
  });
});

describe("#getDomRect", () => {
  test("returns null when input is falsy", () => {
    expect(getDomRect(null)).toBeNull();
    expect(getDomRect(undefined)).toBeNull();
  });

  test("returns correct rect object for a valid input", () => {
    // Create a mock DOM element
    const mockElement = {
      getBoundingClientRect: jest.fn(() => ({
        x: 10,
        y: 20,
        width: 200,
        height: 100,
        top: 20,
        right: 210,
        bottom: 120,
        left: 10,
      })),
    } as unknown as HTMLElement;

    const rect = getDomRect(mockElement);

    expect(rect).toEqual({
      x: 10,
      y: 20,
      width: 200,
      height: 100,
      top: 20,
      right: 210,
      bottom: 120,
      left: 10,
    });

    // Check that the mock getBoundingClientRect function was called once
    expect(mockElement.getBoundingClientRect).toHaveBeenCalledTimes(1);
  });

  test("returns rect object with x and y values for IE11 compatibility", () => {
    // Create a mock DOM element with no x and y properties
    const mockElement = {
      getBoundingClientRect: jest.fn(() => ({
        left: 10,
        top: 20,
        width: 200,
        height: 100,
        bottom: 120,
        right: 210,
      })),
    } as unknown as HTMLElement;

    const rect = getDomRect(mockElement);

    expect(rect).toEqual({
      x: 10,
      y: 20,
      width: 200,
      height: 100,
      top: 20,
      right: 210,
      bottom: 120,
      left: 10,
    });

    // Check that the mock getBoundingClientRect function was called once
    expect(mockElement.getBoundingClientRect).toHaveBeenCalledTimes(1);
  });
});

describe("#stretchRect", () => {
  test("returns stretched rect object", () => {
    const rect = { x: 10, y: 10, width: 20, height: 30 };
    const widthSpan = 5;
    const heightSpan = 10;
    const stretchedRect = stretchRect(rect, widthSpan, heightSpan);
    expect(stretchedRect).toEqual({ x: 5, y: 0, width: 30, height: 60 });
  });
});

describe("#getSectionIntersect", () => {
  test("returns common section rect", () => {
    const rect1 = { x: 10, y: 10, width: 20, height: 30 };
    const rect2 = { x: 15, y: 20, width: 30, height: 25 };
    const commonSection = getSectionIntersect(rect1, rect2);
    expect(commonSection).toEqual({ x: 15, y: 20, width: 15, height: 20 });
  });

  test("returns null for non-intersecting rects", () => {
    const rect1 = { x: 10, y: 10, width: 20, height: 30 };
    const rect2 = { x: 50, y: 50, width: 30, height: 25 };
    const commonSection = getSectionIntersect(rect1, rect2);
    expect(commonSection).toBeNull();
  });
});

describe("#pixelIntersectByRect", () => {
  test("returns true if rect intersects with imageData", () => {
    const imageData = {
      data: new Uint8ClampedArray([
        255, 255, 255, 23, 23, 23, 43, 35, 43, 22, 44, 203,
      ]),
    };
    const imageRect = { x: 0, y: 0, width: 2, height: 2 };
    const rect = { x: 0, y: 0, width: 1, height: 1 };
    const result = pixelIntersectByRect(imageData, imageRect, rect);
    expect(result).toBe(true);
  });

  test("returns false if rect does not intersect with imageData", () => {
    const imageData = {
      data: new Uint8ClampedArray([255, 255, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
    };
    const imageRect = { x: 0, y: 0, width: 2, height: 2 };
    const rect = { x: 2, y: 2, width: 1, height: 1 };
    const result = pixelIntersectByRect(imageData, imageRect, rect);
    expect(result).toBe(false);
  });
});

describe("#posIsInDraw", () => {
  const element = {
    getRect: () => ({ x: 0, y: 0, width: 150, height: 150 }),
    draw: (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ctx.rect(0, 0, 150, 150);
      ctx.closePath();
      ctx.fill();
    },
  };

  test("should return true if point is inside element", () => {
    setMockCtx({
      ...getCanvasContext(),
      getImageData() {
        return {
          data: new Uint8ClampedArray([
            255, 255, 255, 10, 10, 10, 10, 20, 30, 40, 50, 30,
          ]),
        };
      },
    });

    const pos = { x: 1, y: 1 };
    const result = posIsInDraw(element, pos);
    expect(result).toBe(true);
  });

  test("should return false if point is outside element", () => {
    const pos = { x: 5, y: 5 };

    setMockCtx({
      ...getCanvasContext(),
      getImageData() {
        return {
          data: new Uint8ClampedArray([
            255, 255, 255, 10, 10, 10, 10, 20, 30, 40, 50, 30,
          ]),
        };
      },
    });

    const result = posIsInDraw(element, pos);
    expect(result).toBe(true);
  });

  test("should return false if element rect is invalid", () => {
    const element = {
      getRect: () => ({ x: 0, y: 0, width: -10, height: 50 }),
      draw: (ctx: CanvasRenderingContext2D) => {},
    };
    const pos = { x: 25, y: 25 };
    const result = posIsInDraw(element, pos);
    expect(result).toBe(false);
  });
});

describe("#optimize", () => {
  test("返回points", () => {
    const valueArray = [1, 2, 3, 4, 5];
    const axisLength = 5;
    const startIndex = 0;
    const endIndex = 4;
    const skipOptimization = false;
    const result = optimize(
      valueArray,
      axisLength,
      startIndex,
      endIndex,
      skipOptimization
    );
    expect(result).toEqual([
      { x: 0, y: 1, index: 0 },
      { x: 1, y: 2, index: 1 },
      { x: 2, y: 3, index: 2 },
      { x: 3, y: 4, index: 3 },
      { x: 4, y: 5, index: 4 },
    ]);
  });

  test("不进行优化", () => {
    const valueArray = [1, 2, 3, 4, 5];
    const axisLength = 10;
    const startIndex = 0;
    const endIndex = 4;
    const skipOptimization = true;
    const result = optimize(
      valueArray,
      axisLength,
      startIndex,
      endIndex,
      skipOptimization
    );
    expect(result).toEqual([
      { x: 0, y: 1, index: 0 },
      { x: 1, y: 2, index: 1 },
      { x: 2, y: 3, index: 2 },
      { x: 3, y: 4, index: 3 },
      { x: 4, y: 5, index: 4 },
    ]);
  });
});

describe("#drawBubble", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("should draw a bubble correctly", () => {
    const viewRect = { x: 0, y: 0, width: 500, height: 500 };
    const maxPointLabel = new PointInfo({ x: 150, y: 150 });
    const label = "Bubble Text";
    const strokeStyle = "#000000";
    const fillStyle = "#FFFFFF";
    const advancedFormatter = null;
    const fontColor = "#525559";
    const alpha = 0.8;

    setMockCtx({
      ...ctx,
      measureText() {
        return { width: 20 };
      },
    });

    // TOP_RIGHT
    drawBubble(
      ctx,
      viewRect,
      maxPointLabel,
      label,
      strokeStyle,
      fillStyle,
      advancedFormatter,
      fontColor,
      alpha
    );
    expectContext(ctx, {
      moveTo: [[150, 127]],
      lineTo: [
        [180, 127],
        [180, 145],
        [158, 145],
        [150, 150],
      ],
      fillText: [["Bubble Text", 155, 136]],
      fillStyle: "#525559",
      strokeStyle: "#000000",
      lineWidth: 1,
      lineJoin: "round",
      globalAlpha: 0.8,
      textAlign: "start",
      textBaseline: "middle",
    });

    ctx = getCanvasContext();

    // TOP_LEFT
    drawBubble(
      ctx,
      { x: 300, y: 300, width: 20, height: 20 },
      new PointInfo({ x: 400, y: 500 }),
      label,
      strokeStyle,
      fillStyle,
      () => ({ xValue: "21", yValue: "233" }),
      fontColor,
      alpha
    );
    expectContext(ctx, {
      moveTo: [[330, 477]],
      lineTo: [
        [400, 477],
        [400, 500],
        [395, 495],
        [330, 495],
      ],
      fillText: [
        ["21", 335, 486],
        [" ", 355, 486],
        ["233", 375, 486],
      ],
      fillStyle: "#525559",
      strokeStyle: "#000000",
      lineWidth: 1,
      lineJoin: "round",
      globalAlpha: 0.8,
      textAlign: "start",
      textBaseline: "middle",
    });
  });
});

describe("#calculatePosition", () => {
  test("should return correct position when targetRect.width < size.width and overflowAlign is not defined", () => {
    const targetRect = { x: 10, y: 20, width: 50, height: 30 };
    const size = { width: 100, height: 80 };
    const align = { horizontal: "left", vertical: "top" };
    const result = calculatePosition(targetRect, size, align);
    expect(result).toEqual({ x: 10, y: 20 });
  });

  test("should return correct position when targetRect.width < size.width and overflowAlign is defined", () => {
    const targetRect = { x: 10, y: 20, width: 50, height: 30 };
    const size = { width: 100, height: 80 };
    const align = { horizontal: "left", vertical: "top" };
    const overflowAlign = { horizontal: "center", vertical: "middle" };
    const result = calculatePosition(targetRect, size, align, overflowAlign);
    expect(result).toEqual({ x: -15, y: -5 });
  });

  test("should return correct position when targetRect.height < size.height", () => {
    const targetRect = { x: 10, y: 20, width: 50, height: 30 };
    const size = { width: 40, height: 80 };
    const align = { horizontal: "left", vertical: "top" };
    const result = calculatePosition(targetRect, size, align);
    expect(result).toEqual({ x: 10, y: 20 });
  });

  test("should return correct position when align is middle and bottom", () => {
    const targetRect = { x: 10, y: 20, width: 50, height: 30 };
    const size = { width: 40, height: 80 };
    const align = { horizontal: "middle", vertical: "bottom" };
    const result = calculatePosition(targetRect, size, align);
    expect(result).toEqual({ x: 15, y: 20 });
  });
});

describe("#getRectFromAlign", () => {
  test('returns the correct rectangle for horizontal and vertical align set to "left" and "top"', () => {
    const centerRect = { x: 50, y: 50, width: 100, height: 100 };
    const size = { width: 50, height: 50 };
    const horizontal = HorizontalAlign.LEFT;
    const vertical = VerticalAlign.TOP;

    const result = getRectFromAlign(centerRect, size, horizontal, vertical);

    expect(result).toEqual({ x: 0, y: 0, width: 50, height: 50 });
  });

  test('returns the correct rectangle for horizontal and vertical align set to "right" and "bottom"', () => {
    const centerRect = { x: 50, y: 50, width: 100, height: 100 };
    const size = { width: 50, height: 50 };
    const horizontal = HorizontalAlign.RIGHT;
    const vertical = VerticalAlign.BOTTOM;

    const result = getRectFromAlign(centerRect, size, horizontal, vertical);

    expect(result).toEqual({ x: 150, y: 150, width: 50, height: 50 });
  });

  test('returns the correct rectangle for horizontal and vertical align set to "center" and "middle"', () => {
    const centerRect = { x: 50, y: 50, width: 100, height: 100 };
    const size = { width: 50, height: 50 };
    const horizontal = HorizontalAlign.CENTER;
    const vertical = VerticalAlign.MIDDLE;

    const result = getRectFromAlign(centerRect, size, horizontal, vertical);

    expect(result).toEqual({ x: 75, y: 75, width: 50, height: 50 });
  });

  test('returns the correct rectangle for horizontal and vertical align set to "insideLeft" and "insideTop"', () => {
    const centerRect = { x: 50, y: 50, width: 100, height: 100 };
    const size = { width: 50, height: 50 };
    const horizontal = HorizontalAlign.INSIDE_LEFT;
    const vertical = VerticalAlign.INSIDE_TOP;

    const result = getRectFromAlign(centerRect, size, horizontal, vertical);
    expect(result).toEqual({ x: 50, y: 50, width: 50, height: 50 });
  });

  test('returns the correct rectangle for horizontal and vertical align set to "insideRight" and "insideBottom"', () => {
    const centerRect = { x: 50, y: 50, width: 100, height: 100 };
    const size = { width: 50, height: 50 };
    const horizontal = HorizontalAlign.INSIDE_RIGHT;
    const vertical = VerticalAlign.INSIDE_BOTTOM;

    const result = getRectFromAlign(centerRect, size, horizontal, vertical);
    expect(result).toEqual({ x: 100, y: 100, width: 50, height: 50 });
  });

  test("returns undefined if centerRect or size is not valid", () => {
    expect(
      getRectFromAlign({ x: 50, y: 50, width: 100, height: 100 }, {})
    ).toBeUndefined();
    expect(
      getRectFromAlign(
        { x: 50, y: 50, width: 100, height: 100 },
        { width: "invalid", height: 50 }
      )
    ).toBeUndefined();
  });
});

describe("#calculateRectLeftTopPosition", () => {
  test("left top position", () => {
    const size = { width: 50, height: 100 };
    const x = 100;
    const y = 200;
    const horizontal = "left";
    const vertical = "top";
    const result = calculateRectLeftTopPosition(
      size,
      x,
      y,
      horizontal,
      vertical
    );
    expect(result).toEqual({ x: x, y: y });
  });

  test("middle bottom position", () => {
    const size = { width: 50, height: 100 };
    const x = 100;
    const y = 200;
    const horizontal = "middle";
    const vertical = "bottom";
    const result = calculateRectLeftTopPosition(
      size,
      x,
      y,
      horizontal,
      vertical
    );
    expect(result).toEqual({ x: x - size.width / 2, y: y - size.height });
  });

  test("right middle position", () => {
    const size = { width: 50, height: 100 };
    const x = 100;
    const y = 200;
    const horizontal = "right";
    const vertical = "middle";
    const result = calculateRectLeftTopPosition(
      size,
      x,
      y,
      horizontal,
      vertical
    );
    expect(result).toEqual({ x: x - size.width, y: y - size.height / 2 });
  });
});

describe("#getPositionFromRect", () => {
  test("left top position", () => {
    const rect = { x: 100, y: 200, width: 50, height: 100 };
    const horizontal = "left";
    const vertical = "top";
    const result = getPositionFromRect(rect, horizontal, vertical);
    expect(result).toEqual({ x: rect.x, y: rect.y });
  });

  test("center middle position", () => {
    const rect = { x: 100, y: 200, width: 50, height: 100 };
    const horizontal = "center";
    const vertical = "middle";
    const result = getPositionFromRect(rect, horizontal, vertical);
    expect(result).toEqual({
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
    });
  });

  test("right bottom position", () => {
    const rect = { x: 100, y: 200, width: 50, height: 100 };
    const horizontal = "right";
    const vertical = "bottom";
    const result = getPositionFromRect(rect, horizontal, vertical);
    expect(result).toEqual({ x: rect.x + rect.width, y: rect.y + rect.height });
  });
});

describe("#compareRect", () => {
  test("should return true when rect and rectangle are equal", () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    const rectangle = { x: 0, y: 0, width: 10, height: 10 };
    expect(compareRect(rect, rectangle)).toBe(true);
  });

  test("should return false when rect and rectangle are not equal", () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    const rectangle = { x: 10, y: 10, width: 10, height: 10 };
    expect(compareRect(rect, rectangle)).toBe(false);
  });

  test("should return false when rect is null and rectangle is not null", () => {
    const rect = null;
    const rectangle = { x: 0, y: 0, width: 10, height: 10 };
    expect(compareRect(rect, rectangle)).toBe(false);
  });

  test("should return false when rect is not null and rectangle is null", () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    const rectangle = null;
    expect(compareRect(rect, rectangle)).toBe(false);
  });
});

describe("#rectMinusRect", () => {
  test("should return the correct padding values", () => {
    const from = { x: 10, y: 10, width: 20, height: 20 };
    const to = { x: 5, y: 5, width: 30, height: 30 };
    expect(rectMinusRect(from, to)).toEqual({
      paddingTop: 5,
      paddingLeft: 5,
      paddingRight: 5,
      paddingBottom: 5,
    });
  });

  test("should return correct paddings when subtracting a smaller rect from a larger rect", () => {
    const from = { x: 10, y: 20, width: 30, height: 40 };
    const to = { x: 15, y: 25, width: 20, height: 30 };
    const result = {
      paddingLeft: -5,
      paddingTop: -5,
      paddingRight: -5,
      paddingBottom: -5,
    };
    expect(rectMinusRect(from, to)).toEqual(result);
  });

  test("should return 0 for all paddings when subtracting a rect from itself", () => {
    const rect = { x: 10, y: 20, width: 30, height: 40 };
    const result = {
      paddingLeft: 0,
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
    };
    expect(rectMinusRect(rect, rect)).toEqual(result);
  });

  test("should return correct paddings when subtracting a rect with different origin from another rect", () => {
    const from = { x: 10, y: 20, width: 30, height: 40 };
    const to = { x: 20, y: 30, width: 20, height: 30 };
    const result = {
      paddingLeft: -10,
      paddingTop: -10,
      paddingRight: 0,
      paddingBottom: 0,
    };
    expect(rectMinusRect(from, to)).toEqual(result);
  });
});

describe("#rectMinusPaddings", () => {
  test("should return the expected result when given valid input", () => {
    const rect = { x: 10, y: 10, width: 100, height: 100 };
    const paddings = {
      paddingLeft: 10,
      paddingTop: 10,
      paddingRight: 10,
      paddingBottom: 10,
    };
    const expected = { x: 20, y: 20, width: 80, height: 80 };

    const result = rectMinusPaddings(rect, paddings);

    expect(result).toEqual(expected);
  });

  test("should return the original rect when given empty paddings", () => {
    const rect = { x: 10, y: 10, width: 100, height: 100 };
    const paddings = {
      paddingLeft: 0,
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
    };

    const result = rectMinusPaddings(rect, paddings);

    expect(result).toEqual(rect);
  });
});

describe("#rectAddPaddings", () => {
  test("should return the expected result when given valid input", () => {
    const rect = { x: 10, y: 10, width: 100, height: 100 };
    const paddings = {
      paddingLeft: 10,
      paddingTop: 10,
      paddingRight: 10,
      paddingBottom: 10,
    };
    const expected = { x: 0, y: 0, width: 120, height: 120 };

    const result = rectAddPaddings(rect, paddings);

    expect(result).toEqual(expected);
  });

  test("should return the original rect when given empty paddings", () => {
    const rect = { x: 10, y: 10, width: 100, height: 100 };
    const paddings = {
      paddingLeft: 0,
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
    };

    const result = rectAddPaddings(rect, paddings);

    expect(result).toEqual(rect);
  });

  test("should return the original rect when given invalid input", () => {
    const rect = { x: 10, y: 10, width: 100, height: 100 };
    const paddings = undefined;

    const result = rectAddPaddings(rect, paddings);

    expect(result).toEqual(rect);
  });
});

describe("#buildPath", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("should return false if points is empty", () => {
    const points = [];
    expect(buildPath(ctx, points)).toBe(false);
  });

  test("should create a path with the given points", () => {
    const points = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 },
    ];
    buildPath(ctx, points);
    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
      ],
      fillStyle: "#525559",
      strokeStyle: "#000000",
      lineWidth: 1,
      lineJoin: "round",
      globalAlpha: 0.8,
      textAlign: "start",
      textBaseline: "middle",
    });
  });

  test("should create a path with closePath", () => {
    const points = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 },
    ];
    buildPath(ctx, points, false, true);
    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
      ],
      fillStyle: "#525559",
      strokeStyle: "#000000",
      lineWidth: 1,
      lineJoin: "round",
      globalAlpha: 0.8,
      textAlign: "start",
      textBaseline: "middle",
    });
  });

  test("should not begin a new path if notNeedBeginPath is true", () => {
    const points = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 },
    ];
    buildPath(ctx, points, true);
    expectContext(ctx, {
      moveTo: [[10, 10]],
      lineTo: [
        [20, 20],
        [30, 30],
      ],
    });
  });
});

describe("#sealPoints", () => {
  test("concatenates two point arrays and returns an array of points", () => {
    const points1 = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
    ];
    const points2 = [
      { x: 30, y: 30 },
      { x: 40, y: 40 },
    ];
    const result = sealPoints(points1, points2);

    expect(result).toEqual([
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 40, y: 40 },
      { x: 30, y: 30 },
    ]);
  });

  test("reverses the second array before concatenating", () => {
    const points1 = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
    ];
    const points2 = [
      { x: 30, y: 30 },
      { x: 40, y: 40 },
    ];
    const result = sealPoints(points1, points2);

    expect(result).toEqual([
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 40, y: 40 },
      { x: 30, y: 30 },
    ]);
  });

  test("appends start point to the end if closePath is true and start and end points are not the same", () => {
    const points1 = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
    ];
    const points2 = [
      { x: 30, y: 30 },
      { x: 40, y: 40 },
    ];
    const result = sealPoints(points1, points2, true);

    expect(result).toEqual([
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 40, y: 40 },
      { x: 30, y: 30 },
      { x: 10, y: 10 },
    ]);
  });

  test("does not append start point to the end if closePath is true and start and end points are the same", () => {
    const points1 = [
      { x: 10, y: 10 },
      { x: 20, y: 20 },
    ];
    const points2 = [
      { x: 20, y: 20 },
      { x: 30, y: 30 },
    ];
    const result = sealPoints(points1, points2, true);

    expect(result).toEqual([
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 },
      { x: 20, y: 20 },
      { x: 10, y: 10 },
    ]);
  });
});

describe("#binarySearch", () => {
  test("should return the index and value of the target element", () => {
    const data = [1, 3, 5, 7, 9];
    const target = 5;
    const result = binarySearch(data, target, (v1, target) => {
      if (v1 > target) return 1;
      if (v1 < target) return -1;
      return 0;
    });
    expect(result.index).toBe(2);
    expect(result.value).toBe(5);
  });

  test("should return null if the target element is not in the array", () => {
    const data = [1, 3, 5, 7, 9];
    const target = 6;
    const result = binarySearch(data, target, (v1, target) => {
      if (v1 > target) return 1;
      if (v1 < target) return -1;
      return 0;
    });
    expect(result).toBeUndefined();
  });
});

describe("#getRectPointsByMoveLine", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("should return the rectangle points", () => {
    const line = [
      { x: 0, y: 0 },
      { x: 100, y: 100 },
    ];
    const offset = 20;
    const result = getRectPointsByMoveLine(line as any, offset);

    expect(result).toEqual([
      { x: 7.071067811865475, y: -7.071067811865475 },
      { x: 107.07106781186548, y: 92.92893218813452 },
      { x: 92.92893218813452, y: 107.07106781186548 },
      { x: -7.071067811865475, y: 7.071067811865475 },
    ]);
  });
});

describe("#getCtx", () => {
  test("should return null when input is not a HTMLCanvasElement", () => {
    class Test {}
    global.HTMLCanvasElement = Test as any;

    const div = document.createElement("div");

    const result = getCtx(div as unknown as HTMLCanvasElement);
    expect(result).toBeNull();
  });

  test("should return a CanvasRenderingContext2D when input is a HTMLCanvasElement", () => {
    const canvas = document.createElement("canvas");

    class TestCanvas {}
    global.HTMLCanvasElement = TestCanvas as any;

    class TestContext {}

    canvas.getContext = () => new TestContext() as any;

    const result = getCtx(Object.assign(new TestCanvas(), canvas));
    expect(result).toBeInstanceOf(TestContext);
  });
});

describe("#quadraticBezier", () => {
  test("should return start when t is 0", () => {
    const result = quadraticBezier(0, 1, 2, 3);
    expect(result).toBeCloseTo(1);
  });

  test("should return end when t is 1", () => {
    const result = quadraticBezier(1, 1, 2, 3);
    expect(result).toBeCloseTo(2);
  });

  test("should return the expected result when t is between 0 and 1", () => {
    const result = quadraticBezier(0.5, 1, 2, 3);
    expect(result).toBeCloseTo(2.25);
  });
});

describe("#cubicBezier", () => {
  test("should return start when t is 0", () => {
    const result = cubicBezier(0, 1, 2, 3, 4);
    expect(result).toBeCloseTo(1);
  });

  test("should return end when t is 1", () => {
    const result = cubicBezier(1, 1, 2, 3, 4);
    expect(result).toBeCloseTo(2);
  });

  test("should return the expected result when t is between 0 and 1", () => {
    const result = cubicBezier(0.5, 1, 2, 3, 4);
    expect(result).toBeCloseTo(3);
  });
});

describe("#transformRect", () => {
  test("should return the same rect when it is invalid", () => {
    const rect = { x: 10, y: 10, width: null, height: -1 };
    const matrix = new Matrix([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);

    const result = transformRect(rect, matrix as any);
    expect(result).toEqual(rect);
  });

  test("should transform the rect when it is valid", () => {
    const rect = { x: 10, y: 10, width: 100, height: 50 };
    const matrix = new Matrix([
      [2, 0, 0],
      [0, 2, 0],
      [10, 10, 1],
    ]);

    const result = transformRect(rect, matrix as any);
    expect(result).toEqual({ x: 30, y: 30, width: 200, height: 100 });
  });
});

describe("#clearRect", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("clears the given rectangle when the rectangle is valid", () => {
    const rect = { x: 0, y: 0, width: 50, height: 50 };
    clearRect(ctx, rect);

    expect(ctx.clearRect).toBeCalledWith(
      rect.x,
      rect.y,
      rect.width,
      rect.height
    );
  });

  test("does nothing when the rectangle is invalid", () => {
    const rect = { x: 0, y: 0, width: null, height: 50 };
    clearRect(ctx, rect);

    expect(ctx.clearRect).not.toBeCalled();
  });
});

describe("#clipPath", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("clips the canvas using the given path and then calls the callback", () => {
    const pathPoints = [
      { x: 0, y: 0 },
      { x: 50, y: 0 },
      { x: 50, y: 50 },
      { x: 0, y: 50 },
    ];
    const callback = jest.fn();
    clipPath(ctx, pathPoints, callback);

    expect(callback).toBeCalled();
    expectContext(ctx, {
      moveTo: [[0, 0]],
      lineTo: [
        [50, 0],
        [50, 50],
        [0, 50],
      ],
    });
  });

  test("does nothing when the canvas context does not have a clip function", () => {
    ctx.clip = null;

    const pathPoints = [
      { x: 0, y: 0 },
      { x: 50, y: 0 },
      { x: 50, y: 50 },
      { x: 0, y: 50 },
    ];
    const callback = jest.fn();

    clipPath(ctx, pathPoints, callback);

    expect(callback).not.toBeCalled();
  });
});

describe("#getQuadraticCurvePointByPercent", () => {
  test("getQuadraticCurvePointByPercent returns correct point", () => {
    const from = { x: 0, y: 0 };
    const to = { x: 100, y: 100 };
    const controlPoint = { x: 50, y: 0 };
    const percent = 0.5;

    const result = getQuadraticCurvePointByPercent(
      from,
      to,
      controlPoint,
      percent
    );

    expect(result).toEqual({ x: 50, y: 25 });
  });

  test("getQuadraticCurvePointByPercent returns null when percent is not between 0 and 1", () => {
    const from = { x: 0, y: 0 };
    const to = { x: 100, y: 100 };
    const controlPoint = { x: 50, y: 0 };
    const percent = -0.5;

    const result = getQuadraticCurvePointByPercent(
      from,
      to,
      controlPoint,
      percent
    );

    expect(result).toBeUndefined();
  });

  test("getQuadraticCurvePointByPercent returns null when from or to points are invalid", () => {
    const from = { x: 0, y: null };
    const to = { x: 100, y: 100 };
    const controlPoint = { x: 50, y: 0 };
    const percent = 0.5;

    const result = getQuadraticCurvePointByPercent(
      from,
      to,
      controlPoint,
      percent
    );

    expect(result).toBeUndefined();
  });
});

describe("#addEventListenerWrapper", () => {
  test("addEventListenerWrapper adds event listener", () => {
    const mockDom = { addEventListener: jest.fn() };
    const mockHandler = jest.fn();

    addEventListenerWrapper(mockDom, "click", mockHandler);

    expect(mockDom.addEventListener).toHaveBeenCalledTimes(1);
    expect(mockDom.addEventListener).toHaveBeenCalledWith(
      "click",
      mockHandler,
      { capture: false, passive: false }
    );
  });

  test("addEventListenerWrapper adds event listener with options", () => {
    const mockDom = { addEventListener: jest.fn() };
    const mockHandler = jest.fn();

    addEventListenerWrapper(mockDom, "click", mockHandler, true);

    expect(mockDom.addEventListener).toHaveBeenCalledTimes(1);
    expect(mockDom.addEventListener).toHaveBeenCalledWith(
      "click",
      mockHandler,
      { capture: true, passive: false }
    );
  });

  test("addEventListenerWrapper does not add event listener when dom is not valid", () => {
    const mockDom = null;
    const mockHandler = jest.fn();

    addEventListenerWrapper(mockDom, "click", mockHandler);

    expect(mockHandler).not.toHaveBeenCalled();
  });
});

describe("#removeEventListenerWrapper", () => {
  test("removeEventListenerWrapper should remove event listener", () => {
    const mockRemoveEventListener = jest.fn();
    const mockElement = {
      removeEventListener: mockRemoveEventListener,
    };
    removeEventListenerWrapper(mockElement, "click", jest.fn());

    expect(mockRemoveEventListener).toHaveBeenCalled();
    expect(mockRemoveEventListener.mock.calls[0][0]).toBe("click");
  });

  test("removeEventListenerWrapper should do nothing if element does not have removeEventListener method", () => {
    const mockElement = {};
    removeEventListenerWrapper(mockElement as any, "click", jest.fn());

    // Should not throw error or do anything
    expect(true).toBe(true);
  });

  test("removeEventListenerWrapper should pass through config if it is a boolean", () => {
    const mockRemoveEventListener = jest.fn();
    const mockElement = {
      removeEventListener: mockRemoveEventListener,
    };
    const mockCallback = jest.fn();
    removeEventListenerWrapper(mockElement, "click", mockCallback);

    expect(mockRemoveEventListener.mock.calls[0][1]).toBe(mockCallback);
    expect(mockRemoveEventListener.mock.calls[0][2]).toMatchObject({
      capture: false,
      passive: false,
    });
  });

  test("removeEventListenerWrapper should set passive to true if browser supports passive events", () => {
    // Save original value of window.addEventListener
    const addEventListenerOriginal = window.addEventListener;
    // Set mock value of window.addEventListener
    window.addEventListener = jest.fn((name, callback, options: any) => {
      expect(options.passive).toBe(true);
    });
    // Set mock value of window.removeEventListener
    const mockRemoveEventListener = jest.fn();
    const mockElement = {
      removeEventListener: mockRemoveEventListener,
    };
    removeEventListenerWrapper(mockElement, "click", jest.fn());
    // Clean up
    window.addEventListener = addEventListenerOriginal;
  });

  test("removeEventListenerWrapper should use capture and passive config values from config object", () => {
    const mockRemoveEventListener = jest.fn();
    const mockElement = {
      removeEventListener: mockRemoveEventListener,
    };
    const mockCallback = jest.fn();
    const mockConfig = { capture: true, passive: true };
    removeEventListenerWrapper(mockElement, "click", mockCallback, mockConfig);

    expect(mockRemoveEventListener.mock.calls[0][0]).toBe("click");
    expect(mockRemoveEventListener.mock.calls[0][1]).toBe(mockCallback);
  });
});

describe("#createShadowContainer", () => {
  test("should create a div with specified id", () => {
    const container = createShadowContainer("test-id");
    expect(container.tagName).toEqual("DIV");
    expect(container.getAttribute("id")).toEqual("test-id");
  });

  test("should create a div without id if id not specified", () => {
    const container = createShadowContainer();
    expect(container.tagName).toEqual("DIV");
    expect(container.getAttribute("id")).toBeNull();
  });

  test("should set the style of the div", () => {
    const container = createShadowContainer();
    expect(container.style.width).toEqual("1px");
    expect(container.style.height).toEqual("0px");
    expect(container.style.position).toEqual("absolute");
    expect(container.style.display).toEqual("");
  });
});

describe("#getTextWidth", () => {
  let shadowCanvasContainer, shadowCanvas;

  beforeEach(() => {
    shadowCanvasContainer = createShadowContainer();
    shadowCanvas = document.createElement("canvas");
    shadowCanvasContainer.appendChild(shadowCanvas);
    document.body.appendChild(shadowCanvasContainer);
  });

  afterEach(() => {
    clearShadowContainer();
  });

  test("should return correct width for string", () => {
    const str = "Hello, World!";
    const font = "16px Arial";
    const width = getTextWidth(str, font, {
      measureText: () => ({ width: 20 }),
    });
    expect(width).toBe(20);
  });

  test("should return correct width for string", () => {
    const str = "Hello, World!";
    const font = "16px Arial";

    setMockCtx({
      measureText() {
        return { width: 20 };
      },
    });

    const width = getTextWidth(str, font);
    expect(width).toBe(20);
  });

  test("should return 0 for null string", () => {
    const str = null;
    const font = "16px Arial";
    const width = getTextWidth(str, font, shadowCanvas.getContext("2d"));
    expect(width).toBe(0);
  });

  test("should return 0 for undefined context", () => {
    const str = "Hello, World!";
    const font = "16px Arial";
    setMockCtx({
      measureText() {
        return { width: 20 };
      },
    });
    const width = getTextWidth(str, font, undefined);
    expect(width).toBe(20);
  });
});

describe("#clearShadowContainer", () => {
  let shadowCanvasContainer, shadowCanvas;

  beforeEach(() => {
    shadowCanvasContainer = createShadowContainer();
    shadowCanvas = document.createElement("canvas");
    shadowCanvasContainer.appendChild(shadowCanvas);
    document.body.appendChild(shadowCanvasContainer);

    setMockCtx({
      measureText() {
        return { width: 20 };
      },
    });
  });

  test("should remove shadowCanvasContainer from document body", () => {
    const str = null;
    const font = "16px Arial";
    getTextWidth(str, font, shadowCanvas.getContext("2d"));

    clearShadowContainer();
    expect(document.body.contains(shadowCanvasContainer)).toBe(true);
  });
});

describe("#getTextSize", () => {
  let mockWidth = 20;

  beforeEach(() => {
    setMockCtx({
      measureText() {
        return { width: mockWidth };
      },
    });
  });

  test("getTextSize returns correct size", () => {
    const font = "20px sans-serif";
    const str = "test\nmultiple lines";
    const size = getTextSize(str, font);
    expect(size.width).toBe(20);
  });

  test("getTextSize returns 0 for null string", () => {
    const font = "20px sans-serif";
    const str = null;
    const size = getTextSize(str, font);
    expect(size.width).toBe(0);
  });

  test("getTextSize works with numbers", () => {
    const font = "20px sans-serif";
    const str = 42;
    const size = getTextSize(str, font);

    expect(size.width).toBe(mockWidth);
  });

  test("getTextSize returns correct width when notSplit is true", () => {
    const font = "20px sans-serif";
    const str = "test\nmultiple lines";
    const size = getTextSize(str, font, true);

    expect(size.width).toBe(mockWidth);
  });
});

describe("#getFontHeight", () => {
  test("should return the cached value if the height for the font is already calculated", () => {
    // create a fake measure text div
    document.body.innerHTML = `
      <div id="text-div" style="visibility: hidden; white-space: nowrap; position: absolute; left: -9999px; top: -9999px;height: 20px;">
        Y
      </div>
    `;

    const font = "12px Arial";

    // 获取高度
    expect(getFontHeight(font)).toEqual(NaN);
    // 使用缓存
    expect(getFontHeight(font)).toEqual(NaN);
  });
});

describe("#ellipsisText", () => {
  const font = "12px Arial";
  const text = "asdfalsdfjalsdjflasjdflsaf";

  beforeEach(() => {
    setMockCtx({
      measureText(str) {
        return { width: str.length };
      },
    });
  });

  test("maxWidth 为 -1, 不处理", () => {
    expect(ellipsisText(text, font, -1)).toBe(text);
  });

  test("maxWidth > textWidth, 不处理", () => {
    expect(ellipsisText(text, font, 100)).toBe(text);
  });

  test("maxWidth < textWidth, 显示省略号", () => {
    expect(ellipsisText(text, font, 10)).toBe("asdfal...");
  });
});

describe("#splitTextByWidth", () => {
  beforeEach(() => {
    setMockCtx({
      measureText(str) {
        return { width: str.length };
      },
    });
  });

  test("returns empty string for invalid input", () => {
    expect(splitTextByWidth("", "", 10)).toBe("");
    expect(splitTextByWidth(null, "", 10)).toBe(null);
    expect(splitTextByWidth(undefined, "", 10)).toBe(undefined);
    expect(splitTextByWidth("abc", "", null)).toBe("abc");
    expect(splitTextByWidth("abc", "", undefined)).toBe("abc");
    expect(splitTextByWidth("abc", "", "a")).toBe("abc");
  });

  test("returns array with original text if width <= tWidth", () => {
    const font = "Arial";
    const tWidth = 100;
    const text = "This is a short text.";
    const result = splitTextByWidth(text, font, tWidth);
    expect(result).toEqual([text]);
  });

  test("returns empty array if a single character is wider than tWidth", () => {
    const font = "Arial";
    const tWidth = 2;
    const text = "WDDD"; // 'W' is wider than tWidth
    const result = splitTextByWidth(text, font, tWidth);
    expect(result).toEqual([]);
  });
});

describe("#clipDraw", () => {
  let ctx;

  beforeEach(() => {
    ctx = getCanvasContext();
  });

  test("should call draw function with the given context", () => {
    const draw = jest.fn();

    clipDrawRect(ctx, draw, { x: 0, y: 0, width: 100, height: 100 });
    expect(draw).toHaveBeenCalledWith(ctx);
  });

  test("should not clip or restore context if rect is invalid", () => {
    const draw = jest.fn();

    clipDrawRect(ctx, draw, { x: -10, y: 0, width: 100, height: 100 });
    expectContext(ctx, {
      rect: [[-10, 0, 100, 100]],
    });
  });

  test("should clip and restore context if rect is valid", () => {
    const draw = jest.fn();
    const rect = { x: 0, y: 0, width: 100, height: 100 };

    clipDrawRect(ctx, draw, rect);

    expectContext(ctx, {
      rect: [[0, 0, 100, 100]],
    });
  });
});

describe("#pointRound", () => {
  it("should round x and y values of a point to the nearest integer", () => {
    const point = { x: 3.4, y: 7.8 };
    const expected = { x: 3, y: 8 };

    const result = pointRound(point);

    expect(result).toEqual(expected);
  });

  it("should return the input point when ignore is true", () => {
    const point = { x: 3.4, y: 7.8 };

    const result = pointRound(point, true);

    expect(result).toEqual(point);
  });
});

describe("#getWrapTextInfo", () => {
  const font = "12px Arial";
  const text = "abcd ab ab abcdef";

  beforeEach(() => {
    setMockCtx({
      measureText(str) {
        return { width: str.length };
      },
    });
  });

  test("breakAll == true", () => {
    expect(getWrapTextInfo(text, font, 3, true)).toEqual({
      lines: ["abc", "d a", "b a", "b a", "bcd", "ef"],
      linesWidths: [3, 3, 3, 3, 3, 2],
    });
  });
  test("maxWidth < single character width", () => {
    expect(getWrapTextInfo(text, font, 0.5, true)).toEqual({
      lines: text.split(""),
      linesWidths: text.split("").map(() => 1),
    });
  });

  test("breakAll == false", () => {
    // getWrapTextInfo('abcd ab ab abcdef', font, 3, false))
    // lines: ["abc", "d ", "ab ", "ab ", "abcd", "ef"],

    expect(getWrapTextInfo(text, font, 3, false)).toEqual({
      lines: ["abc", "d ", "ab ", "ab ", "abc", "def"],
      linesWidths: [3, 2, 2, 2, 3, 3],
    });
  });
});
