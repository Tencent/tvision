import { describe, expect, test, vi, beforeEach } from 'vitest';
import { filling } from '../filling';
import type { CloudWordType, LayoutConfigType, SegmentationOutputType } from '../interface';
import { isCollideWithBoard, layout, layoutGlobalShrink, layoutSelfEnlarge, measureSprite, placeWordOnBoard } from '../wordle';

function word(text: string, hasPlaced = true): CloudWordType {
  return { text, x: 0, y: 0, weight: 1, fontFamily: 'sans-serif', fontStyle: 'normal',
    fontWeight: 'normal', rotate: 0, fontSize: 4, opacity: 1, padding: 0, color: '#000000',
    fillingColor: '#999999', datum: { text }, visible: true, hasPlaced };
}

function glyphCanvas(scaleWithFont = false) {
  let position = [0, 0];
  let painted: number[][] = [];
  const fontSizes: number[] = [];
  const context = {
    save: vi.fn(), restore: vi.fn(), rotate: vi.fn(), strokeText: vi.fn(),
    clearRect: vi.fn(() => { painted = []; }),
    font: '',
    measureText: vi.fn(() => ({ width: scaleWithFont ? readFontSize() * 2 + 4 : 8 })),
    translate: vi.fn((x, y) => { position = [x, y]; }),
    fillText: vi.fn(() => {
      const [x, y] = position;
      const fontSize = readFontSize();
      fontSizes.push(fontSize);
      painted.push(scaleWithFont ? [x - fontSize, y, 2 * fontSize] : [x, y, 2]);
    }),
    getImageData: vi.fn((_x: number, _y: number, width: number, height: number) => {
      const pixels = new Uint8ClampedArray(width * height * 4);
      painted.forEach(([x, y, length]) => {
        for (let column = x; column < x + length; column++) {
          pixels[(y * width + column) * 4 + 3] = 255;
        }
      });
      return { data: pixels, width, height, colorSpace: 'srgb' as const };
    }),
  };
  const readFontSize = () => Number.parseFloat(context.font.match(/[\d.]+px/)?.[0] || '4');
  const canvas = { getContext: () => context };
  return { canvas, context: context as unknown as CanvasRenderingContext2D, calls: context, fontSizes };
}

function setup() {
  const size: [number, number] = [64, 12];
  const { canvas } = glyphCanvas();
  const board = Array((size[0] / 32) * size[1]).fill(0);
  const config: LayoutConfigType = {
    size, board, shapeUrl: 'square', ratio: 1, random: false, textLayoutTimes: 2, removeWhiteBorder: false,
    layoutMode: 'default', fontSizeShrinkFactor: 0.5, stepFactor: 2, importantWordCount: 1,
    globalShinkLimit: 0.2, fontSizeEnlargeFactor: 1.5,
    fillingRatio: 1, fillingTimes: 2, fillingXStep: 8, fillingYStep: 3, fillingInitialFontSize: 6,
    fillingDeltaFontSize: 2, fillingInitialOpacity: 0.5, fillingDeltaOpacity: 0.2,
    getFillingFontFamily: () => 'sans-serif', getFillingFontStyle: () => 'normal',
    getFillingFontWeight: () => 'normal', getFillingPadding: () => 0, fillingRotateList: [0],
    fillingDeltaFontSizeFactor: 0.8, fillingColorList: ['#999999'], sameColorList: false,
    minInitFontSize: 4, minFontSize: 2, minFillFontSize: 4,
  };
  const segmentation: SegmentationOutputType = {
    shapeUrl: 'square', size, ratio: 1, boardSize: size, random: false, randomGenerator: () => 0,
    tempCanvas: canvas, shapeBounds: { x1: 8, x2: 48, y1: 3, y2: 9, width: 41, height: 7 },
    shapeMaxR: 22, shapeRatio: 1, shapeCenter: [32, 6], shapeArea: 287,
    segmentation: { regions: [], labels: Array(size[0] * size[1]).fill(1), labelNumber: 1 },
  };
  return { config, segmentation, board };
}

describe('异形词云位图碰撞与填充', () => {
  test('位图跨越 32 像素字边界时，两个相邻整数都参与碰撞', () => {
    const board = [0, 0];
    const raster = { ...word('栅格'), x: 32, y: 0, wordSize: [32, 1] as [number, number], sprite: [0x80008000] };
    expect(isCollideWithBoard(raster, board, [64, 1])).toBe(false);
    placeWordOnBoard(raster, board, [64, 1]);
    expect(board.map(value => value >>> 0)).toEqual([0x8000, 0x80000000]);
    expect(isCollideWithBoard(raster, board, [64, 1])).toBe(true);
    expect(isCollideWithBoard({ ...raster, x: 48, sprite: [0x80000000] }, board, [64, 1])).toBe(true);
    expect(isCollideWithBoard({ ...raster, x: 48, sprite: [0x40000000] }, board, [64, 1])).toBe(false);
  });

  test('从实际透明度位图提取字形，记录旋转与描边并复用已有精灵', () => {
    const { canvas, context, calls } = glyphCanvas();
    const rotated = { ...word('旋转'), rotate: 90, padding: 1 } as CloudWordType;
    measureSprite(canvas, context, [rotated], 0);
    expect(calls.rotate).toHaveBeenCalledWith(Math.PI / 2);
    expect(calls.strokeText).toHaveBeenCalledWith('旋转', 0, 0);
    expect(rotated.bounds).toEqual({ dTop: 0, dBottom: 0, dLeft: 0, dRight: 1 });
    expect(rotated.sprite.some(bits => bits !== 0)).toBe(true);
    measureSprite(canvas, context, [rotated], 0);
    expect(calls.getImageData).toHaveBeenCalledOnce();
  });

  test('填充避开已有字形和遮罩，跳过核心层未放置的词', () => {
    const { config, segmentation, board } = setup();
    const maskedPoint = { x: 16, y: 3 };
    // x=16 是第一条扫描线上的候选中心，直接标记其画布像素。
    board[3 * 2] = 1 << (31 - maskedPoint.x);
    const filled = filling([word('未放置', false), word('可填充')], config, segmentation);
    expect(filled.length).toBeGreaterThan(1);
    expect(filled.every(item => item.text === '可填充' && item.hasPlaced && [0.5, 0.3].includes(item.opacity))).toBe(true);
    expect(filled.some(item => item.x === maskedPoint.x && item.y === maskedPoint.y)).toBe(false);
    expect(new Set(filled.map(item => item.x + ':' + item.y)).size).toBe(filled.length);
    expect(filled.every(item => isCollideWithBoard(item, board, segmentation.boardSize))).toBe(true);
  });

  test('核心词布局绕开遮罩区域，以剩余位图供填充阶段复用', () => {
    const { config, segmentation } = setup();
    const first = word('核心甲', false);
    const second = word('核心乙', false);
    const { labels } = segmentation.segmentation;
    labels[6 * 64 + 32] = 0;
    segmentation.segmentation.regions = [{ words: [first, second], center: [32, 6], maxR: 20, ratio: 1 }];
    layout([first, second], config, segmentation);
    expect(first.hasPlaced && second.hasPlaced).toBe(true);
    expect([first.x, first.y]).not.toEqual([32, 6]);
    expect([first.x, first.y]).not.toEqual([second.x, second.y]);
    expect(isCollideWithBoard(first, config.board, segmentation.boardSize)).toBe(true);
    expect(isCollideWithBoard(second, config.board, segmentation.boardSize)).toBe(true);
  });

  function fittingMask() {
    const { config, segmentation } = setup();
    const { canvas, fontSizes } = glyphCanvas(true);
    segmentation.tempCanvas = canvas;
    config.importantWordCount = 1;
    config.fontSizeEnlargeFactor = 2;
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 64; x++) {
        segmentation.segmentation.labels[y * 64 + x] = Number(y === 6 && x >= 24 && x < 40);
      }
    }
    return { config, segmentation, fontSizes };
  }

  test.each([
    ['默认重试', layout, 16, [16, 8]],
    ['全局缩小', layoutGlobalShrink, 16, [16, 8]],
    ['放大后回退', layoutSelfEnlarge, 4, [4, 8, 16, 8]],
    ['首次失败后退回缩小策略', layoutSelfEnlarge, 16, [16, 8]],
  ] as const)('%s 根据遮罩边界重测字形，保留能放入的字号', (_, placeWords, startingSize, attempts) => {
    const { config, segmentation, fontSizes } = fittingMask();
    const candidate = { ...word('核心', false), fontSize: startingSize };
    segmentation.segmentation.regions = [{ words: [candidate], center: [32, 6], maxR: 2, ratio: 1 }];
    placeWords([candidate], config, segmentation);
    expect(fontSizes).toEqual(attempts);
    expect(candidate).toMatchObject({ fontSize: 8, x: 32, y: 6, hasPlaced: true });
    expect(isCollideWithBoard(candidate, config.board, segmentation.boardSize)).toBe(true);
  });

  test('重试到指定次数时停止，超出遮罩的字形不写入位图', () => {
    const { config, segmentation, fontSizes } = fittingMask();
    const candidate = { ...word('超宽', false), fontSize: 20 };
    config.minFontSize = 9;
    config.textLayoutTimes = 2;
    segmentation.shapeMaxR = 2;
    segmentation.segmentation.regions = [{ words: [candidate], center: [32, 6], maxR: 2, ratio: 1 }];
    layout([candidate], config, segmentation);
    expect(fontSizes).toEqual([20, 10, 9]);
    expect(candidate.hasPlaced).toBe(false);
    expect(config.board[12] >>> 0).toBe(0xffffff00);
    expect(config.board[13] >>> 0).toBe(0x00ffffff);
  });

  describe('[wordcloud-shape-right-edge-wrap] 右边界外的字形像素不能绕回下一行', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { config, segmentation } = setup();
      const candidate = word('越界', false);
      config.textLayoutTimes = 0;
      segmentation.segmentation.regions = [{ words: [candidate], center: [63, 6], maxR: 0.001, ratio: 1 }];
      layout([candidate], config, segmentation);
      expect(candidate.hasText).toBe(true);
      const observed = { placed: candidate.hasPlaced, nextRow: config.board[14] };
      verifyDefect = () => {
        expect(observed).toEqual({ placed: false, nextRow: 0 });
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('位图补齐到 32 像素倍数时，补齐位保持占用且不接受字形', () => {
    const { config, segmentation } = setup();
    config.size = [62, 12];
    segmentation.size = config.size;
    segmentation.segmentation.labels = Array(62 * 12).fill(1);
    const candidate = word('补齐位', false);
    config.textLayoutTimes = 0;
    segmentation.segmentation.regions = [{ words: [candidate], center: [61, 6], maxR: 0.001, ratio: 1 }];
    layout([candidate], config, segmentation);
    expect(candidate.hasText).toBe(true);
    expect(candidate.hasPlaced).toBe(false);
    expect(config.board.filter((_, index) => index % 2 === 1)).toEqual(Array(12).fill(3));
  });

  test('全局缩小达到下限后回滚，过宽词退出全局重试且其他词恢复原字号', () => {
    const { config, segmentation, fontSizes } = fittingMask();
    config.globalShinkLimit = 0.6;
    config.textLayoutTimes = 2;
    segmentation.shapeMaxR = 2;
    const oversized = { ...word('持续过宽', false), fontSize: 40, datum: { [Symbol.for('vGrammar_id')]: 'wide' } };
    const short = { ...word('短词', false), fontSize: 4, weight: 0.5, datum: { [Symbol.for('vGrammar_id')]: 'short' } };
    for (let x = 48; x < 56; x++) segmentation.segmentation.labels[6 * 64 + x] = 1;
    segmentation.segmentation.regions = [
      { words: [oversized], center: [32, 6], maxR: 2, ratio: 1 },
      { words: [short], center: [52, 6], maxR: 2, ratio: 1 },
    ];
    layoutGlobalShrink([oversized, short], config, segmentation);
    expect(fontSizes.slice(0, 6)).toEqual([40, 4, 20, 2, 40, 4]);
    expect(oversized).toMatchObject({ hasPlaced: false, fontSize: 10, skip: true });
    expect(short).toMatchObject({ hasPlaced: true, x: 52, y: 6, fontSize: 4 });
    expect(isCollideWithBoard(short, config.board, segmentation.boardSize)).toBe(true);
  });

  test('达到重点词数量后尝试放大，回退后按缩小字号重试其余词', () => {
    const { config, segmentation, fontSizes } = fittingMask();
    const key = { ...word('优先', false), weight: 1 };
    const normal = { ...word('普通', false), weight: 0.5, fontSize: 2 };
    for (let x = 50; x < 54; x++) segmentation.segmentation.labels[6 * 64 + x] = 1;
    segmentation.segmentation.regions = [
      { words: [key], center: [32, 6], maxR: 2, ratio: 1 },
      { words: [normal], center: [52, 6], maxR: 0.1, ratio: 1 },
    ];
    segmentation.shapeCenter = [52, 6];
    segmentation.shapeMaxR = 0.1;
    layoutSelfEnlarge([key, normal], config, segmentation);
    expect(fontSizes).toEqual([4, 2, 8, 4, 16, 8, 8, 4, 2]);
    expect(key).toMatchObject({ hasPlaced: true, fontSize: 8, x: 32, y: 6 });
    expect(normal).toMatchObject({ hasPlaced: true, fontSize: 2, x: 52, y: 6 });
    expect(isCollideWithBoard(key, config.board, segmentation.boardSize)).toBe(true);
    expect(isCollideWithBoard(normal, config.board, segmentation.boardSize)).toBe(true);
  });

  test.each([[2, false], [4, true]])('%d 像素宽的遮罩只给装得下的填充词写入位图', (width, fits) => {
    const { config, segmentation } = setup();
    const { canvas, calls } = glyphCanvas(true);
    const size: [number, number] = [width, 5];
    const outsideMask = 0xffffffff >>> width;
    const board = Array(size[1]).fill(outsideMask);
    Object.assign(config, {
      size, board, fillingTimes: 1, fillingInitialFontSize: 2, fillingXStep: 1, fillingYStep: 1,
    });
    Object.assign(segmentation, {
      size, boardSize: [32, 5], tempCanvas: canvas,
      shapeBounds: { x1: 0, x2: width - 1, y1: 0, y2: 4, width, height: 5 },
    });

    const result = filling([word('填充')], config, segmentation);
    expect(calls.fillText).toHaveBeenCalledOnce();
    if (fits) {
      expect(result.map(({ x, y }) => [x, y])).toEqual([[2, 0], [2, 1], [2, 2], [2, 3], [2, 4]]);
      expect(board.slice(0, size[1]).map(value => value >>> 0)).toEqual(Array(size[1]).fill(0xffffffff));
    } else {
      expect(result).toEqual([]);
      expect(board).toEqual(Array(size[1]).fill(outsideMask));
    }
  });
});
