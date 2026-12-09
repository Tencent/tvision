// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi, beforeEach } from 'vitest';
import { createCanvasContext, mockChartTextHeight } from '../../../../tests/support/chartHarness';
import EventHandler from '../../../event/EventHandler';
import { OptionManager } from '../../../option/optionManager';
import { Legend } from '../Legend';
import PaginationLocalElement, { ScrollLegend } from '../PaginationLocalElement';
import { ChartLineLegendItem } from '../normalLegendItem';
import { Dependency } from '../../../utils/dependency';
import { getInverseMatrix, pointMultiplyMatrix } from '../../../utils/matrixUtil';
import { TCloudLegendItem } from '../tCloudLegendItem';

describe('图例排布与分页交互', () => {
  afterEach(() => vi.restoreAllMocks());

  function setup(names: string[], width: number) {
    const context = createCanvasContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(kind => (
      kind === '2d' ? context as unknown as CanvasRenderingContext2D : null
    ));
    mockChartTextHeight();
    const options = new OptionManager();
    options.setOption({ legend: { itemGap: 4, bottom: 5 } }, 'tvision');
    const legend = new Legend(width);
    legend.setOptionManager(options);
    legend.setEventHandler(new EventHandler());
    legend.setPosition(15, 10);
    const items = names.map((name) => {
      const item = new TCloudLegendItem();
      item.setName(name);
      item.setShowName(name);
      item.setColor('#0052d9');
      return item;
    });
    return { items, legend, context };
  }

  test.each(['left', 'center'])('%s 对齐下按宽度换行，绘制和命中使用同一布局', (align) => {
    const { items, legend, context } = setup(['读取', '写入', '查询'], 100);
    legend.setAlign(align);
    legend.addLegends([...items, items[0]]);
    const rendered = legend.getLegendItemList();
    expect(rendered).toHaveLength(3);
    expect(new Set(rendered.map(item => item.y)).size).toBeGreaterThan(1);
    rendered.forEach((item) => {
      const { x, y, width, height } = item.getRect();
      expect(legend.getLegendItemByPos(x + width / 2, y + height / 2)).toBe(item);
    });
    legend.updateColor('读取', '#00a870');
    expect(items[0].getColor()).toBe('#00a870');
    legend.removeLegend('写入');
    legend.draw(context);
    expect(context.fillText.mock.calls.map(([value]) => value).sort()).toEqual(['查询', '读取']);
    legend.setVisible(false, true);
    context.fillText.mockClear();
    legend.draw(context);
    expect(context.fillText).not.toHaveBeenCalled();
  });

  describe('[legend-right-alignment-hit] 右对齐换行后，指针仍能命中对应图例', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(() => {
      const { items, legend } = setup(['读取', '写入', '查询'], 100);
      legend.setAlign('right');
      legend.addLegends(items);
      expect(new Set(items.map((item) => item.y)).size).toBeGreaterThan(1);
      const { x, y, width, height } = items[0].getRect();
      let failure: unknown;
      let picked: ReturnType<typeof legend.getLegendItemByPos>;
      try {
        picked = legend.getLegendItemByPos(x + width / 2, y + height / 2);
      } catch (error) {
        failure = error;
      }
      verifyNormal = () => {
        expect(failure).toBeInstanceOf(TypeError);
        expect(failure).toHaveProperty('message', 'this.legendLines.forEach is not a function');
      };
      verifyDefect = () => {
        expect(failure).toBeUndefined();
        expect(picked).toBe(items[0]);
      };
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('分页按钮滚动到下一页，返回后恢复图例命中和点击坐标', () => {
    const { items, legend, context } = setup(['请求读取', '请求写入', '请求缓存', '请求查询'], 150);
    legend.setType('scroll');
    const view = new PaginationLocalElement();
    view.setPaddings({});
    view.setLegend(legend);
    legend.setLegends(items);
    const onHover = vi.fn();
    const onClick = vi.fn();
    view.setLegendHover(onHover);
    view.setLegendClick(onClick);
    view.calculateLayout({ x: 10, y: 10, width: 150, height: 36 });
    expect(view.pagination.needPagination()).toBe(true);
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLCanvasElement) {
      return new DOMRect(0, 0, this.width, this.height);
    });
    view.draw(context);
    expect(context.drawImage).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), 30, 10, 110, 36);
    expect(view.pagination.currentPage).toBe(1);

    const point = { offsetX: 55, offsetY: 17 };
    const positionInLegend = view.pagination.transformPos(point.offsetX, point.offsetY);
    view.onMouseMoveForHover(point);
    expect(onHover).toHaveBeenLastCalledWith('请求缓存');
    view.onMouseDown(point);
    expect(onClick).toHaveBeenCalledWith({ offsetX: positionInLegend.x, offsetY: positionInLegend.y });
    view.onMouseDown({ offsetX: 154, offsetY: 15 });
    expect(view.pagination.currentPage).toBe(2);
    view.draw(context);
    view.onMouseMoveForHover(point);
    expect(onHover).not.toHaveBeenLastCalledWith('请求缓存');
    view.onMouseDown({ offsetX: 15, offsetY: 15 });
    expect(view.pagination.currentPage).toBe(1);
    view.onMouseLeaveForHover();
    expect(onHover).toHaveBeenLastCalledWith(null);
    view.destroy();
  });

  test('滚动图例缩小后裁剪内容，点击和悬停仍映射到原图例项', () => {
    const { items, legend, context } = setup(['请求读取', '请求写入', '请求缓存', '请求查询'], 84);
    legend.setAlign('left');
    legend.setLegends(items);
    const view = new ScrollLegend();
    const dependency = new Dependency();
    const events = new EventHandler();
    const click = vi.fn();
    const hover = vi.fn();
    view.setLegend(legend);
    view.setPaddings({});
    view.setMaxHeight(24);
    view.setLegendClick(click);
    view.setLegendHover(hover);
    view.initEventListener(events, dependency);
    try {
      const rect = { x: 10, y: 10, width: 84, height: 24 };
      view.calculateLayout(rect);
      view.draw(context as unknown as CanvasRenderingContext2D);
      expect(context.clip).toHaveBeenCalled();
      expect(context.clearRect).toHaveBeenCalledWith(rect.x, rect.y, rect.width, rect.height);
      const first = items[0].getRect();
      const position = { x: first.x + first.width / 2, y: first.y + first.height / 2 };
      const screen = pointMultiplyMatrix(position, getInverseMatrix(view['scrollView'].getInverseMatrix(true)));
      const pointer = { offsetX: screen.x, offsetY: screen.y, stopPropagation: vi.fn(), preventDefault: vi.fn() };
      events.mousedownListener(pointer);
      events.mousemoveListener(pointer);
      expect(click).toHaveBeenCalledWith({ offsetX: position.x, offsetY: position.y });
      expect(hover).toHaveBeenLastCalledWith('请求读取');
      events.mouseleaveListener(pointer);
      expect(hover).toHaveBeenLastCalledWith(null);
      expect(view.getDirtyRect().width).toBeGreaterThan(0);
    } finally {
      dependency.clear();
      view.destroy();
      events.destroy();
    }
  });

  test('折线图例保留线段和圆形标记，禁用后以灰色绘制', () => {
    const { context } = setup([], 120);
    const item = new ChartLineLegendItem('请求率', '#0052d9');
    item.setPosition(10, 20);
    const canvas = Object.assign(context, { strokeStyle: '' });
    const strokes: string[] = [];
    canvas.stroke.mockImplementation(() => { strokes.push(canvas.strokeStyle); });
    item.draw(canvas);
    item.setDisable(true);
    item.draw(canvas);
    expect(strokes).toEqual(['#0052d9', '#0052d9', '#ccc', '#ccc']);
    expect(context.arc.mock.calls.map(([, , radius]) => radius)).toEqual([6, 6]);
    expect(context.fillText.mock.calls.map(([text]) => text)).toEqual(['请求率', '请求率']);
  });

  test('宽容器直接呈现并转发点击，销毁后注销组件监听', () => {
    const { items, legend, context } = setup(['总计'], 190);
    legend.setAlign('left');
    legend.setLegends(items);
    const events = new EventHandler();
    const dependency = new Dependency();
    const local = new PaginationLocalElement();
    local.setLegend(legend);
    local.setEventHandler(events);
    local.setPaddings({ paddingLeft: 4, paddingRight: 6 });
    const click = vi.fn();
    const hover = vi.fn();
    local.setLegendClick(click);
    local.setLegendHover(hover);
    local.initEventListener(events, dependency);
    try {
      const size = local.applySize();
      expect(size.width).toBeGreaterThan(items[0].getRect().width);
      local.calculateLayout({ x: 10, y: 12, width: 190, height: 32 });
      expect(local.pagination.needPagination()).toBe(false);
      local.draw(context);
      expect(context.fillText.mock.calls.map(([label]) => label)).toEqual(['总计']);
      const { x, y, width, height } = items[0].getRect();
      const mouse = { offsetX: x + width / 2, offsetY: y + height / 2, stopPropagation: vi.fn(), preventDefault: vi.fn() };
      events.mousedownListener(mouse);
      events.mousemoveListener(mouse);
      expect(click).toHaveBeenCalledWith(mouse);
      expect(hover).toHaveBeenLastCalledWith('总计');
      local.destroy();
      events.mousedownListener(mouse);
      events.mousemoveListener(mouse);
      expect(click).toHaveBeenCalledOnce();
      expect(hover).toHaveBeenCalledOnce();
    } finally {
      dependency.clear();
      events.destroy();
    }
  });

  test.each(['left', 'right', 'center'])('%s 对齐在条目宽于容器时仍逐行绘制每个名称', (align) => {
    const labels = ['读取请求', '写入请求', '缓存请求'];
    const { items, legend, context } = setup(labels, 35);
    legend.setAlign(align);
    legend.setLegends(items);
    const rows = items.map(item => item.getRect());
    expect(rows.every(rect => rect.width > 35)).toBe(true);
    expect(rows.map(({ y }) => y)).toEqual(align === 'center' ? [10, 26, 42] : [10, 24, 38]);
    legend.draw(context);
    expect(context.fillText.mock.calls.map(([label]) => label)).toEqual(labels);
  });
});
