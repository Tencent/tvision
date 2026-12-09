import { describe, expect, test, vi, beforeEach } from 'vitest';
import PickMark from '../pickedMark';
import { getTranslateMatrix } from '../../../utils/matrixUtil';

function createContext() {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    fill: vi.fn(),
  };
}

function createMark() {
  const mark = new PickMark();
  mark.setIndex(2);
  mark.setVisible(true);
  mark.setValueRange({ min: -3, max: 7 });
  return mark;
}

describe('PickMark', () => {
  test('首次绘制时计算矩形，并按指定样式裁剪和填充', () => {
    const mark = createMark();
    const ctx = createContext();
    mark.setMatrix(getTranslateMatrix(10, 20));
    mark.setClipRect({ x: 10, y: 18, width: 8, height: 7 });
    mark.setShadowStyle({
      color: '#123456',
      opacity: 0,
      shadowColor: '#654321',
      shadowBlur: 3,
      shadowOffsetX: 0,
      shadowOffsetY: 2,
    });

    mark.draw(ctx);

    expect(mark.getRect()).toEqual({ x: 11.5, y: 17, width: 1, height: 10 });
    expect(ctx.rect).toHaveBeenNthCalledWith(1, 10, 18, 8, 7);
    expect(ctx.rect).toHaveBeenNthCalledWith(2, 11.5, 17, 1, 10);
    expect(ctx.clip).toHaveBeenCalledBefore(ctx.fill);
    expect(ctx).toMatchObject({
      fillStyle: '#123456',
      globalAlpha: 0,
      shadowColor: '#654321',
      shadowBlur: 3,
      shadowOffsetX: 0,
      shadowOffsetY: 2,
    });
    expect(ctx.restore).toHaveBeenCalledAfter(ctx.fill);
  });

  test('空样式对象使用默认填充，且不裁剪', () => {
    const mark = createMark();
    const ctx = createContext();
    mark.setShadowStyle({});
    mark.calculateLayout();

    mark.draw(ctx);

    expect(ctx).toMatchObject({ fillStyle: '#E5E5E5', globalAlpha: 0.5 });
    expect(ctx.clip).not.toHaveBeenCalled();
    expect(ctx.fill).toHaveBeenCalledOnce();
  });

  test.each(['隐藏', '负索引', '无效数值范围'] as const)('%s时跳过绘制', (condition) => {
    const mark = createMark();
    const ctx = createContext();
    if (condition === '隐藏') mark.setVisible(false);
    if (condition === '负索引') mark.setIndex(-1);
    if (condition === '无效数值范围') mark.setValueRange({ min: NaN, max: 5 });

    mark.draw(ctx);

    expect(ctx.save).not.toHaveBeenCalled();
  });

  describe('[picked-mark-default-style] 未设置样式时使用默认填充', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(() => {
      const mark = createMark();
      const ctx = createContext();

      let failure: unknown;
      try {
        mark.draw(ctx);
      } catch (error) {
        failure = error;
      }
      verifyNormal = () => {
        expect(failure).toBeInstanceOf(TypeError);
        expect(failure).toHaveProperty(
          'message',
          "Cannot read properties of undefined (reading 'shadowColor')",
        );
      };
      verifyDefect = () => {
        expect(failure).toBeUndefined();
        expect(ctx.fill).toHaveBeenCalledOnce();
        expect(ctx).toMatchObject({ fillStyle: '#E5E5E5', globalAlpha: 0.5 });
      };
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });
});
