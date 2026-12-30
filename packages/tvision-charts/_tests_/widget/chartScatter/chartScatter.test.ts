import { describe, expect, test, vi } from 'vitest';
import ChartScatter, {
  DEFAULT_SYMBOL_SIZE,
  parseScatterData,
  parseScatterItem,
} from "@tvision-charts/src/widget/chartScatter/chartScatter";
import { Matrix, getTranslateMatrix } from "@tvision-charts/src/utils/matrixUtil";

const eventHandler = { dispatchPropertyChangeEvent: () => undefined } as any;

function createScatter(serie: any = {}) {
  return new ChartScatter({} as any, serie, eventHandler);
}

/** 用单位矩阵建点，逻辑坐标即画布坐标，便于断言 */
function createScatterWithPoints(data: any[], symbolSize?: number) {
  const scatter = createScatter({ data, symbolSize });
  scatter.setMatrix(new Matrix(), true);
  scatter.calculatePointInfo();
  return scatter;
}

describe("ChartScatter 二维数对数据解析", () => {
  test("数值数对", () => {
    expect(parseScatterItem([10.0, 8.04])).toEqual({
      x: 10.0,
      y: 8.04,
      valid: true,
    });
  });

  test("字符串形式的数值", () => {
    expect(parseScatterItem(["10.0", "8.04"])).toEqual({
      x: 10.0,
      y: 8.04,
      valid: true,
    });
  });

  test("带包装对象的数据项", () => {
    expect(parseScatterItem({ value: [10.0, 8.04] })).toEqual({
      x: 10.0,
      y: 8.04,
      valid: true,
    });
  });

  test("负数与零", () => {
    expect(parseScatterItem([-3, 0])).toEqual({ x: -3, y: 0, valid: true });
  });

  test.each([
    ["null", null],
    ["undefined", undefined],
    ["长度不足", [1]],
    ["空数组", []],
    ["非数组", 5],
    ["x 分量非法", ["abc", 1]],
    ["y 分量非法", [1, "abc"]],
    ["NaN 分量", [NaN, 1]],
    ["Infinity 分量", [Infinity, 1]],
    ["null 分量", [null, 1]],
  ])("非法数据项被标记为无效：%s", (_label, item) => {
    expect(parseScatterItem(item as any).valid).toBe(false);
  });

  test("无效项保留占位，index 与用户传入下标一致", () => {
    const values = parseScatterData([[1, 2], null, [3, 4]]);
    expect(values).toHaveLength(3);
    expect(values[0].valid).toBe(true);
    expect(values[1].valid).toBe(false);
    expect(values[2]).toEqual({ x: 3, y: 4, valid: true });
  });

  test("空数据与非数组不抛错", () => {
    expect(parseScatterData([])).toEqual([]);
    expect(parseScatterData(undefined)).toEqual([]);
    expect(parseScatterData(null)).toEqual([]);
  });
});

describe("ChartScatter 取值范围", () => {
  const data = [
    [10.0, 8.04],
    [1.05, 3.33],
    [14.0, 8.96],
    [8.07, 6.95],
  ];

  test("x 分量范围", () => {
    const scatter = createScatter({ data });
    expect(scatter.getXValueRange()).toEqual({
      min: 1.05,
      max: 14.0,
      validate: true,
    });
  });

  test("y 分量范围", () => {
    const scatter = createScatter({ data });
    expect(scatter.getAreaValueRange()).toEqual({
      min: 3.33,
      max: 8.96,
      validate: true,
    });
  });

  test("忽略传入的索引窗口，始终返回全量范围", () => {
    const scatter = createScatter({ data });
    expect(scatter.getAreaValueRange(0, 0)).toEqual(
      scatter.getAreaValueRange()
    );
  });

  test("无效项不参与范围计算", () => {
    const scatter = createScatter({ data: [[1, 2], null, [5, 6]] });
    expect(scatter.getXValueRange()).toEqual({
      min: 1,
      max: 5,
      validate: true,
    });
  });

  test("空数据返回 validate: false", () => {
    const scatter = createScatter({ data: [] });
    expect(scatter.getXValueRange().validate).toBe(false);
    expect(scatter.getAreaValueRange().validate).toBe(false);
  });
});

describe("ChartScatter symbolSize", () => {
  test("采用配置的直径", () => {
    expect(createScatter({ symbolSize: 20 }).getSymbolSize()).toBe(20);
  });

  test("未配置时回退默认直径", () => {
    expect(createScatter({}).getSymbolSize()).toBe(DEFAULT_SYMBOL_SIZE);
  });

  test.each([
    ["负数", -5],
    ["零", 0],
    ["非数值", "abc"],
    ["null", null],
  ])("非法值回退默认直径：%s", (_label, size) => {
    expect(createScatter({ symbolSize: size }).getSymbolSize()).toBe(
      DEFAULT_SYMBOL_SIZE
    );
  });
});

describe("ChartScatter 命中测试", () => {
  test("命中标记范围内的点", () => {
    const scatter = createScatterWithPoints(
      [
        [10, 10],
        [100, 100],
      ],
      20
    );
    const hit = scatter.getPointInfo(12, 12);
    expect(hit).toBeTruthy();
    expect(hit.getXValue()).toBe(10);
    expect(hit.getYValue()).toBe(10);
  });

  test("重叠点取中心距离最近者", () => {
    const scatter = createScatterWithPoints(
      [
        [10, 10],
        [14, 14],
      ],
      20
    );
    // (13, 13) 距 (14,14) 更近
    const hit = scatter.getPointInfo(13, 13);
    expect(hit.getXValue()).toBe(14);
  });

  test("空白处不命中", () => {
    const scatter = createScatterWithPoints([[10, 10]], 20);
    expect(scatter.getPointInfo(500, 500)).toBeUndefined();
  });

  test("标记范围之外（略超半径）不命中", () => {
    const scatter = createScatterWithPoints([[0, 0]], 20);
    // 半径为 10，(11, 0) 在范围外
    expect(scatter.getPointInfo(11, 0)).toBeUndefined();
    expect(scatter.getPointInfo(9, 0)).toBeTruthy();
  });

  test("无效点不参与命中", () => {
    const scatter = createScatterWithPoints([null, [10, 10]], 20);
    const hit = scatter.getPointInfo(10, 10);
    expect(hit.getIndex()).toBe(1);
  });
});

describe("ChartScatter 绘制信息", () => {
  test("pointInfo 与数据项一一对应，无效项 point 为 null", () => {
    const scatter = createScatterWithPoints([[1, 2], null, [3, 4]]);
    const list = scatter.getPointInfoList();
    expect(list).toHaveLength(3);
    expect(list[0].getPoint()).toEqual({ x: 1, y: 2 });
    expect(list[1].getPoint()).toBeNull();
    expect(list[2].getIndex()).toBe(2);
  });

  test("getRect 覆盖所有散点并计入半径", () => {
    const scatter = createScatterWithPoints(
      [
        [0, 0],
        [10, 20],
      ],
      10
    );
    expect(scatter.getRect()).toEqual({
      x: -5,
      y: -5,
      width: 20,
      height: 30,
    });
  });

  test("空数据时 getRect 返回 undefined 且绘制不抛错", () => {
    const scatter = createScatterWithPoints([]);
    expect(scatter.getRect()).toBeUndefined();
    expect(() => scatter.draw({} as any)).not.toThrow();
  });

  test("destroy 后清空绘制信息", () => {
    const scatter = createScatterWithPoints([[1, 2]]);
    scatter.destroy();
    expect(scatter.getPointInfoList()).toHaveLength(0);
  });
});

describe("ChartScatter 静态注册信息", () => {
  test("type 为 scatter", () => {
    expect(ChartScatter.type).toBe("scatter");
  });

  test("customs 把横轴默认类型翻转为 value", () => {
    expect(ChartScatter.customs.xAxis.type).toBe("value");
  });
});

describe('ChartScatter 数据更新与渲染', () => {
  test('替换数据后按当前变换重新计算点和范围', () => {
    const scatter = createScatterWithPoints([[10, 20]]);
    expect(scatter.isNeedCalculate()).toBe(false);
    scatter.setValues([[2, 3], null, [-2, -3]]);
    expect(scatter.isNeedCalculate()).toBe(true);
    expect(scatter.getValues()).toHaveLength(3);
    scatter.setIndexRange(0, 0);
    scatter.setMatrix(getTranslateMatrix(20, 30), true);
    scatter.calculatePointInfo();

    expect(scatter.isNeedCalculate()).toBe(false);
    expect(scatter.getPointInfoList().map((point) => point.getPoint())).toEqual([
      { x: 22, y: 33 }, null, { x: 18, y: 27 },
    ]);
    expect(scatter.getXValueRange()).toEqual({ min: -2, max: 2, validate: true });
  });

  test('绘制忽略无效点，保留样式中的零透明度和原画布状态', () => {
    const scatter = createScatter({
      data: [null, [10, 12]],
      symbolSize: 8,
      itemStyle: { color: 'red', borderColor: 'blue', borderWidth: '2', opacity: 0 },
    });
    scatter.calculatePointInfo();
    const ctx = {
      globalAlpha: 0.8,
      save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(),
      closePath: vi.fn(), arc: vi.fn(), stroke: vi.fn(), fill: vi.fn(),
    };
    ctx.fill.mockImplementation(() => {
      expect(ctx).toMatchObject({ globalAlpha: 0, fillStyle: 'red' });
    });

    scatter.draw(ctx as unknown as CanvasRenderingContext2D);

    expect(ctx.arc).toHaveBeenCalledExactlyOnceWith(10, 12, 4, 0, 2 * Math.PI);
    expect(ctx.fill).toHaveBeenCalledOnce();
    expect(ctx.stroke).toHaveBeenCalledOnce();
    expect(ctx).toMatchObject({ strokeStyle: 'blue', lineWidth: 2, globalAlpha: 0.8 });

    scatter.setVisible(false);
    scatter.draw(ctx as unknown as CanvasRenderingContext2D);
    expect(ctx.arc).toHaveBeenCalledOnce();
  });
});
