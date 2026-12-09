// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi, beforeEach } from 'vitest';
import { createCanvasContext } from '../../../../../tests/support/chartHarness';
import { generateIsEmptyPixel, generateMaskCanvas, getShapeFunction, loadImage } from '../util';

describe('异形词云的几何与文字遮罩', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  function mockCanvas() {
    const base = createCanvasContext();
    const context = Object.assign(base, { fillStyle: '', globalCompositeOperation: '' });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(kind => (
      kind === '2d' ? context as unknown as CanvasRenderingContext2D : null
    ));
    return context;
  }

  test.each([
    ['triangle', 3], ['triangleUpright', 3], ['triangleForward', 3], ['diamond', 4],
    ['square', 4], ['pentagon', 5], ['star', 10],
  ])('%s 遮罩路径闭合，顶点保持在矩形画布内', (shape, vertices) => {
    const ctx = mockCanvas();
    const canvas = generateMaskCanvas({ type: 'geometric', shape }, 100, 64);
    expect([canvas.width, canvas.height]).toEqual([100, 64]);
    expect(ctx.moveTo).toHaveBeenCalledOnce();
    expect(ctx.lineTo).toHaveBeenCalledTimes(vertices - 1);
    expect(ctx.closePath).toHaveBeenCalledOnce();
    expect(ctx.fill).toHaveBeenCalledOnce();
    [...ctx.moveTo.mock.calls, ...ctx.lineTo.mock.calls].forEach(([x, y]) => {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(canvas.width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(canvas.height);
    });
  });

  test('心形复用遮罩画布时先擦除旧内容，随后用连续曲线画出空心遮罩', () => {
    const ctx = mockCanvas();
    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 30;
    expect(generateMaskCanvas({ type: 'geometric', shape: 'cardioid', hollow: true }, 96, 80, canvas)).toBe(canvas);
    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 40, 30);
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 96, 80);
    expect(ctx.globalCompositeOperation).toBe('xor');
    expect(ctx.bezierCurveTo).toHaveBeenCalledTimes(99);
    expect(ctx.bezierCurveTo.mock.calls.flat().every(Number.isFinite)).toBe(true);
    expect(ctx.closePath).toHaveBeenCalledOnce();
  });

  test('方形和圆形的径向距离符合各自边界，未知形状的径向函数回落到圆', () => {
    expect(getShapeFunction('square')(Math.PI / 4)).toBeCloseTo(Math.SQRT2);
    expect(getShapeFunction('diamond')(Math.PI / 4)).toBeCloseTo(Math.SQRT1_2);
    expect(getShapeFunction('circle')(Math.PI / 7)).toBe(1);
    expect(getShapeFunction('unknown')(Math.PI / 7)).toBe(1);
    expect(getShapeFunction('triangleForward')(0)).toBeCloseTo(1);
    expect(getShapeFunction('triangle')(Math.PI / 2)).toBeCloseTo(1);
    expect(getShapeFunction('pentagon')(-0.955)).toBeCloseTo(1);
    expect(getShapeFunction('star')(-0.955)).toBeCloseTo(1);
    expect(getShapeFunction('star')(-0.955 + Math.PI / 9)).toBeLessThan(1);
  });

  test('文字遮罩按画布居中，并使用配置的填充色和反相模式', () => {
    const ctx = mockCanvas();
    generateMaskCanvas({
      type: 'text', text: '云', fontVariant: 'normal', hollow: true, fill: '#0052d9',
    }, 80, 30);
    expect(ctx.measureText).toHaveBeenCalledWith('云');
    expect(ctx.fillText).toHaveBeenCalledWith('云', 40, 15);
    expect(ctx.fillStyle).toBe('#0052d9');
    expect(ctx.globalCompositeOperation).toBe('xor');
  });

  test('圆形遮罩以短边确定半径，矩形遮罩填满原始长宽', () => {
    const ctx = mockCanvas();
    generateMaskCanvas({ type: 'geometric', shape: 'circle' }, 96, 32);
    expect(ctx.arc).toHaveBeenCalledWith(48, 16, 16, 0, 2 * Math.PI, true);
    ctx.fillRect.mockClear();
    ctx.arc.mockClear();
    generateMaskCanvas({ type: 'geometric', shape: 'rect', fill: '#0052d9' }, 96, 32);
    expect(ctx.arc).not.toHaveBeenCalled();
    expect(ctx.fillRect.mock.calls).toEqual([[0, 0, 96, 32], [0, 0, 96, 32]]);
    expect(ctx.fillStyle).toBe('#0052d9');
  });

  describe('[wordcloud-shape-text-mask-scale-order] 斜体文本过宽时先缩放，再绘制遮罩文字', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const ctx = mockCanvas();
      const text = '很长的斜体文字遮罩';
      generateMaskCanvas({ type: 'text', text, fontStyle: 'italic', fontVariant: 'normal' }, 24, 16);
      expect(ctx.scale).toHaveBeenCalledOnce();
      const [horizontal, vertical] = ctx.scale.mock.calls[0];
      expect(horizontal).toBeLessThan(1);
      expect(vertical).toBe(horizontal);
      const observed = ctx.scale.mock.invocationCallOrder[0];
      verifyDefect = () => {
        expect(observed).toBeLessThan(ctx.fillText.mock.invocationCallOrder[0]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('图片源无效时直接返回，实际加载失败时转交错误事件', async () => {
    expect(loadImage('')).toBeNull();
    expect(loadImage('invalid image source')).toBeNull();
    const source = 'https://example.invalid/mask.png';
    const error = new Event('error');
    const images = vi.spyOn(window, 'Image').mockImplementation(function () {
      const image = document.createElement('img');
      Object.defineProperty(image, 'src', {
        set(value: string) {
          expect(value).toBe(source);
          image.dispatchEvent(error);
        },
      });
      return image;
    });
    await expect(loadImage(source)).rejects.toBe(error);
    expect(images).toHaveBeenCalledOnce();
  });

  test('无 2D 上下文时，几何遮罩与自定义背景分别报告失败', () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(() => generateMaskCanvas({ type: 'geometric', shape: 'circle' }, 4, 12))
      .toThrow('generateMaskCanvas tempContext is undefined');
    expect(() => generateIsEmptyPixel('#0052d9')).toThrow('generateIsEmptyPixel bctx is undefined');
    expect(getContext).toHaveBeenCalledTimes(2);
  });
});
