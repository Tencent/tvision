// @vitest-environment jsdom
import { afterEach, describe, expect, test } from 'vitest';
import Tooltip, {
  createTooltipContainer,
} from "@tvision-charts/src/component/tooltip/tooltip";
import { getDefaultTCloudFormatter } from "@tvision-charts/src/theme/default";

/**
 * 覆盖 feat: tooltip 支持格式化标题（tooltip.titleFormatter），用于时间序列场景。
 *
 * 特性由两段协作完成：
 * 1. tooltip.ts：从 tooltip 配置里取出 titleFormatter，透传到 formatter 收到的每个 param 上；
 * 2. theme/default.ts：默认 formatter 在构建 line 系列的 tip header 时，
 *    若 param.titleFormatter 存在则用它格式化 axisValueLabel。
 */

// 秒级时间戳 -> 可读时间，模拟时间序列场景的标题格式化
const TS = 1587959414;
const formatTs = (axisValueLabel: string) => `formatted:${axisValueLabel}`;

const tipContainers: HTMLElement[] = [];

afterEach(() => {
  for (const container of tipContainers.splice(0)) container.remove();
});

const createChart = (): any => {
  const tipContainer = createTooltipContainer(document.body);
  tipContainers.push(tipContainer);
  const container = document.createElement("div");
  container.style.width = "200px";
  container.style.height = "200px";
  return { container, tipContainer };
};

const buildLineDatas = () => [
  {
    title: `${TS}`,
    items: [
      {
        seriesType: "line",
        seriesIndex: 0,
        seriesName: "ins-demo674-0",
        name: `${TS}`,
        dataIndex: 0,
        value: 30,
        color: "#0052d9",
        axisValueLabel: TS,
        data: { value: 30 },
      },
      {
        seriesType: "line",
        seriesIndex: 1,
        seriesName: "ins-demo674-1",
        name: `${TS}`,
        dataIndex: 0,
        value: 20,
        color: "#00a870",
        axisValueLabel: TS,
        data: { value: 20 },
      },
    ],
  },
];

/** 构造一个会把收到的 params 记录下来的 optionManager */
const createOptionManager = (tooltipExtra: Record<string, any>) => {
  const received: any[] = [];
  const optionManager: any = {
    getTooltip() {
      return {
        show: true,
        trigger: "item",
        enterable: true,
        formatter: (params: any[]) => {
          received.push(params);
          return "<div>tip</div>";
        },
        ...tooltipExtra,
      };
    },
  };
  return { optionManager, received };
};

describe("tooltip.titleFormatter", () => {
  describe("透传：tooltip.ts 把 titleFormatter 挂到 formatter 的每个 param 上", () => {
    test("配置了 titleFormatter 时，每个 param 都能拿到该函数且可调用", () => {
      const { optionManager, received } = createOptionManager({
        titleFormatter: formatTs,
      });
      const toolTip = new Tooltip(createChart());

      toolTip.showEnterableTooltip(
        10,
        10,
        buildLineDatas(),
        20,
        null,
        optionManager,
        ""
      );

      expect(received).toHaveLength(1);
      const params = received[0];
      expect(params).toHaveLength(2);
      params.forEach((param: any) => {
        expect(typeof param.titleFormatter).toBe("function");
        expect(param.titleFormatter(param.axisValueLabel)).toBe(
          `formatted:${TS}`
        );
      });
    });

    test("未配置 titleFormatter 时，param.titleFormatter 为 undefined", () => {
      const { optionManager, received } = createOptionManager({});
      const toolTip = new Tooltip(createChart());

      toolTip.showEnterableTooltip(
        10,
        10,
        buildLineDatas(),
        20,
        null,
        optionManager,
        ""
      );

      expect(received).toHaveLength(1);
      received[0].forEach((param: any) => {
        expect(param.titleFormatter).toBeUndefined();
      });
    });

    test("透传不破坏原有字段", () => {
      const { optionManager, received } = createOptionManager({
        titleFormatter: formatTs,
      });
      const toolTip = new Tooltip(createChart());

      toolTip.showEnterableTooltip(
        10,
        10,
        buildLineDatas(),
        20,
        null,
        optionManager,
        ""
      );

      const params = received[0];
      // 默认按 value 降序，取值最大的一条断言原字段完好
      const top = params[0];
      expect(top.seriesType).toBe("line");
      expect(top.value).toBe(30);
      expect(top.seriesName).toBe("ins-demo674-0");
      expect(top.axisValueLabel).toBe(TS);
    });
  });

  describe("消费：默认 formatter 用 titleFormatter 渲染 line 的标题", () => {
    const buildParam = (extra: Record<string, any> = {}) => [
      {
        seriesType: "line",
        seriesName: "ins-demo674-0",
        value: 30,
        color: "#0052d9",
        axisValueLabel: TS,
        ...extra,
      },
    ];

    test("配置了 titleFormatter 时，标题为格式化后的文本", () => {
      const html = getDefaultTCloudFormatter({
        params: buildParam({ titleFormatter: formatTs }),
        isDark: false,
      });

      expect(html).toContain(`formatted:${TS}`);
    });

    test("未配置 titleFormatter 时，标题回退为原始 axisValueLabel", () => {
      const html = getDefaultTCloudFormatter({
        params: buildParam(),
        isDark: false,
      });

      expect(html).toContain(`${TS}`);
      expect(html).not.toContain("formatted:");
    });

    test("titleFormatter 只影响标题，不影响数值行", () => {
      const withFormatter = getDefaultTCloudFormatter({
        params: buildParam({ titleFormatter: formatTs }),
        isDark: false,
      });
      const withoutFormatter = getDefaultTCloudFormatter({
        params: buildParam(),
        isDark: false,
      });

      // 系列名与值在两种情况下都应存在且一致
      [withFormatter, withoutFormatter].forEach((html) => {
        expect(html).toContain("ins-demo674-0");
        expect(html).toContain("30");
      });
    });
  });
});
