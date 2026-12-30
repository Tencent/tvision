// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import DivLegend from '@tvision-charts/src/component/legend/divLegend';

describe('DOM 图例', () => {
  test('按容器布局刷新内容并在销毁时移除自己创建的节点', () => {
    const legend = new DivLegend();
    const container = document.createElement('section');
    const placeholder = document.createElement('span');
    container.appendChild(placeholder);
    legend.setOuterDom(container);
    legend.setTempWidth(120);
    expect(legend.applySize()).toEqual({ width: 120, height: 150 });
    legend.arr = [{ name: '入口', color: '#0052d9' }, { name: '出口', color: '#d54941' }];
    legend.calculateLayout({ x: 5, y: 12, width: 120, height: 80 });
    const element = legend.container;
    expect(element.children).toHaveLength(2);
    expect(element.textContent).toContain('入口');
    expect(element.textContent).toContain('出口');
    expect(element.style).toMatchObject({ width: '120px', height: '80px', top: '12px', left: '5px' });
    legend.arr = [{ name: '重试', color: '#00a870' }];
    legend.calculateLayout({ x: 8, y: 12, width: 140, height: 80 });
    expect(legend.container).toBe(element);
    expect(element.children).toHaveLength(1);
    expect(element.textContent).toContain('重试');
    legend.destroy();
    expect(Array.from(container.children)).toEqual([placeholder]);
  });
});
