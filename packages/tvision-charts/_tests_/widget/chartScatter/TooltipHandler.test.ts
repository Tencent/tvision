import { describe, expect, test, vi } from 'vitest';
import ChartScatter from "@tvision-charts/src/widget/chartScatter/chartScatter";
import TooltipHandler from "@tvision-charts/src/widget/chartScatter/TooltipHandler";
import { Matrix } from "@tvision-charts/src/utils/matrixUtil";

const eventHandler = { dispatchPropertyChangeEvent: () => undefined } as any;

function buildScatter(data: any[], name: string, symbolSize = 20) {
  const scatter = new ChartScatter({} as any, { data, symbolSize }, eventHandler);
  scatter.setName(name, true);
  scatter.setSeriesType("scatter");
  scatter.setSeriesName(name);
  scatter.setSeriesIndex(0);
  scatter.setColor("#5b8ff9");
  // 单位矩阵：逻辑坐标即画布坐标
  scatter.setMatrix(new Matrix(), true);
  scatter.calculatePointInfo();
  return scatter;
}

/** 覆盖整个画布的坐标区，保证命中判定不被区域检查拦截 */
const coordinateControl = {
  getCoordinateRegion: () => ({ x: 0, y: 0, width: 1000, height: 1000 }),
};

function callShowTooltip(pipelines, point, extra: any = {}) {
  const handler = new TooltipHandler();
  const calls: any[] = [];
  handler.showTooltip(pipelines, {
    point,
    coordinateControl,
    clearTopCanvasRect: () => undefined,
    handleTooltip: (p, datas) => calls.push({ point: p, datas }),
    ...extra,
  });
  return calls;
}

describe("ChartScatter tooltip", () => {
  test("concert 只认领散点系列", () => {
    const handler = new TooltipHandler();
    expect(handler.concert([buildScatter([[1, 1]], "a")])).toBe(true);
    expect(handler.concert([{} as any])).toBe(false);
    expect(handler.concert([])).toBe(false);
    expect(handler.concert(undefined)).toBe(false);
  });

  // 回归：早期按 pipelines[0] 判定，散点不在 series[0] 时命中散点也不出 tooltip
  test("散点不在首位时依然认领", () => {
    const handler = new TooltipHandler();
    const line = { getSeriesType: () => "line" } as any;
    expect(handler.concert([line, buildScatter([[1, 1]], "a")])).toBe(true);
    expect(handler.concert([line, line])).toBe(false);
  });

  test("命中时组装 x 值、y 值、系列名与系列序号", () => {
    const scatter = buildScatter([[10, 20]], "样本 A");
    const calls = callShowTooltip([scatter], { x: 10, y: 20 });

    expect(calls).toHaveLength(1);
    const item = calls[0].datas[0].items[0];
    expect(item.name).toBe(10);
    expect(item.value).toBe(20);
    expect(item.data).toEqual([10, 20]);
    expect(item.seriesName).toBe("样本 A");
    expect(item.seriesIndex).toBe(0);
    expect(item.seriesType).toBe("scatter");
    expect(item.dataIndex).toBe(0);
    expect(item.color).toBe("#5b8ff9");
  });

  test("空白处不弹 tooltip", () => {
    const scatter = buildScatter([[10, 20]], "样本 A");
    expect(callShowTooltip([scatter], { x: 500, y: 500 })).toHaveLength(0);
  });

  test("多个系列同时命中时取距离最近的点", () => {
    const near = buildScatter([[12, 12]], "近");
    const far = buildScatter([[20, 20]], "远");
    const calls = callShowTooltip([near, far], { x: 14, y: 14 });

    expect(calls).toHaveLength(1);
    expect(calls[0].datas[0].items[0].seriesName).toBe("近");
  });

  test("不可见的系列不参与命中", () => {
    const hidden = buildScatter([[10, 10]], "隐藏");
    hidden.setVisible(false, true);
    expect(callShowTooltip([hidden], { x: 10, y: 10 })).toHaveLength(0);
  });

  test("鼠标落在绘图区之外时不弹 tooltip", () => {
    const scatter = buildScatter([[10, 10]], "样本");
    const handler = new TooltipHandler();
    const calls: any[] = [];
    handler.showTooltip([scatter], {
      point: { x: 10, y: 10 },
      coordinateControl: {
        getCoordinateRegion: () => ({ x: 100, y: 100, width: 50, height: 50 }),
      },
      clearTopCanvasRect: () => undefined,
      handleTooltip: (p, datas) => calls.push({ p, datas }),
    });
    expect(calls).toHaveLength(0);
  });

  test('覆盖层取消命中和主动隐藏都清理散点提示', () => {
    const point = { x: 10, y: 20 };
    const scatter = buildScatter([[10, 20]], '样本');
    const clearTopCanvasRect = vi.fn();
    const handleTooltip = vi.fn();
    const handler = new TooltipHandler();
    handler.showTooltip([scatter], { point, coordinateControl, clearTopCanvasRect, handleTooltip, isCancel: true });
    expect(handleTooltip).not.toHaveBeenCalled();
    expect(clearTopCanvasRect).toHaveBeenCalledTimes(1);
    handler.hideTooltip([scatter], { clearTopCanvasRect });
    expect(clearTopCanvasRect).toHaveBeenCalledTimes(2);
    expect(() => handler.hideTooltip([], undefined)).not.toThrow();
  });

  test("dataIndex 指向用户传入的原始下标", () => {
    const scatter = buildScatter([null, [10, 20]], "样本");
    const calls = callShowTooltip([scatter], { x: 10, y: 20 });
    expect(calls[0].datas[0].items[0].dataIndex).toBe(1);
  });
});

// 散点与折线混合时由散点 handler 统一出 tooltip：命中散点走散点逻辑，
// 未命中散点则回退到 handleLineHoverData，避免折线完全没有 tooltip。
describe("ChartScatter tooltip 与折线共存", () => {
  const lineData = () => ({
    title: undefined,
    items: [{ seriesName: "折线", seriesType: "line", value: 18, dataIndex: 4, axisValueLabel: undefined, name: undefined }],
  });

  test("未命中散点时回退到折线数据", () => {
    const scatter = buildScatter([[10, 20]], "散点");
    const calls = callShowTooltip([scatter], { x: 500, y: 500 }, {
      handleLineHoverData: () => lineData(),
    });

    expect(calls).toHaveLength(1);
    expect(calls[0].datas[0].items[0].seriesName).toBe("折线");
  });

  test("命中散点时不回退，也不重复出数据", () => {
    const scatter = buildScatter([[10, 20]], "散点");
    const handleLineHoverData = vi.fn(() => lineData());
    const calls = callShowTooltip([scatter], { x: 10, y: 20 }, { handleLineHoverData });

    expect(calls).toHaveLength(1);
    expect(calls[0].datas[0].items[0].seriesName).toBe("散点");
    expect(handleLineHoverData).not.toHaveBeenCalled();
  });

  test("折线无命中数据时不弹空 tooltip", () => {
    const scatter = buildScatter([[10, 20]], "散点");
    const calls = callShowTooltip([scatter], { x: 500, y: 500 }, {
      handleLineHoverData: () => ({ items: [] }),
    });
    expect(calls).toHaveLength(0);
  });

  // 双数值轴下折线没有类目名，xValue 为空，标题曾显示成 undefined
  test("折线缺少类目名时用数据索引兜底轴标签", () => {
    const scatter = buildScatter([[10, 20]], "散点");
    const calls = callShowTooltip([scatter], { x: 500, y: 500 }, {
      handleLineHoverData: () => lineData(),
    });

    const data = calls[0].datas[0];
    expect(data.title).toBe(4);
    expect(data.items[0].axisValueLabel).toBe(4);
    expect(data.items[0].name).toBe(4);
  });
});
