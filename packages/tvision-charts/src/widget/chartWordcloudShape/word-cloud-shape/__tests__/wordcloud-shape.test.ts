// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi, beforeEach } from 'vitest';
import Animation, { AnimationCore } from '../../../../animation/animation';
import EventHandler from '../../../../event/EventHandler';
import RotateTextRender from '../../../../render/rotateTextRender';
import { OptionManager } from '../../../../option/optionManager';
import { mockChartTextHeight } from '../../../../../tests/support/chartHarness';
import { ChartWordcloudShapeComponent } from '../../chartWordcloudShapeComponent';
import TooltipHandler from '../../TooltipHandler';
import { transform } from '../wordcloud-shape';
import type { WordCloudShapeOptions } from '../interface';

function installRasterCanvas(imagePixel?: (x: number, y: number, width: number, height: number) => boolean) {
  const contexts = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement, kind: string) {
    if (kind !== '2d') return null;
    const previous = contexts.get(this);
    if (previous) return previous;
    let point = [0, 0];
    let glyphs: number[][] = [];
    let circle: number[] | undefined;
    let imageBounds: { x: number; y: number; width: number; height: number } | undefined;
    const ctx = {
      fillStyle: '#fff',
      save() {}, restore() {}, rotate: vi.fn(), beginPath() {}, fillRect() {}, fill() {}, strokeText() {},
      arc(x: number, y: number, r: number) { circle = [x, y, r]; },
      drawImage: vi.fn((image: HTMLImageElement | HTMLCanvasElement, x: number, y: number, width = image.width, height = image.height) => {
        if (imagePixel) imageBounds = { x, y, width, height };
        else circle = [x + width / 2, y + height / 2, Math.min(width, height) / 2];
      }),
      putImageData: vi.fn(),
      clearRect() { glyphs = []; circle = undefined; imageBounds = undefined; },
      measureText(text: string) { return { width: text.startsWith('过宽') ? 84 : 10 }; },
      translate(x: number, y: number) { point = [x, y]; },
      fillText: vi.fn((text: string) => {
        const [x, y] = point;
        glyphs.push([x, y, text === '过宽' ? 40 : 1]);
      }),
      getImageData(left: number, top: number, width: number, height: number) {
        const data = new Uint8ClampedArray(width * height * 4);
        if (circle) {
          const [centerX, centerY, radius] = circle;
          for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
              if ((x - centerX) ** 2 + (y - centerY) ** 2 < radius ** 2) data[(y * width + x) * 4 + 3] = 255;
            }
          }
        }
          if (imageBounds) {
          const rect = imageBounds;
          for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
              if (imagePixel(left + x - rect.x, top + y - rect.y, rect.width, rect.height)) {
                data[(y * width + x) * 4 + 3] = 255;
              }
            }
          }
        }
        glyphs.forEach(([x, y, offset]) => {
          data[(y * width + x) * 4 + 3] = 255;
          data[(y * width + x + offset) * 4 + 3] = 255;
        });
        return { data, width, height, colorSpace: 'srgb' };
      },
    } as unknown as CanvasRenderingContext2D;
    contexts.set(this, ctx);
    return ctx;
  });
}

describe('异形词云布局输出', () => {
  afterEach(() => vi.restoreAllMocks());

  test.each(['default', 'ensureMapping', 'ensureMappingEnlarge'] as const)('%s 布局将核心词和填充词放在遮罩内且不重叠', (layoutMode) => {
    installRasterCanvas();
    const onUpdateMaskCanvas = vi.fn();
    const options: WordCloudShapeOptions = {
      size: [63.5, 30.5], shape: { type: 'geometric', shape: 'circle' }, text: { field: 'name' },
      layoutMode, random: false, fontSize: { field: 'weight' }, fontSizeRange: [4, 9],
      minInitFontSize: 4, minFontSize: 2, fillingInitialFontSize: 5, fillingDeltaFontSize: 2,
      fillingTimes: 1, fillingXStep: 6, fillingYStep: 4, dataIndexKey: 'id',
      colorField: { field: 'weight' }, fillingColorField: { field: 'weight' }, colorMode: layoutMode === 'default' ? 'ordinal' : 'linear',
      colorList: ['#0052d9', '#d54941'], onUpdateMaskCanvas,
    };
    const words = [{ name: '边界', weight: 5 }, { name: '布局', weight: 10 }];
    const result = transform(options, words);
    expect(result).toBeInstanceOf(Array);
    if (!Array.isArray(result)) throw new Error('几何遮罩应同步完成布局');
    const keywords = result.filter(item => !item.isFillingWord && item.visible);
    const filling = result.filter(item => item.isFillingWord);
    expect(keywords.map(item => item.name)).toEqual(['布局', '边界']);
    expect(filling.length).toBeGreaterThan(0);
    expect(options.size).toEqual([64, 31]);
    expect(onUpdateMaskCanvas).toHaveBeenCalledOnce();
    const mask = onUpdateMaskCanvas.mock.lastCall[0] as HTMLCanvasElement;
    const pixels = mask.getContext('2d').getImageData(0, 0, mask.width, mask.height).data;
    const occupied = new Set<number>();
    for (const { x, y } of [...keywords, ...filling]) {
      for (const pixelX of [Math.trunc(x), Math.trunc(x) + 1]) {
        const pixel = Math.trunc(y) * mask.width + pixelX;
        expect(pixels[pixel * 4 + 3]).toBe(255);
        expect(occupied.has(pixel)).toBe(false);
        occupied.add(pixel);
      }
    }
    expect(new Set(result.map(item => item.id)).size).toBe(result.length);
  });

  test('容器零宽返回空布局，空词列表不会读取画布', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
    const options: WordCloudShapeOptions = { size: [0, 10], shape: 'circle', text: { field: 'name' } };
    expect(transform(options, [{ name: '未布局' }])).toEqual([]);
    expect(error).toHaveBeenCalledOnce();
    expect(transform({ ...options, size: [10, 10] }, [])).toEqual([]);
    expect(getContext).not.toHaveBeenCalled();
  });

  function renderWords(
    data: { name: string; value: number; visible?: boolean; angle?: number; x?: number; y?: number }[],
    config: Partial<WordCloudShapeOptions> = {},
  ) {
    installRasterCanvas();
    mockChartTextHeight();
    const options = new OptionManager();
    options.setOption({
      animation: false,
      wordcloudShape: {
        shape: { type: 'geometric', shape: 'circle' }, layoutMode: 'default',
        minInitFontSize: 4, fontSizeRange: [4, 8], fillingTimes: 0, textLayoutTimes: 1,
        fillingInitialFontSize: 4, fillingDeltaFontSize: 1, fillingColorField: { field: 'name' },
        ...config,
      },
    }, 'tvision');
    const events = new EventHandler();
    const component = new ChartWordcloudShapeComponent();
    const cloud = component.createChart(options, { data }, events, { width: 64, height: 31 });
    const context = document.createElement('canvas').getContext('2d');
    cloud.draw(context);
    cloud.draw(context);
    return { cloud, context };
  }

  test('组件绘制核心词，悬停返回原始数据并在取消时停止提示', () => {
    const data = [{ name: '核心', value: 8, x: 0, y: 0 }];
    const { cloud, context } = renderWords(data);
    expect(context.fillText).toHaveBeenCalledWith('核心', expect.any(Number), expect.any(Number));
    const point = { x: data[0].x, y: data[0].y };
    const handler = new TooltipHandler();
    const handleTooltip = vi.fn();
    expect(handler.concert([cloud])).toBe(true);
    handler.showTooltip([cloud], { point, handleTooltip });
    expect(handleTooltip).toHaveBeenCalledWith(point, [{
      items: [expect.objectContaining({ name: '核心', value: 8, seriesType: 'wordcloudShape' })],
    }]);
    handler.showTooltip([cloud], { point, handleTooltip, isCancel: true });
    handler.showTooltip([cloud], { point: { x: -1, y: -1 }, handleTooltip });
    expect(handleTooltip).toHaveBeenCalledOnce();
  });

  describe('[wordcloud-shape-hidden-word-drawn] 放置失败的词不应绘制', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const data = [
        { name: '过宽', value: 8, visible: true },
        { name: '可见', value: 4, visible: false },
      ];
      const { context } = renderWords(data);
      expect(data[0].visible).toBe(false);
      expect(data[1].visible).toBe(true);
      expect(context.fillText).toHaveBeenCalledWith('可见', expect.any(Number), expect.any(Number));
      const observed = context.fillText;
      verifyDefect = () => {
        expect(observed).not.toHaveBeenCalledWith('过宽', expect.any(Number), expect.any(Number));
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('图片遮罩在加载完毕后渐进生成布局，释放后清除输出', async () => {
    installRasterCanvas();
    const NativeImage = window.Image;
    const image = new NativeImage(40, 40);
    vi.stubGlobal('Image', function () { return image; });
    try {
      const onUpdateMaskCanvas = vi.fn();
      const options: WordCloudShapeOptions = {
        size: [64, 32], shape: '<svg xmlns="http://www.w3.org/2000/svg"/>',
        text: { field: 'name' }, fillingTimes: 0, minInitFontSize: 4, onUpdateMaskCanvas,
        fillingInitialFontSize: 4, fillingDeltaFontSize: 1, fillingColorField: { field: 'name' },
      };
      const task = transform(options, [{ name: '图形' }]);
      if (Array.isArray(task)) throw new Error('需等待图片遮罩加载');
      expect(task.unfinished()).toBe(true);
      task.progressiveRun();
      expect(task.progressiveOutput()).toEqual([]);
      image.dispatchEvent(new Event('load'));
      await Promise.resolve();
      expect(onUpdateMaskCanvas).toHaveBeenCalledOnce();
      task.progressiveRun();
      expect(task.unfinished()).toBe(false);
      expect(task.output()).toEqual([expect.objectContaining({ name: '图形', visible: true })]);
      task.release();
      expect(task.output()).toEqual([]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  function layoutColoredWords(weighted: boolean) {
    installRasterCanvas();
    const output = transform({
      shape: { type: 'geometric', shape: 'circle' }, size: [80, 71], text: { field: 'name' },
      fontSize: weighted ? { field: 'weight' } : undefined,
      minInitFontSize: 2, minFontSize: 2, fillingTimes: 0, fillingInitialFontSize: 4, fillingDeltaFontSize: 1,
      colorMode: 'ordinal', colorField: { field: 'category' }, fillingColorField: { field: 'category' },
      colorList: ['#0052d9', '#d54941'], dataIndexKey: 'id',
    }, [{ name: 'A', weight: 1, category: '读取' }, { name: 'B', weight: 10, category: '写入' }]);
    if (!Array.isArray(output)) throw new Error('几何遮罩应同步完成布局');
    const a = output.find(item => item.name === 'A');
    const b = output.find(item => item.name === 'B');
    expect(a).toMatchObject({ color: '#0052d9', visible: true });
    expect(b).toMatchObject({ color: '#d54941', visible: true });
    return { a, b };
  }

  test('按权重自动计算字号范围，分类色与词语保持对应', () => {
    const { a, b } = layoutColoredWords(true);
    expect(a.fontSize).toBeGreaterThan(2);
    expect(b.fontSize).toBeGreaterThan(a.fontSize);
  });

  describe('[wordcloud-shape-auto-font-minimum] 缺省字号时按遮罩计算字号', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { a, b } = layoutColoredWords(false);
      expect(b.fontSize).toBe(a.fontSize);
      const observed = a.fontSize;
      verifyDefect = () => {
        expect(observed).toBeGreaterThan(2);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('线性色阶给核心词插值，独立的单色填充调色板对所有填充词生效', () => {
    installRasterCanvas();
    const result = transform({
      size: [64, 32], shape: { type: 'geometric', shape: 'circle' }, text: { field: 'name' },
      layoutMode: 'default', random: false, fontSize: { field: 'value' }, fontSizeRange: [4, 8],
      minInitFontSize: 4, minFontSize: 2, fillingInitialFontSize: 5, fillingDeltaFontSize: 2,
      fillingTimes: 1, fillingXStep: 6, fillingYStep: 4, dataIndexKey: 'id',
      colorMode: 'linear', colorField: { field: 'value' }, colorList: ['#000', '#fff'],
      fillingColorField: { field: 'secondary' }, fillingColorList: ['#00f'],
    }, [
      { name: '低', value: 0, secondary: 10 },
      { name: '中', value: 5, secondary: 0 },
      { name: '高', value: 10, secondary: 5 },
    ]);
    if (!Array.isArray(result)) throw new Error('几何遮罩应同步完成布局');
    const keywords = result.filter(word => !word.isFillingWord);
    expect(keywords.map(({ name, color }) => [name, color])).toEqual([
      ['高', 'rgb(255,255,255)'], ['中', 'rgb(128,128,128)'], ['低', 'rgb(0,0,0)'],
    ]);
    const filling = result.filter(word => word.isFillingWord);
    expect(filling.length).toBeGreaterThan(0);
    expect(new Set(filling.map(word => word.color))).toEqual(new Set(['rgb(0,0,255)']));
  });

  test('损坏的图片遮罩结束渐进任务，且不发布遮罩或布局结果', async () => {
    installRasterCanvas();
    const image = document.createElement('img');
    vi.stubGlobal('Image', function () { return image; });
    try {
      const onUpdateMaskCanvas = vi.fn();
      const task = transform({
        size: [64, 32], shape: 'https://example.invalid/mask.png', text: { field: 'name' }, onUpdateMaskCanvas,
      }, [{ name: '等待图片' }]);
      if (Array.isArray(task)) throw new Error('需等待图片遮罩加载');
      expect(task.unfinished()).toBe(true);
      image.dispatchEvent(new Event('error'));
      await Promise.resolve();
      await Promise.resolve();
      task.progressiveRun();
      expect(task.unfinished()).toBe(false);
      expect(task.output()).toEqual([]);
      expect(onUpdateMaskCanvas).not.toHaveBeenCalled();
      task.release();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('分类色阶为填充层使用独立颜色，直接提供的颜色优先于两个调色板', () => {
    installRasterCanvas();
    const transformed = transform({
      size: [64, 32], shape: { type: 'geometric', shape: 'circle' }, text: { field: 'name' },
      random: false, fontSize: datum => datum.weight, fontSizeRange: [4, 8], minInitFontSize: 4,
      colorMode: 'ordinal', colorField: { field: 'category' }, colorHexField: { field: 'hex' },
      colorList: ['#0052d9', '#d54941'],
      fillingColorField: { field: 'secondary' }, fillingColorList: ['#174', '#307'],
      fillingTimes: 1, fillingXRatioStep: 0.1, fillingYRatioStep: 0.17,
      fillingInitialFontSize: 4, fillingDeltaFontSize: 1,
      fontOpacity: { field: 'alpha' },
      as: {
        x: 'x', y: 'y', fontFamily: 'fontFamily', fontSize: 'fontSize', fontStyle: 'fontStyle', fontWeight: 'fontWeight',
        angle: 'angle', visible: 'visible', color: 'paint', opacity: 'alphaOut', isFillingWord: 'filler',
      },
    }, [
      { name: 'A', category: '甲', secondary: '西', hex: '#eca100', weight: 10, alpha: 0.6 },
      { name: 'B', category: '乙', secondary: '东', weight: 5, alpha: 0.7 },
    ]);
    if (!Array.isArray(transformed)) throw new Error('几何遮罩应同步完成布局');
    expect(transformed.filter(word => !word.filler)).toEqual([
      expect.objectContaining({ name: 'A', paint: '#eca100', alphaOut: 0.6 }),
      expect.objectContaining({ name: 'B', paint: '#d54941', alphaOut: 0.7 }),
    ]);
    const fill = transformed.filter(word => word.filler);
    expect(new Set(fill.map(({ name }) => name))).toEqual(new Set(['A', 'B']));
    fill.forEach(({ name, paint }) => expect(paint).toBe(name === 'A' ? '#eca100' : '#307'));
  });

  test('同字段使用相同调色板时，填充词沿用对应核心词颜色', () => {
    installRasterCanvas();
    const transformed = transform({
      size: [64, 32], shape: { type: 'geometric', shape: 'circle' }, text: { field: 'name' },
      random: false, fontSize: 6, minInitFontSize: 4,
      colorField: { field: 'category' }, fillingColorField: { field: 'category' },
      colorList: ['#0052d9', '#d54941'], fillingColorList: ['#0052d9', '#d54941'],
      fillingTimes: 1, fillingXStep: 6, fillingYStep: 4,
      fillingInitialFontSize: 4, fillingDeltaFontSize: 1,
    }, [{ name: '甲', category: 0 }, { name: '乙', category: 1 }]);
    if (!Array.isArray(transformed)) throw new Error('几何遮罩应同步完成布局');
    const coreColors = new Map(transformed.filter(word => !word.isFillingWord).map(({ name, color }) => [name, color]));
    expect([...coreColors.values()]).toEqual(['#0052d9', '#d54941']);
    const fill = transformed.filter(word => word.isFillingWord);
    expect(fill.length).toBeGreaterThan(0);
    fill.forEach(({ name, color }) => expect(color).toBe(coreColors.get(name)));
  });

  test('图片遮罩含两个区域时按权重分词，并根据遮罩面积计算填充字号', async () => {
    const islands = (x: number, y: number) => (
      (x >= 2 && x < 25 && y >= 8 && y < 59) || (x >= 34 && x < 77 && y >= 19 && y < 61)
    );
    installRasterCanvas(islands);
    const image = new Image(80, 64);
    vi.stubGlobal('Image', function () { return image; });
    try {
      const task = transform({
        size: [80, 64], shape: 'https://example.invalid/islands.png', text: { field: 'name' },
        fontSize: { field: 'weight' }, minInitFontSize: 4, minFontSize: 2, random: false,
        fillingTimes: 1, fillingXStep: 8, fillingYStep: 6, fillingRatio: 80,
      }, [{ name: 'A', weight: 10 }, { name: 'B', weight: 1 }]);
      if (Array.isArray(task)) throw new Error('需等待图片遮罩加载');
      image.dispatchEvent(new Event('load'));
      await Promise.resolve();
      task.progressiveRun();
      const output = task.output();
      const a = output.find(word => word.name === 'A' && !word.isFillingWord);
      const b = output.find(word => word.name === 'B' && !word.isFillingWord);
      expect(a.visible).toBe(true);
      expect(b.visible).toBe(true);
      expect(a.x).toBeGreaterThan(34);
      expect(b.x).toBeLessThan(25);
      expect(a.fontSize).toBeGreaterThan(b.fontSize);
      const filling = output.filter(word => word.isFillingWord);
      expect(filling.length).toBeGreaterThan(0);
      filling.forEach(word => {
        expect(islands(word.x, word.y)).toBe(true);
        expect(word.fontSize).toBeGreaterThan(0);
        expect(word.fontSize).toBeLessThan(a.fontSize);
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('无效图片地址直接结束，透明图片完成加载后不生成词语', async () => {
    installRasterCanvas(() => false);
    const options: WordCloudShapeOptions = {
      size: [32, 24], shape: 'not an image source', text: { field: 'name' }, onUpdateMaskCanvas: vi.fn(),
    };
    const words = [{ name: '隐藏' }];
    expect(transform(options, words)).toEqual([]);
    expect(options.onUpdateMaskCanvas).not.toHaveBeenCalled();

    const image = new Image(32, 24);
    vi.stubGlobal('Image', function () { return image; });
    try {
      const task = transform({ ...options, shape: 'https://example.invalid/transparent.png' }, words);
      if (Array.isArray(task)) throw new Error('需等待图片遮罩加载');
      image.dispatchEvent(new Event('load'));
      await Promise.resolve();
      task.progressiveRun();
      expect(options.onUpdateMaskCanvas).toHaveBeenCalledOnce();
      expect(task.unfinished()).toBe(false);
      expect(task.output()).toEqual([]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  describe('[wordcloud-shape-cropped-mask-redrawn] 图片裁边后用裁好的宽高和像素生成布局遮罩', () => {
    let verifyDefect: () => void;

    beforeEach(async () => {
      installRasterCanvas((x, y) => x >= 4 && x < 12 && y >= 2 && y < 6);
      const image = new Image(16, 12);
      vi.stubGlobal('Image', function () {
        return image;
      });
      try {
        const onUpdateMaskCanvas = vi.fn();
        const task = transform(
          {
            size: [32, 32],
            shape: 'https://example.invalid/with-border.png',
            removeWhiteBorder: true,
            text: { field: 'name' },
            onUpdateMaskCanvas,
          },
          [{ name: 'A' }],
        );
        if (Array.isArray(task)) throw new Error('需等待图片遮罩加载');
        image.dispatchEvent(new Event('load'));
        await Promise.resolve();
        expect(onUpdateMaskCanvas).toHaveBeenCalledOnce();
        const mask = onUpdateMaskCanvas.mock.calls[0][0] as HTMLCanvasElement;
        const ctx = mask.getContext('2d');
        expect(ctx.putImageData).toHaveBeenCalledWith(expect.objectContaining({ width: 8, height: 4 }), 0, 0);
        const observed = [mask.width, mask.height];
        verifyDefect = () => {
          expect(observed).toEqual([32, 32]);
          expect(vi.mocked(ctx.drawImage).mock.lastCall.slice(-4)).toEqual([0, 8, 32, 16]);
        };
      } finally {
        vi.unstubAllGlobals();
      }
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('图片遮罩未就绪时只排队一个绘制任务，加载后通过连续帧发布词语', async () => {
    installRasterCanvas();
    mockChartTextHeight();
    const image = new Image(32, 32);
    const callbacks: FrameRequestCallback[] = [];
    const requestFrame = vi.fn((callback: FrameRequestCallback) => callbacks.push(callback));
    vi.stubGlobal('Image', function () { return image; });
    vi.stubGlobal('requestAnimationFrame', requestFrame);
    try {
      const options = new OptionManager();
      options.setOption({
        animation: false,
        wordcloudShape: {
          shape: 'https://example.invalid/async.png', layoutMode: 'default',
          minInitFontSize: 4, fontSizeRange: [4, 8], fillingTimes: 0,
          fillingInitialFontSize: 4, fillingDeltaFontSize: 1,
        },
      }, 'tvision');
      const events = new EventHandler();
      const component = new ChartWordcloudShapeComponent();
      const cloud = component.createChart(options, { data: [{ name: '加载后', value: 8 }] }, events, { width: 64, height: 32 });
      const context = document.createElement('canvas').getContext('2d');
      cloud.draw(context);
      cloud.draw(context);
      expect(context.fillText).not.toHaveBeenCalled();
      expect(requestFrame).toHaveBeenCalledOnce();

      callbacks.shift()(16);
      expect(callbacks).toHaveLength(1);
      expect(context.fillText).not.toHaveBeenCalled();
      image.dispatchEvent(new Event('load'));
      await Promise.resolve();
      callbacks.shift()(32);
      callbacks.shift()(48);
      expect(callbacks).toHaveLength(0);
      cloud.draw(context);
      expect(context.fillText).toHaveBeenCalledWith('加载后', expect.any(Number), expect.any(Number));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('单色色阶扩展为两个端点，布局后每个核心词仍使用该颜色', () => {
    installRasterCanvas();
    const output = transform({
      size: [64, 32], shape: { type: 'geometric', shape: 'circle' }, text: { field: 'name' },
      random: false, colorMode: 'linear', colorField: { field: 'value' }, colorList: ['#05d'],
      fontSize: { field: 'value' }, fontSizeRange: [4, 8], minInitFontSize: 4,
      fillingTimes: 0, fillingInitialFontSize: 4, fillingDeltaFontSize: 1,
    }, [{ name: '低', value: 2 }, { name: '高', value: 9 }]);
    if (!Array.isArray(output)) throw new Error('几何遮罩应同步完成布局');
    expect(output.map(({ color, visible }) => [color, visible])).toEqual([
      ['rgb(0,85,221)', true], ['rgb(0,85,221)', true],
    ]);
  });

  describe('[wordcloud-shape-rotation-not-painted] 核心词绘制沿用布局计算的旋转角度', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const data = [{ name: '旋转', value: 8 }];
      const { context } = renderWords(data, { rotateList: [90] });
      expect(data[0]).toMatchObject({ visible: true, angle: Math.PI / 2 });
      expect(context.fillText).toHaveBeenCalledWith('旋转', expect.any(Number), expect.any(Number));
      const observed = context.rotate;
      verifyDefect = () => {
        expect(observed).toHaveBeenCalledWith(Math.PI / 2);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('动画按进度绘制字号，重新开始时取消上一轮且最终恢复布局字号', () => {
    const animations: AnimationCore[] = [];
    vi.spyOn(Animation.prototype, 'run').mockImplementation(function (this: Animation) {
      animations.push(this.core);
    });
    const cancel = vi.spyOn(Animation.prototype, 'cancel');
    const setFont = vi.spyOn(RotateTextRender.prototype, 'setFont');
    const currentFont = () => setFont.mock.lastCall[0] as string;
    const { cloud, context } = renderWords([{ name: '渐显', value: 8 }]);
    const fontBefore = currentFont();
    cloud.setAnimation(false);
    cloud.beginAnimation(true);
    expect(animations).toHaveLength(0);
    cloud.setAnimation(true);
    cloud.beginAnimation(true);
    expect(animations).toHaveLength(1);
    const first = animations[0];
    first.callback(first.millisecond / 2);
    cloud.draw(context);
    const fontSize = (font: string) => Number(font.match(/([\d.]+)px/)?.[1]);
    expect(fontSize(currentFont())).toBeCloseTo(fontSize(fontBefore) / 2);

    cloud.beginAnimation(true);
    expect(cancel).toHaveBeenCalledOnce();
    expect(first.hasDone()).toBe(true);
    const next = animations[1];
    next.callback(next.millisecond + 1);
    cloud.draw(context);
    expect(currentFont()).toBe(fontBefore);
  });

  describe('[wordcloud-shape-temp-context-pending] 临时 Canvas 无法提供 2D 上下文时结束布局', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
      const onUpdateMaskCanvas = vi.fn();
      const task = transform(
        {
          size: [32, 24],
          shape: { type: 'geometric', shape: 'circle' },
          text: { field: 'name' },
          onUpdateMaskCanvas,
        },
        [{ name: '无画布' }],
      );
      expect(getContext).toHaveBeenCalledOnce();
      expect(onUpdateMaskCanvas).not.toHaveBeenCalled();
      expect(Array.isArray(task)).toBe(false);
      if (Array.isArray(task)) throw new Error('预期渐进布局任务');
      task.progressiveRun();
      expect(task.output()).toEqual([]);
      const observed = task.unfinished();
      verifyDefect = () => {
        expect(observed).toBe(false);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[wordcloud-shape-image-context-progressive-error] 图片遮罩的 2D 上下文不可用时安全结束任务', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(async () => {
      installRasterCanvas();
      const mock = vi.mocked(HTMLCanvasElement.prototype.getContext);
      const image = new Image(16, 16);
      const onUpdateMaskCanvas = vi.fn();
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.stubGlobal('Image', function () {
        return image;
      });
      try {
        const task = transform(
          {
            size: [32, 24],
            shape: 'https://example.invalid/unavailable.png',
            text: { field: 'name' },
            onUpdateMaskCanvas,
          },
          [{ name: '无画布' }],
        );
        if (Array.isArray(task)) throw new Error('需等待图片遮罩加载');
        expect(task.unfinished()).toBe(true);
        mock.mockReturnValue(null);
        image.dispatchEvent(new Event('load'));
        await Promise.resolve();
        expect(log).toHaveBeenCalledWith('DASHBOARD', 'wordcloud-shape layout maskCanvas.ctx is undefined');
        expect(onUpdateMaskCanvas).not.toHaveBeenCalled();
        let failure: unknown;
        try {
          task.progressiveRun();
        } catch (error) {
          failure = error;
        }
        verifyNormal = () => {
          expect(failure).toBeInstanceOf(Error);
          expect(failure).toHaveProperty(
            'message',
            'DASHBOARD word-cloud-shape segmentation imageData is undefined',
          );
        };
        verifyDefect = () => {
          expect(failure).toBeUndefined();
          expect(task.unfinished()).toBe(false);
          expect(task.output()).toEqual([]);
        };
      } finally {
        vi.unstubAllGlobals();
      }
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });
});
