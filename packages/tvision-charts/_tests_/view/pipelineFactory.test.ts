import { describe, expect, test } from "vitest";
import { getPipelineInstance } from "@tvision-charts/src/view/pipelineFactory";
import Pipeline from "@tvision-charts/src/interface/pipeline";
import { ChartTypeEnum, normalizeChartType } from "@tvision-charts/src/utils/constant";

class FakePipeline extends Pipeline {}

function createOptionManager(series: Array<Record<string, unknown>>) {
  return {
    getFromOption: (key: string, defaultValue: unknown) => (key === "series" ? series : defaultValue),
    getColorByIndex: () => "#246DE6",
  } as any;
}

describe("系列类型忽略大小写", () => {
  test("normalizeChartType 归一为标准写法，未登记类型原样返回", () => {
    expect(normalizeChartType("hBar")).toBe(ChartTypeEnum.HBar);
    expect(normalizeChartType("LINE")).toBe(ChartTypeEnum.line);
    expect(normalizeChartType("HBar")).toBe(ChartTypeEnum.HBar);
    expect(normalizeChartType("topo")).toBe("topo");
  });

  test("SDK 下发的 'hBar' 能按 'HBar' 找到绘制器", () => {
    const pipeline = new FakePipeline();
    const convertorMap = { HBar: { createChart: () => pipeline } } as any;
    const series = [{ name: "分区使用情况", type: "hBar", data: [11.96], maxData: [49.1] }];

    const pipelines = getPipelineInstance(convertorMap, createOptionManager(series), {} as any, {});

    expect(pipelines).toEqual([pipeline]);
    // 后续按标准类型判断的逻辑（如 ChartTypeEnum.HBar）依赖归一后的类型
    expect(pipeline.getSeriesType()).toBe(ChartTypeEnum.HBar);
  });

  test("已按标准写法登记的类型不受影响", () => {
    const pipeline = new FakePipeline();
    const convertorMap = { HBar: { createChart: () => pipeline } } as any;
    const series = [{ type: "HBar", data: [1] }];

    const pipelines = getPipelineInstance(convertorMap, createOptionManager(series), {} as any, {});

    expect(pipelines).toEqual([pipeline]);
    expect(pipeline.getSeriesType()).toBe("HBar");
  });
});
