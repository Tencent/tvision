// @vitest-environment jsdom
import { describe, expect, test, vi, beforeEach } from 'vitest';
import type { CloudWordType, SegmentationInputType } from '../interface';
import { allocateWords, removeBorder, scaleAndMiddleShape, segmentation } from '../segmentation';
import { generateIsEmptyPixel, getWordInfo } from '../util';

describe('异形词云遮罩分区与命中', () => {
  function segment(rows: string[]) {
    const width = rows[0].length;
    const height = rows.length;
    const colors: Record<string, number[]> = { '.': [0, 0, 0, 0], '#': [0, 0, 0, 255], w: [255, 255, 255, 255] };
    const data = new Uint8ClampedArray(rows.flatMap(row => [...row].flatMap(pixel => colors[pixel])));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const getImageData = vi.fn(() => ({ data, width, height, colorSpace: 'srgb' as const }));
    Object.defineProperty(canvas, 'getContext', { value: () => ({ getImageData }) });
    const options: SegmentationInputType = {
      shapeUrl: 'square', size: [width, height], boardSize: [width, height], ratio: 1, random: false,
      maskCanvas: canvas, isEmptyPixel: generateIsEmptyPixel(),
    };
    const result = segmentation(options);
    expect(getImageData).toHaveBeenCalledWith(0, 0, width, height);
    return result;
  }

  test('透明及白色像素保留为空，按四连通区分仅在角上相邻的两块前景', () => {
    const result = segment(['##ww.', '##w..', '..##.', '..##.']);
    expect(result.segmentation.labelNumber).toBe(2);
    expect(result.segmentation.labels).toEqual([
      1, 1, 0, 0, 0,
      1, 1, 0, 0, 0,
      0, 0, 2, 2, 0,
      0, 0, 2, 2, 0,
    ]);
    expect(result.segmentation.regions).toMatchObject([{ area: 4, center: [0, 0] }, { area: 4, center: [2, 2] }]);
    expect(result.shapeBounds).toMatchObject({ x1: 0, x2: 3, y1: 0, y2: 3, width: 4, height: 4 });
    expect(result.shapeArea).toBe(8);
  });

  test('较重的词优先进入较大的遮罩区域，其余词仍只分配一次', () => {
    const result = segment(['###..##', '###..##', '###....']);
    const word = (text: string, weight: number): CloudWordType => ({
      text, weight, x: 0, y: 0, fontFamily: 'sans-serif', fontWeight: 'normal', fontStyle: 'normal',
      rotate: 0, fontSize: 16, opacity: 1, padding: 0, color: '#000000', fillingColor: '#000000',
      datum: { text }, visible: true, hasPlaced: false,
    });
    const words = [word('重要', 0.95), word('次要', 0.35), word('常规', 0.1)];
    allocateWords(words, result);
    const [large, small] = result.segmentation.regions;
    expect(large).toMatchObject({ words: [{ text: '重要' }, { text: '常规' }] });
    expect(small).toMatchObject({ words: [{ text: '次要' }] });
  });

  test('重叠词优先选择较小的主体词，缩放后可命中扩展区域，填充词不参与命中', () => {
    const large = { x: 20, y: 20, bounds: { dTop: 10, dBottom: 10, dLeft: 10, dRight: 10 } };
    const small = { x: 23, y: 18, bounds: { dTop: 2, dBottom: 2, dLeft: 2, dRight: 2 } };
    const filler = { ...small, x: 50, isFillingWord: true };
    expect(getWordInfo(23, 18, [large, small, filler])).toBe(small);
    expect(getWordInfo(36, 20, [large, small, filler], 2)).toBe(large);
    expect(getWordInfo(50, 18, [large, small, filler])).toBeNull();
  });

  test('裁去四周留白后保持原遮罩边缘，将非方形图片等比居中', () => {
    const width = 8;
    const height = 6;
    const data = new Uint8ClampedArray(width * height * 4);
    // 前景占 x=2..5，y=1..2，其余像素透明。
    for (let y = 1; y <= 2; y++) {
      for (let x = 2; x <= 5; x++) data[(y * width + x) * 4 + 3] = 255;
    }
    const getImageData = vi.fn((left: number, top: number, cropWidth: number, cropHeight: number) => {
      const cropped = new Uint8ClampedArray(cropWidth * cropHeight * 4);
      for (let row = 0; row < cropHeight; row++) {
        const start = ((top + row) * width + left) * 4;
        cropped.set(data.subarray(start, start + cropWidth * 4), row * cropWidth * 4);
      }
      return { width: cropWidth, height: cropHeight, data: cropped, colorSpace: 'srgb' as const };
    });
    const context = { getImageData, clearRect: vi.fn(), drawImage: vi.fn(), putImageData: vi.fn() };
    const image = { width, height };
    const canvas = { width: 0, height: 0, getContext: () => context };
    const cropped = removeBorder(image, canvas, generateIsEmptyPixel());
    expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0);
    expect(getImageData.mock.calls).toEqual([[0, 0, 8, 6], [2, 1, 4, 2]]);
    expect(cropped).toBe(canvas);
    expect([canvas.width, canvas.height]).toEqual([4, 2]);
    const crop = context.putImageData.mock.lastCall[0];
    expect(crop.data.filter((_, index) => index % 4 === 3)).toEqual(new Uint8ClampedArray(8).fill(255));
    expect(scaleAndMiddleShape(cropped, [10, 8])).toEqual({ x: 0, y: 1.5, width: 10, height: 5, scale: 2.5 });
    expect(scaleAndMiddleShape(cropped, [10, 4])).toEqual({ x: 1, y: 0, width: 8, height: 4, scale: 2 });
  });

  test('自定义底色只匹配同一 RGBA 像素，边缘近色仍属于前景', () => {
    const sample = new Uint8ClampedArray([224, 225, 226, 255]);
    const context = { fillRect: vi.fn(), getImageData: vi.fn(() => ({ data: sample })), fillStyle: '' };
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => context as unknown as CanvasRenderingContext2D);
    try {
      const isEmpty = generateIsEmptyPixel('#e0e1e2');
      const row: ImageData = { width: 3, height: 1, colorSpace: 'srgb', data: new Uint8ClampedArray([
        ...sample, 224, 225, 227, 255, 224, 225, 226, 127,
      ]) };
      expect(context.fillStyle).toBe('#e0e1e2');
      expect(context.fillRect).toHaveBeenCalledWith(0, 0, 1, 1);
      expect([0, 1, 2].map(x => isEmpty(row, 0, x))).toEqual([true, false, false]);
    } finally {
      getContext.mockRestore();
    }
  });

  describe('[wordcloud-shape-empty-image-crop] 全透明图片裁边时不读取空的像素矩形', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(() => {
      const image = { width: 4, height: 3 };
      const context = {
        clearRect: vi.fn(),
        drawImage: vi.fn(),
        putImageData: vi.fn(),
        getImageData: vi.fn((_x: number, _y: number, width: number, height: number) => {
          if (width === 0 || height === 0) throw new DOMException('Empty crop', 'IndexSizeError');
          return { width, height, data: new Uint8ClampedArray(width * height * 4) };
        }),
      };
      const canvas = { width: 0, height: 0, getContext: () => context };
      let failure: unknown;
      try {
        removeBorder(image, canvas, generateIsEmptyPixel());
      } catch (error) {
        failure = error;
      }
      verifyNormal = () => {
        expect(failure).toBeInstanceOf(DOMException);
        expect(failure).toHaveProperty('message', 'Empty crop');
      };
      verifyDefect = () => {
        expect(failure).toBeUndefined();
      };
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('窄区域装不下高权重词时回落最大区域，低权重词仍能分到窄区域', () => {
    const result = segment(['####...#', '####....', '####....']);
    const weights = [1, 0.98, 0.96, 0.05];
    const words: CloudWordType[] = weights.map(weight => ({
      text: String(weight), weight, x: 0, y: 0, fontFamily: 'sans-serif', fontWeight: 'normal', fontStyle: 'normal',
      rotate: 0, fontSize: 8, opacity: 1, padding: 0, color: '#000', fillingColor: '#000',
      datum: { weight }, visible: true, hasPlaced: false,
    }));
    allocateWords(words, result);
    expect(result.segmentation.regions).toMatchObject([
      { words: [{ weight: 1 }, { weight: 0.98 }, { weight: 0.96 }] },
      { words: [{ weight: 0.05 }] },
    ]);
  });

  test('遮罩分区在 2D 上下文不可用时报告缺少像素数据', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 12;
    canvas.height = 4;
    const getContext = vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    expect(() => segmentation({
      shapeUrl: 'square', size: [12, 4], boardSize: [32, 4], ratio: 1,
      random: false, maskCanvas: canvas, isEmptyPixel: generateIsEmptyPixel(),
    })).toThrow('segmentation imageData is undefined');
    expect(getContext).toHaveBeenCalledWith('2d', { willReadFrequently: true });
  });
});
