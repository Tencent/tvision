// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { createCanvasContext, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import { pointMultiplyMatrix } from '@tvision-charts/src/utils/matrixUtil';
import VisualMapForDrag from '@tvision-charts/src/component/visualMap/visualMapForDrag';
import VisualMapManager from '@tvision-charts/src/component/visualMap/visualMapManager';

describe('连续视觉映射', () => {
  afterEach(() => vi.restoreAllMocks());

  function layout(colors = ['#000000', '#ffffff']) {
    const context = createCanvasContext();
    const canvas = context as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(kind => (kind === '2d' ? canvas : null));
    mockChartTextHeight();
    const visualMap = new VisualMapForDrag();
    const manager = new VisualMapManager();
    manager.setVisualMap(visualMap);
    const bounds = { x: 0, y: 0, width: 320, height: 260 };
    const range = { min: 0, max: 100 };
    visualMap.setVisualMapParam({ ...range, width: 30, height: 160, text: ['高', '低'], textStyle: { color: '#333333', fontSize: '12px' } });
    manager.setRange(range);
    manager.setColorArray(colors);
    manager.setVisible(true);
    manager.calculateLayout(bounds);
    return { manager, visualMap, context, canvas };
  }

  function pointer({ x, y }: { x: number; y: number }) {
    return { offsetX: x, offsetY: y };
  }

  test('拖动两端更新过滤范围，释放后移动鼠标不会继续改变数值', () => {
    const { manager, visualMap } = layout();
    const change = vi.fn();
    manager.onChange(change);
    const bar = visualMap.visualMapBar;
    const center = ({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 });
    const drag = (from: ReturnType<typeof center>, toPercent: number) => {
      expect(manager.handleMouseDown(pointer(from))).toBe(true);
      const to = pointMultiplyMatrix({ x: 0.5, y: toPercent }, bar.getMatrix());
      manager.handleMouseMove(pointer(to));
      manager.handleMouseUp(pointer(to));
    };
    const lower = center(bar.startBtn.getRect());
    const upper = center(bar.endBtn.getRect());
    const minColor = manager.calculateColor(0);
    expect(minColor).toBeTruthy();
    drag(lower, 0.3);
    expect(bar.getStartPercent()).toBeGreaterThan(0.2);
    expect(manager.calculateColor(0)).toBeUndefined();
    drag(upper, 0.7);
    expect(bar.getEndPercent()).toBeLessThan(0.8);
    expect(manager.calculateColor(100)).toBeUndefined();
    expect(manager.calculateColor(50)).toBeTruthy();
    expect(change).toHaveBeenCalledTimes(2);
    expect(change).toHaveBeenLastCalledWith({ startPercent: bar.getStartPercent(), endPercent: bar.getEndPercent() });
    manager.handleMouseMove(pointer(lower));
    expect(change).toHaveBeenCalledTimes(2);
    expect(bar.selectedBtn).toBeNull();
    manager.setVisible(false);
    expect(manager.handleMouseDown(pointer(lower))).toBeUndefined();
  });

  test('绘制有效区间的渐变和两端标签，悬停时切换为指针对应读数', () => {
    const { manager, visualMap, context, canvas } = layout();
    const bar = visualMap.visualMapBar;
    manager.draw(canvas);
    expect(context.createLinearGradient).toHaveBeenCalledOnce();
    const gradient = context.createLinearGradient.mock.results[0].value;
    expect(gradient.addColorStop.mock.calls).toEqual([[1, '#000000'], [0, '#ffffff']]);
    expect(context.clip).toHaveBeenCalled();
    expect(context.fillText.mock.calls.map(([value]) => value)).toEqual(expect.arrayContaining(['高', '低', '100', '0']));
    const middle = pointMultiplyMatrix({ x: 0.5, y: 0.5 }, bar.getMatrix());
    manager.handleMouseMove(pointer(middle));
    expect(visualMap.showMovedTextRender).toBe(true);
    context.fillText.mockClear();
    manager.draw(canvas);
    expect(context.fillText.mock.calls.map(([value]) => value)).toContain('50');
    expect(context.arc).toHaveBeenCalledWith(middle.x, middle.y, 3, 0, Math.PI * 2);
    manager.handleMouseLeave({ offsetX: 310, offsetY: 10 });
    expect(visualMap.showMovedTextRender).toBe(false);
    manager.clearContextRect(canvas);
    const { x, y, width, height } = manager.getRect();
    expect(context.clearRect).toHaveBeenCalledWith(x, y, width, height);
  });

  test('单色视觉映射无需构造渐变，过滤范围钳制在相邻滑块之间', () => {
    const { manager, visualMap, context, canvas } = layout(['#0052d9']);
    const bar = visualMap.visualMapBar;
    bar.setStartPercent(0.25);
    bar.setEndPercent(2);
    expect(bar.getEndPercent()).toBe(1);
    expect(manager.calculateColor(75)).toBe('#0052d9');
    expect(manager.calculateColor(10)).toBeUndefined();
    bar.setEndPercent(0.1);
    expect(bar.getEndPercent()).toBe(0.25);
    manager.draw(canvas);
    expect(context.createLinearGradient).not.toHaveBeenCalled();
  });

  test('滑块被锁定在同一数值时返回起始色，重绘前清理滑块扩展边界', () => {
    const { manager, visualMap, context, canvas } = layout();
    const bar = visualMap.visualMapBar;
    bar.setStartPercent(1);
    expect(bar.getStartPercent()).toBe(1);
    expect(bar.getEndPercent()).toBe(1);
    expect(manager.calculateColor(100)).toBeTruthy();
    expect(manager.calculateColor(99)).toBeUndefined();
    expect(manager.calculateColor('100')).toBe(manager.calculateColor(100));
    expect(manager.calculateColor('缺失')).toBeUndefined();

    manager.setHeight(180);
    manager.calculateLayout({ x: 0, y: 0, width: 320, height: 290 });
    expect(bar.getRect().height).toBe(180);
    expect(manager.isNeedRecalculate()).toBe(true);
    manager.setNeedRepaint(false);
    expect(manager.isNeedRepaint()).toBe(false);
    bar.beforeDraw(canvas);
    const { x, y, width, height } = bar.getRect();
    expect(context.clearRect).toHaveBeenCalledWith(x, y, width, height);
  });
});
