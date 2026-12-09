// @vitest-environment jsdom
import { describe, expect, test, vi, beforeEach } from 'vitest';
import ProgressBar from '../progressBar';
import { OptionManager } from '../../../option/optionManager';

function createProgressBar(value: [number, number], optionManager = new OptionManager()) {
  const parentDom = document.createElement('div');
  const onValueChange = vi.fn();
  const bar = new ProgressBar({
    parentDom,
    optionManager,
    x: 10,
    y: 10,
    width: 214,
    value,
    onValueChange,
  });
  bar.setVisible(true);
  return { bar, onValueChange };
}

describe('DataZoom ProgressBar', () => {
  test('限位保持两侧滑块有序且处于 0 到 1', () => {
    const { bar } = createProgressBar([0.25, 0.75]);
    bar.setLeftBtnValue(-1);
    bar.setRightBtnValue(2);
    expect([bar.getLeftBtnValue(), bar.getRightBtnValue()]).toEqual([0, 1]);

    bar.setRightBtnValue(0.5);
    bar.setLeftBtnValue(0.9);
    bar.setRightBtnValue(0.2);
    expect([bar.getLeftBtnValue(), bar.getRightBtnValue()]).toEqual([0.5, 0.5]);
    expect(bar.validate()).toBe(true);
  });

  test('拖动选区会提交窗口变化，释放后停止提交', () => {
    const { bar, onValueChange } = createProgressBar([0.25, 0.75]);
    const centerX = bar.x + bar.getProgressLength() / 2;
    const centerY = bar.y + bar.height / 2;
    const step = bar.getProgressLength() / 10;

    bar.mousedownListener({ offsetX: centerX, offsetY: centerY });
    bar.mousemoveListener({ offsetX: centerX + step, offsetY: centerY });
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([0.35, 0.85]);

    bar.mouseupListener();
    bar.mousemoveListener({ offsetX: centerX + step * 2, offsetY: centerY });
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  test('隐藏时返回零尺寸', () => {
    const { bar } = createProgressBar([0.25, 0.75]);
    expect(bar.applySize().width).toBeGreaterThan(0);
    bar.setVisible(false);
    expect(bar.applySize()).toEqual({ width: 0, height: 0 });
  });

  test('拖动两个滑块分别更新对应端点，移出后结束拖动', () => {
    const { bar, onValueChange } = createProgressBar([0.25, 0.75]);
    const length = bar.getProgressLength();
    const y = bar.y + bar.height / 2;
    const left = bar.x + length * 0.25 + 2;
    const right = bar.x + length * 0.75 + bar.getBtnWidth() + 2;

    bar.mousedownListener({ offsetX: left, offsetY: y });
    bar.mousemoveListener({ offsetX: left - length / 8, offsetY: y });
    expect(onValueChange).toHaveBeenLastCalledWith([0.125, 0.75]);
    bar.mouseleaveListener();
    bar.mousemoveListener({ offsetX: left, offsetY: y });
    expect(onValueChange).toHaveBeenCalledOnce();

    bar.mousedownListener({ offsetX: right, offsetY: y });
    bar.mousemoveListener({ offsetX: right + length / 8, offsetY: y });
    expect(onValueChange).toHaveBeenLastCalledWith([0.125, 0.875]);
  });

  test('绘制选区轨道和两端滑块，隐藏后跳过绘制', () => {
    const { bar } = createProgressBar([0.25, 0.75]);
    const ctx = {
      arc: vi.fn(), beginPath: vi.fn(), closePath: vi.fn(), fill: vi.fn(),
      lineTo: vi.fn(), moveTo: vi.fn(), rect: vi.fn(), restore: vi.fn(), save: vi.fn(), stroke: vi.fn(),
    };

    bar.draw(ctx);

    expect(ctx.rect).toHaveBeenNthCalledWith(2,
      bar.x + bar.getBtnWidth() / 2 + bar.getProgressLength() / 4,
      expect.any(Number),
      bar.getProgressLength() / 2 + bar.buttonStyle.width,
      bar.progressStyle.height,
    );
    expect(ctx.fill).toHaveBeenCalledTimes(3);
    expect(ctx.restore).toHaveBeenCalledTimes(ctx.save.mock.calls.length);

    bar.setVisible(false);
    bar.draw(ctx);
    expect(ctx.fill).toHaveBeenCalledTimes(3);
  });

  test('旧版颜色、透明度和高度配置仍适用于轨道和滑块', () => {
    const options = new OptionManager();
    options.setOption({
      dataZoom: [{}, {
        height: 20,
        padding: [1, 2, 3, 4],
        btnStrokeColor: 'red',
        strokeColor: 'blue',
        fillColor: 'green',
        fillOpacity: 0,
      }],
    });
    const { bar } = createProgressBar([0.25, 0.75], options);

    expect(bar.buttonStyle).toMatchObject({ borderColor: 'red', height: 20 });
    expect(bar.progressStyle).toMatchObject({
      height: 16,
      borderColor: 'blue',
      backgroundColor: 'green',
      opacity: 0,
    });
    expect(bar.paddings).toEqual({ paddingTop: 1, paddingRight: 2, paddingBottom: 3, paddingLeft: 4 });
    bar.setBtnHeight(18);
    expect(bar.getBtnHeight()).toBe(20);
  });

  test.each([
    [[-1, 2], [0, 1]],
    [[2, 0.4], [1, 1]],
    [[0.8, 0.2], [0.8, 0.8]],
  ] as [[number, number], [number, number]][])('规范化越界或反向选区 %j', (input, expected) => {
    const { bar } = createProgressBar(input);
    expect(bar.validate()).toBe(false);
    bar.normalizeValue();
    expect([bar.getLeftBtnValue(), bar.getRightBtnValue()]).toEqual(expected);
    expect(bar.validate()).toBe(true);
  });

  test('选区拖到左边界时保留跨度，隐藏后不处理移动', () => {
    const { bar, onValueChange } = createProgressBar([0.25, 0.75]);
    const y = bar.y + bar.height / 2;
    const x = bar.x + bar.getProgressLength() / 2;
    bar.mousedownListener({ offsetX: x, offsetY: y });
    bar.mousemoveListener({ offsetX: 1, offsetY: y });
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([0, 0.5]);

    bar.setVisible(false);
    bar.mousemoveListener({ offsetX: x, offsetY: y });
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  describe('[data-zoom-zero-end] 初始化时保留显式零值作为右端点', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { bar } = createProgressBar([0, 0]);
      const observed = bar.getRightBtnValue();
      verifyDefect = () => {
        expect(observed).toBe(0);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });
});
