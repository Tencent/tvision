// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest';
import LineTooltipHandler from "@tvision-charts/src/widget/chartLine/TooltipHandler";
import ScatterTooltipHandler from "@tvision-charts/src/widget/chartScatter/TooltipHandler";
import ChartLine from "@tvision-charts/src/widget/chartLine/chartLine";
import ChartScatter from "@tvision-charts/src/widget/chartScatter/chartScatter";

const eventHandler = { dispatchPropertyChangeEvent: () => undefined } as any;

function buildLine() {
  const line = new ChartLine({} as any, { data: [1, 2, 3] }, eventHandler);
  line.setSeriesType("line");
  return line;
}

function buildScatter() {
  const scatter = new ChartScatter({} as any, { data: [[1, 1]] }, eventHandler);
  scatter.setSeriesType("scatter");
  return scatter;
}

// TooltipControl 会调用所有 concert() 为 true 的 handler，
// 若折线与散点两个 handler 同时认领，两次 handleTooltip 会互相覆盖，
// 表现为混合图里其中一种系列永远没有 tooltip。
describe("折线与散点 tooltip handler 的认领互斥", () => {
  test("纯折线图仍由折线 handler 认领", () => {
    const pipelines = [buildLine(), buildLine()];
    expect(new LineTooltipHandler().concert(pipelines)).toBe(true);
    expect(new ScatterTooltipHandler().concert(pipelines)).toBe(false);
  });

  test("存在散点系列时折线 handler 让位，由散点 handler 接管", () => {
    const pipelines = [buildLine(), buildScatter()];
    expect(new LineTooltipHandler().concert(pipelines)).toBe(false);
    expect(new ScatterTooltipHandler().concert(pipelines)).toBe(true);
  });

  test("散点在首位时两个 handler 也只有一个认领", () => {
    const pipelines = [buildScatter(), buildLine()];
    expect(new LineTooltipHandler().concert(pipelines)).toBe(false);
    expect(new ScatterTooltipHandler().concert(pipelines)).toBe(true);
  });
});


describe('折线 Tooltip 标记动画', () => {
  test('移出坐标区只清理标记，统计图内仍显示提示但不绘制标记', () => {
    const handler = new LineTooltipHandler();
    const pipelines = [buildLine()];
    const tooltipData = { items: [], selectedPoints: [] };
    const params = {
      handleTooltip: vi.fn(),
      handleLineHoverData: vi.fn(() => tooltipData),
      optionManager: {
        getFromOption: vi.fn((key: string) => key === 'stat'),
        getLineSelectedAnimation: () => false,
        getPointSelectedAnimation: () => false,
      },
      clearTopCanvasRect: vi.fn(),
      drawMarkPoints: vi.fn(),
      coordinateControl: { getCoordinateRegion: () => ({ x: 0, y: 0, width: 100, height: 100 }) },
    };
    try {
      handler.showTooltip(pipelines, { ...params, point: { x: -1, y: -1 } });
      expect(params.clearTopCanvasRect).toHaveBeenCalledOnce();
      expect(params.handleLineHoverData).not.toHaveBeenCalled();

      const point = { x: 50, y: 50 };
      handler.showTooltip(pipelines, { ...params, point });
      expect(params.handleTooltip).toHaveBeenCalledWith(point, [tooltipData]);
      const animation = handler.markPointAnimation;
      expect(params.optionManager.getFromOption).toHaveBeenCalledWith('stat');
      expect(params.drawMarkPoints).not.toHaveBeenCalled();
      const cancel = vi.spyOn(animation, 'cancel');
      handler.hideTooltip(pipelines, params);
      expect(cancel).toHaveBeenCalledOnce();
      expect(handler.markPointAnimation).toBeNull();
    } finally {
      handler.hideTooltip(pipelines, params);
    }
  });
});
