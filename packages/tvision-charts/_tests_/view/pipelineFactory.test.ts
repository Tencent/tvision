// @vitest-environment jsdom
import { describe, expect, test, vi } from "vitest";
import { getPipelineInstance } from "@tvision-charts/src/view/pipelineFactory";
import { OptionManager } from "@tvision-charts/src/option/optionManager";
import { ChartCore } from "@tvision-charts/src/chart-core";
import Pipeline from "@tvision-charts/src/interface/pipeline";
import { ChartTypeEnum, normalizeChartType } from "@tvision-charts/src/utils/constant";

class FakePipeline extends Pipeline {}

/** 绕过配置合并，直接把 series 交给绘制器工厂 */
function createOptionManager(series: Array<Record<string, unknown>>) {
  return {
    getFromOption: (key: string, defaultValue: unknown) => (key === "series" ? series : defaultValue),
    getColorByIndex: () => "#246DE6",
  } as any;
}

/** 走真实的配置合并（series.type 在合并阶段归一） */
function createMergedOptionManager(convertorMap: Record<string, unknown>, option: { series: Array<Record<string, unknown>> }) {
  const optionManager = new OptionManager();
  optionManager.setRegisteredChartTypes(Object.keys(convertorMap));
  optionManager.setOption(option);
  return optionManager;
}

describe("系列类型忽略大小写", () => {
  test("normalizeChartType 归一为标准写法，未登记类型原样返回", () => {
    expect(normalizeChartType("hBar")).toBe(ChartTypeEnum.HBar);
    expect(normalizeChartType("LINE")).toBe(ChartTypeEnum.line);
    expect(normalizeChartType("HBar")).toBe(ChartTypeEnum.HBar);
    expect(normalizeChartType("topo")).toBe("topo");
    expect(normalizeChartType(undefined)).toBeUndefined();
  });

  test("normalizeChartType 按已注册类型名归一，精确命中注册名时优先于内置类型", () => {
    expect(normalizeChartType("MYTOPO", ["myTopo"])).toBe("myTopo");
    // 内置类型优先于忽略大小写的注册名
    expect(normalizeChartType("LINE", ["Line"])).toBe(ChartTypeEnum.line);
    // 与内置类型仅大小写不同的自定义类型，精确命中时不被改写
    expect(normalizeChartType("Line", ["Line"])).toBe("Line");
  });

  test("合并配置后 SDK 下发的 'hBar' 按 'HBar' 精确命中绘制器", () => {
    const pipeline = new FakePipeline();
    const convertorMap = { HBar: { createChart: () => pipeline } } as any;
    const option = { series: [{ name: "分区使用情况", type: "hBar", data: [11.96], maxData: [49.1] }] };

    const pipelines = getPipelineInstance(convertorMap, createMergedOptionManager(convertorMap, option), {} as any, {});

    expect(pipelines).toEqual([pipeline]);
    // 后续按标准类型判断的逻辑（如 ChartTypeEnum.HBar）依赖归一后的类型
    expect(pipeline.getSeriesType()).toBe(ChartTypeEnum.HBar);
  });

  test("自定义类型归一为注册名，createChart 收到的 serie.type 与 getSeriesType 一致", () => {
    const pipeline = new FakePipeline();
    const receivedTypes: string[] = [];
    const createChart = vi.fn((_optionManager, serie: { type: string }) => {
      receivedTypes.push(serie.type);
      return pipeline;
    });
    const convertorMap = { myTopo: { createChart } } as any;

    const pipelines = getPipelineInstance(
      convertorMap,
      createMergedOptionManager(convertorMap, { series: [{ name: "拓扑", type: "MyTopo" }] }),
      {} as any,
      {},
    );

    expect(pipelines).toEqual([pipeline]);
    expect(createChart).toHaveBeenCalledTimes(1);
    expect(receivedTypes).toEqual(["myTopo"]);
    expect(pipeline.getSeriesType()).toBe("myTopo");
  });

  test("未注册的类型保持原值，不会命中绘制器", () => {
    const createChart = vi.fn();
    const convertorMap = { myTopo: { createChart } } as any;

    const pipelines = getPipelineInstance(
      convertorMap,
      createMergedOptionManager(convertorMap, { series: [{ type: "otherTopo" }] }),
      {} as any,
      {},
    );

    expect(pipelines).toEqual([]);
    expect(createChart).not.toHaveBeenCalled();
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

describe("绘制器注册与系列类型归一", () => {
  test("ChartCore 构建绘制器后，自定义 series type 按注册名归一", () => {
    class MyTopoConvertor {
      getHandleType = () => "myTopo";
      createChart = () => new FakePipeline();
      afterUpdateOption = () => {};
      afterSizeChange = () => {};
      beforeDestroy = () => {};
      getId = () => "myTopo";
    }
    ChartCore.use(MyTopoConvertor);
    const container = document.createElement("div");
    document.body.appendChild(container);
    const chart = new ChartCore("myTopo", container);

    try {
      // 不手动调用 setRegisteredChartTypes，依赖 buildConvertors 登记的绘制器注册名
      chart.optionManager.setOption({ series: [{ name: "拓扑", type: "MyTopo", data: [1] }] });
      expect(chart.optionManager.getOption().series[0].type).toBe("myTopo");
    } finally {
      chart.destroy();
      container.remove();
      // 注册列表是模块级全局的，用例结束后移除，避免影响同文件的其他用例
      const registeredList = chart.convertToClassList;
      registeredList.splice(registeredList.indexOf(MyTopoConvertor), 1);
    }
  });
});
