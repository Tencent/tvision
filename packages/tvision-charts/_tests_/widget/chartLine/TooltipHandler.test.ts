// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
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
