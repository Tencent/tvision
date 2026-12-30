// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { createCanvasContext, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import { Toolbox, ToolboxLocalElement } from '@tvision-charts/src/component/toolbox/toolbox';

describe('区域缩放工具栏', () => {
  const rect = { x: 20, y: 15, width: 190, height: 40 };

  afterEach(() => vi.restoreAllMocks());

  function layout(show = true) {
    const context = createCanvasContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(kind => (
      kind === '2d' ? context as unknown as CanvasRenderingContext2D : null
    ));
    mockChartTextHeight();
    const toolbox = new Toolbox();
    const local = new ToolboxLocalElement();
    local.setToolbox(toolbox);
    local.setTempWidth(rect.width);
    toolbox.setToolboxParam({
      feature: { dataZoom: { show, title: { zoom: '区域缩放', back: '返回上一窗口' },
        iconStyle: { align: 'left', color: '#0052d9', borderWidth: 1, borderColor: '#e7e7e7',
          shadowColor: '#e7e7e7', shadowBluer: 2, shadowOffsetX: 1, shadowOffsetY: 1 } } },
    });
    local.calculateLayout(rect);
    return { toolbox, local, context };
  }

  function pointer(bounds: { x: number; y: number; width: number; height: number }) {
    return { offsetX: bounds.x + bounds.width / 2, offsetY: bounds.y + bounds.height / 2 };
  }

  test('区域缩放按钮启用选择并清空旧记录，撤销按最新窗口返回', () => {
    const { toolbox, local, context } = layout();
    const progress = vi.fn();
    toolbox.setZoomChangeCallback(progress);
    const [back, zoom] = toolbox.tableRender.getChildren()[0].getChildren()[0].getChildren();
    expect(local.getRect()).toEqual(rect);
    expect(local.applySize().width).toBe(190);
    expect(back.isEnable()).toBe(false);
    expect(zoom.isEnable()).toBe(false);
    toolbox.handleMouseDown(pointer(zoom.getRect()));
    expect(zoom.isEnable()).toBe(true);
    toolbox.addZoomRecord({ start: 0.15, end: 0.85 });
    toolbox.addZoomRecord({ start: 0.3, end: 0.6 });
    expect(back.isEnable()).toBe(true);
    toolbox.handleMouseDown(pointer(back.getRect()));
    expect(progress).toHaveBeenCalledWith(0.3, 0.6);
    expect(toolbox.zoomRecords).toEqual([{ start: 0.15, end: 0.85 }]);

    toolbox.handleMouseMove(pointer(zoom.getRect()));
    toolbox.handleMouseMove(pointer(zoom.getRect()));
    expect(toolbox.textRenderForTip.isVisible()).toBe(true);
    expect(toolbox.textRenderForTip.getText()).toBe('区域缩放');
    local.draw(context);
    expect(context.fillText).toHaveBeenCalledWith('区域缩放', expect.any(Number), expect.any(Number));
    expect(context.stroke).toHaveBeenCalled();
    expect(local.getDirtyRect().width).toBeGreaterThan(0);
    toolbox.handleMouseMove({ offsetX: 2, offsetY: 2 });
    expect(toolbox.textRenderForTip.isVisible()).toBe(false);
    toolbox.handleMouseMove(pointer(zoom.getRect()));
    toolbox.handleMouseLeave({ offsetX: 2, offsetY: 2 });
    expect(toolbox.textRenderForTip.isVisible()).toBe(false);

    toolbox.handleMouseDown(pointer(zoom.getRect()));
    expect(zoom.isEnable()).toBe(false);
    expect(back.isEnable()).toBe(false);
    expect(toolbox.zoomRecords).toHaveLength(0);
    toolbox.handleMouseDown({ offsetX: 2, offsetY: 2 });
    expect(progress).toHaveBeenCalledOnce();
    local.clearDirtyRect();
  });

  test('隐藏功能后移除按钮，局部图层随配置隐藏', () => {
    const { toolbox, local } = layout(false);
    expect(toolbox.tableRender.getChildren()).toHaveLength(0);
    toolbox.setToolboxParam({ feature: {} });
    expect(local.isVisible()).toBe(false);
    expect(local.getRect()).toBeUndefined();
    expect(local.applySize()).toBeUndefined();
    local.setVisible(false);
    expect(local.isVisible()).toBe(false);
  });

  test('提示字框贴近两端时保持在工具栏边界内', () => {
    const { toolbox } = layout();
    toolbox.showTip('缩放说明', { x: rect.x - 10, y: 15, width: 16, height: 20 });
    expect(toolbox.textRenderForTip.getRect().x).toBeGreaterThanOrEqual(rect.x);
    toolbox.showTip('返回上一窗口', { x: rect.x + rect.width - 8, y: 15, width: 16, height: 20 });
    const tip = toolbox.textRenderForTip.getRect();
    expect(tip.x + tip.width).toBeLessThanOrEqual(rect.x + rect.width);
  });
});
