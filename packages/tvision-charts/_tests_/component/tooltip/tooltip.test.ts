// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import Tooltip, {
  createTooltipContainer,
} from "@tvision-charts/src/component/tooltip/tooltip";

const items = [
  {
    title: "11",
    items: [
      {
        seriesType: "pie",
        seriesIndex: 0,
        seriesName: "访问来源",
        name: "联盟广告",
        dataIndex: 2,
        value: 501,
        color: "#63CDD6",
        percent: 23.83,
        marker:
          '<span style="display:inline-block;vertical-align:middle;background-color:#63CDD6;width:8px;height:8px;border-radius:8px;margin-right:8px"></span>',
        data: {
          value: 501,
          name: "联盟广告",
        },
      },
    ],
  },
];

const createContainer = () => {
  const div = document.createElement('div');
  div.style.width = '200px';
  div.style.height = "200px";
  return div;
}

const createChart = (): any => {
  const toolTipContainer: any = createTooltipContainer(document.body);
    // toolTipContainer.chartDom = toolTipContainer;
    const container = createContainer();
    const chart = {
      container,
      tipContainer: toolTipContainer,
    }
  return chart;
}

const optionManage = {
  tooltip: {
    show: true,
    trigger: "axis",
    formatter: function (params) {
      var content = params[0].axisValueLabel + "<br />";
      params.forEach(function (item) {
        content =
          content +
          '<span style="display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:' +
          item.color +
          '"></span>' +
          item.seriesName +
          ": " +
          Math.round(item.value / 10000) / 100 +
          ("m") +
          "<br />";
      });
      return content;
    },
    position: function (params) {
      const { chartDom, tooltip, point } = params;
      const chartPositionX =
        chartDom.getBoundingClientRect().left +
        document.documentElement.scrollLeft;
      const tipX = point[0] + chartPositionX - tooltip.clientWidth;
      return [tipX, "98%"];
    },
  },
};

const optionManagePosition = {
  tooltip: {
    show: true,
    trigger: "axis",
    formatter: function (params) {
      var content = params[0].axisValueLabel + "<br />";
      params.forEach(function (item) {
        content =
          content +
          '<span style="display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:' +
          item.color +
          '"></span>' +
          item.seriesName +
          ": " +
          Math.round(item.value / 10000) / 100 +
          ("m") +
          "<br />";
      });
      return content;
    },
    position: ["1%", "98%"],
  },
};

const optionManager = {
  getTooltip() {
    return optionManage.tooltip;
  },
  show: true,
};

const optionManagerEnterable = {
  getTooltip() {
    return {
      ...optionManage.tooltip,
      enterable: true,
    };
  },
  show: true,
};

const optionManagerPosition = {
  getTooltip() {
    return optionManagePosition.tooltip;
  },
  show: true,
};

describe("Tooltip", () => {
  test("constructor", () => {
    // const toolTipContainer: any = createTooltipContainer(document.body);
    // // toolTipContainer.chartDom = toolTipContainer;
    // const container = createContainer();
    // const chart = {
    //   container,
    //   tipContainer: toolTipContainer,
    // }
    const chart = createChart();
    new Tooltip(chart as any);
  });

  test("show", () => {
    // const toolTipContainer: any = createTooltipContainer(document.body);
    // toolTipContainer.chartDom = toolTipContainer;
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    toolTip.show(683, 138, items, 20, null, optionManager as any, null);
    expect(toolTip.chart.tipContainer.style.display).toEqual("block");
  });

  test("show optionManagerEnterable", () => {
    // const toolTipContainer: any = createTooltipContainer(document.body);
    // toolTipContainer.chartDom = toolTipContainer;
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    toolTip.show(
      683,
      138,
      items,
      20,
      null,
      optionManagerEnterable as any,
      null
    );
    expect(toolTip.chart.tipContainer.style.display).toEqual("none");
  });

  test("show optionManagerPosition", () => {
    // const toolTipContainer: any = createTooltipContainer(document.body);
    
    // toolTipContainer.chartDom = toolTipContainer;
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    toolTip.show(683, 138, items, 20, null, optionManagerPosition as any, null);
    expect(toolTip.chart.tipContainer.style.display).toEqual("block");
  });

  test("hide", () => {
    // const toolTipContainer: any = createTooltipContainer(document.body);
    // toolTipContainer.chartDom = toolTipContainer;
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    toolTip.hide();
    expect(toolTip.chart.tipContainer.style.display).toEqual("none");
  });

  test("sort", () => {
    const btn = document.createElement("button");
    btn.id = "sortButton";
    document.body.appendChild(btn);
    // const toolTipContainer: any = createTooltipContainer(document.body);
    // toolTipContainer.chartDom = toolTipContainer;
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    toolTip.showEnterableTooltip(
      683,
      138,
      items,
      20,
      null,
      optionManager as any,
      "topo"
    );
  });

  test("handleData", () => {
    // const toolTipContainer: any = createTooltipContainer(document.body);
    // toolTipContainer.chartDom = toolTipContainer;
    const chart = createChart();
    const toolTip = new Tooltip(chart);

    const result = toolTip.handleData(items[0]);
    expect(result).toEqual({
      pie: [
        {
          seriesType: "pie",
          seriesIndex: 0,
          seriesName: "访问来源",
          name: "联盟广告",
          dataIndex: 2,
          value: 501,
          color: "#63CDD6",
          percent: 23.83,
          marker:
            '<span style="display:inline-block;vertical-align:middle;background-color:#63CDD6;width:8px;height:8px;border-radius:8px;margin-right:8px"></span>',
          data: {
            name: "联盟广告",
            value: 501,
          },
        },
      ],
      line: [],
    });
  });

  test("handleHover returns false with the default tooltip container", () => {
    // const toolTipContainer: any = createTooltipContainer(document.body);
    // toolTipContainer.chartDom = toolTipContainer;
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    const result = toolTip.handleHover();
    expect(result).toEqual(false);
  });

  test("handleHover returns undefined when tipContainer is null", () => {
    // const toolTipContainer: any = createTooltipContainer(document.body);
    // toolTipContainer.chartDom = toolTipContainer;
    const chart = createChart();
    chart.tipContainer = null;
    const toolTip = new Tooltip(chart);
    const result = toolTip.handleHover();
    expect(result).toEqual(undefined);
  });
});
