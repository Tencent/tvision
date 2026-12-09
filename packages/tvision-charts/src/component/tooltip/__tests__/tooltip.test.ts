// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi, beforeEach } from 'vitest';
import Tooltip, {
  createTooltipContainer,
} from "../tooltip";
import { createTooltipArrow, positionArrow } from '../tooltipArrow';
import { getViewportBounds } from '../tooltipPosition';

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

const tipContainers: HTMLElement[] = [];

afterEach(() => {
  for (const container of tipContainers.splice(0)) container.remove();
  vi.useRealTimers();
});

const createChart = (): any => {
  const toolTipContainer = createTooltipContainer(document.body);
  tipContainers.push(toolTipContainer);
  document.body.appendChild(toolTipContainer);
  return { container: createContainer(), tipContainer: toolTipContainer };
};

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

function showSortableTooltip() {
  const chart = createChart();
  const tooltip = new Tooltip(chart);
  const range = { x: 0, y: 0, width: 200, height: 100 };
  tooltip.coordinateRect = range;
  tooltip.coordinateRegionRect = range;
  const options = {
    getTooltip: () => ({
      enterable: true,
      sortable: true,
      columns: [{ key: 'name', header: '系列' }, { key: 'value', header: '消耗量' }],
    }),
  };
  const data = [{
    items: [
      { seriesName: 'B', value: 2, unit: 'GB' },
      { seriesName: 'A', value: 9, unit: 'GB' },
    ],
    selectedPoints: [{ point: { x: 60 } }],
  }];
  Object.defineProperty(chart.tipContainer, 'clientWidth', { value: 100 });
  const values = () => Array.from(
    chart.tipContainer.querySelectorAll('tbody td:nth-child(2)'),
    (cell: HTMLElement) => cell.textContent.trim(),
  );
  tooltip.showEnterableTooltip(50, 40, data, 0, range, options as any, 'line');
  return { container: chart.tipContainer as HTMLElement, values };
}

describe("Tooltip", () => {
  test("绑定传入的图表实例", () => {
    const chart = createChart();
    expect(new Tooltip(chart).chart).toBe(chart);
  });

  test("普通提示可见并展示格式化内容", () => {
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    toolTip.show(683, 138, items, 20, null, optionManager as any, null);
    expect(toolTip.chart.tipContainer.style.display).toEqual("block");
    expect(toolTip.chart.tipContainer.textContent).toContain('访问来源');
  });

  test("可进入模式由专用入口显示", () => {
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

  test("自定义定位时仍显示提示", () => {
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    toolTip.show(683, 138, items, 20, null, optionManagerPosition as any, null);
    expect(toolTip.chart.tipContainer.style.display).toEqual("block");
  });

  test("主动隐藏提示", () => {
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    toolTip.hide();
    expect(toolTip.chart.tipContainer.style.display).toEqual("none");
  });

  test('点击值列切换排序，并保持自定义表头和箭头', () => {
    const { container, values } = showSortableTooltip();

    expect(values()).toEqual(['9GB', '2GB']);
    expect(container.querySelector('th').textContent.trim()).toBe('系列');
    const sortButton = container.querySelector<HTMLElement>('#sortButton');
    expect(sortButton.textContent.trim()).toBe('消耗量');
    sortButton.click();
    expect(values()).toEqual(['2GB', '9GB']);
    const arrows = container.querySelectorAll<HTMLElement>('[data-role="tvision-tooltip-arrow"]');
    expect(arrows).toHaveLength(1);
    expect(arrows[0].style.left).toBe('50px');
  });

  describe('[tooltip-sort-other-chart] 点击第二张图的表头只改变该图的排序', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const first = showSortableTooltip();
      const second = showSortableTooltip();
      expect(first.values()).toEqual(['9GB', '2GB']);
      expect(second.values()).toEqual(['9GB', '2GB']);

      second.container.querySelector<HTMLElement>('#sortButton').click();

      expect(first.values()).toEqual(['9GB', '2GB']);
      const observed = second.values();
      verifyDefect = () => {
        expect(observed).toEqual(['2GB', '9GB']);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('自定义渲染禁用内置箭头，并在销毁时卸载', () => {
    const chart = createChart();
    const tooltip = new Tooltip(chart);
    const onUnmount = vi.fn();
    const render = vi.fn(({ container }) => {
      container.textContent = '自定义提示';
      return { onUnmount, offset: { x: 4, y: 7 } };
    });
    const range = { x: 0, y: 0, width: 200, height: 100 };
    tooltip.coordinateRegionRect = range;
    const options = { getTooltip: () => ({ render, arrow: true }) };

    tooltip.showEnterableTooltip(50, 40, items, 0, range, options as any, 'line');

    expect(render).toHaveBeenCalledOnce();
    expect(chart.tipContainer.textContent).toBe('自定义提示');
    expect(chart.tipContainer.style.top).toBe('107px');
    expect(chart.tipContainer.querySelector('[data-role="tvision-tooltip-arrow"]')).toBeNull();
    tooltip.destroy();
    expect(onUnmount).toHaveBeenCalledOnce();
  });

  test('离开后等待 300ms 自动隐藏，使用虚拟计时器', () => {
    vi.useFakeTimers();
    const chart = createChart();
    const tooltip = new Tooltip(chart);
    tooltip.show(20, 20, items, 0, null, optionManager as any);

    tooltip.mouseLeave();
    vi.advanceTimersByTime(299);
    expect(chart.tipContainer.style.display).toBe('block');
    vi.advanceTimersByTime(1);
    expect(chart.tipContainer.style.display).toBe('none');
    tooltip.destroy();
  });

  test("按图表类型归类数据", () => {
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

  test("鼠标位于提示外时返回 false", () => {
    const chart = createChart();
    const toolTip = new Tooltip(chart);
    const result = toolTip.handleHover();
    expect(result).toEqual(false);
  });

  test("没有提示容器时不处理悬停", () => {
    const chart = createChart();
    chart.tipContainer = null;
    const toolTip = new Tooltip(chart);
    const result = toolTip.handleHover();
    expect(result).toEqual(undefined);
  });
});


describe('Tooltip 箭头', () => {
  test.each([
    ['up', 'top', 'borderBottom'],
    ['down', 'bottom', 'borderTop'],
  ] as const)('方向 %s 将填充和描边定位在对应边缘', (direction, edge, border) => {
    const arrow = createTooltipArrow({ size: 6, color: 'red', direction });
    const [outline, fill] = Array.from(arrow.children) as HTMLElement[];
    positionArrow(arrow, 25);

    expect(arrow.getAttribute('data-role')).toBe('tvision-tooltip-arrow');
    expect(arrow.style.left).toBe('25px');
    expect(arrow.style[edge]).toBe('0px');
    expect(outline.style[border]).toContain('7px');
    expect(fill.style[border]).toBe('6px solid red');
  });

  test('视口坐标可以用于约束页面坐标下的浮层位置', () => {
    const { left, right } = getViewportBounds();
    expect(right - left).toBe(window.innerWidth);
  });
});

describe('Tooltip 内容与容器边界', () => {
  test('普通模式按值排序，跳过空组并使用自定义表头和最大尺寸', () => {
    const chart = createChart();
    const tooltip = new Tooltip(chart);
    const options = {
      getTooltip: () => ({
        sortable: true,
        sortType: 'ascend',
        columns: [{ key: 'name', header: '指标' }, { key: 'value', header: '读数' }],
        maxWidth: '150px',
        maxHeight: '80px',
        position: [0, 18],
      }),
    };
    const data = [undefined, { items: [
      { seriesName: 'B', value: 9 }, { seriesName: 'A', value: 2 },
    ] }];

    tooltip.show(40, 30, data as typeof items, 0, null, options as any);

    expect(Array.from(chart.tipContainer.querySelectorAll('th'), (cell: HTMLElement) => cell.textContent.trim())).toEqual(['指标', '读数']);
    expect(Array.from(chart.tipContainer.querySelectorAll('tbody td:nth-child(2)'), (cell: HTMLElement) => cell.textContent.trim())).toEqual(['2', '9']);
    expect(chart.tipContainer.firstElementChild.style).toMatchObject({ maxWidth: '150px', maxHeight: '80px', overflow: 'auto' });
    expect(chart.tipContainer.style.top).toBe('18px');
  });

  test('关闭显示时不调用渲染器，空内容也保持隐藏', () => {
    const chart = createChart();
    const tooltip = new Tooltip(chart);
    const render = vi.fn();
    const hidden = { getTooltip: () => ({ show: false, render }) };
    tooltip.show(20, 20, items, 0, null, hidden as any);
    tooltip.showEnterableTooltip(20, 20, items, 0, null, hidden as any);

    expect(render).not.toHaveBeenCalled();
    expect(chart.tipContainer.style.display).toBe('none');

    const empty = { getTooltip: () => ({ formatter: () => '' }) };
    tooltip.show(20, 20, items, 0, null, empty as any);
    tooltip.showEnterableTooltip(20, 20, items, 0, null, empty as any);
    expect(chart.tipContainer.style.display).toBe('none');
  });

  test('普通自定义渲染在下次展示前卸载，并把偏移加到显式坐标', () => {
    const chart = createChart();
    const tooltip = new Tooltip(chart);
    const dispose = vi.fn();
    const render = vi.fn(({ container }: { container: HTMLElement }) => {
      container.textContent = '自定义';
      return { onUnmount: dispose, offset: { x: 3, y: 4 } };
    });
    const options = { getTooltip: () => ({ render, position: [20, 30] }) };
    try {
      tooltip.show(20, 20, items, 0, null, options as any);
      expect(chart.tipContainer.textContent).toBe('自定义');
      expect(chart.tipContainer.style).toMatchObject({ left: '23px', top: '34px' });

      tooltip.show(30, 30, items, 0, null, options as any);
      expect(dispose).toHaveBeenCalledOnce();
      expect(render).toHaveBeenCalledTimes(2);
    } finally {
      tooltip.destroy();
    }
    expect(dispose).toHaveBeenCalledTimes(2);
  });

  test('拓扑可进入提示把节点数据交给 formatter，定位在指针旁边', () => {
    const chart = createChart();
    const tooltip = new Tooltip(chart);
    chart.tipContainer.remove();
    const nodes = { name: 'node-1' };
    const formatter = vi.fn(() => '节点详情');
    const options = { getTooltip: () => ({ enterable: true, formatter }) };

    tooltip.showEnterableTooltip(17, 25, [{ items: nodes }], 0, null, options as any, 'topo');

    expect(formatter).toHaveBeenCalledExactlyOnceWith(nodes);
    expect(chart.tipContainer.textContent).toBe('节点详情');
    expect(chart.tipContainer.style).toMatchObject({ left: '17px', top: '25px' });
  });

  test('没有系列类型的数据归入默认折线分组', () => {
    const tooltip = new Tooltip(createChart());
    const item = { value: 0 };
    expect(tooltip.handleData({ items: [null, item] })).toEqual({ line: [item] });
  });
});
