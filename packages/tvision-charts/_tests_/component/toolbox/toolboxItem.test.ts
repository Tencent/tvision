import { describe, expect, test, vi } from 'vitest';
import type { Toolbox } from '@tvision-charts/src/component/toolbox/toolbox';
import ToolBoxItem from '@tvision-charts/src/component/toolbox/toolboxItem';

describe('ToolBoxItem 悬停', () => {
  test('进入时按命中矩形显示提示，离开时关闭提示并重绘', () => {
    const toolbox = { showTip: vi.fn(), hideTip: vi.fn(), refresh: vi.fn() };
    const item = new ToolBoxItem(toolbox as unknown as Toolbox);
    const rect = { x: 5, y: 10, width: 40, height: 40 };
    item.setTitle('缩放');
    item.calculateLayout(rect);

    item.onMouseEnter();
    expect(toolbox.showTip).toHaveBeenCalledExactlyOnceWith('缩放', rect);
    expect(toolbox.showTip).toHaveBeenCalledBefore(toolbox.refresh);

    item.onMouseLeave();
    expect(toolbox.hideTip).toHaveBeenCalledOnce();
    expect(toolbox.refresh).toHaveBeenCalledTimes(2);
  });
});
