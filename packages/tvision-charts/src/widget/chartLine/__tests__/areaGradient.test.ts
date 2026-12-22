// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import ChartLine from '../chartLine';
import PointInfo from '../../../interface/pointInfo';

const eventHandler = { dispatchPropertyChangeEvent: () => undefined } as any;
const identityMatrix = { data: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };

function buildLine(values: (number | null)[], { step = false, gradient = false } = {}) {
  const line = new ChartLine({} as any, { data: values }, eventHandler);
  line.setSeriesType('line');
  (line as any).matrix = identityMatrix;
  (line as any).inverseMatrix = identityMatrix;
  (line as any).step = step;
  (line as any).areaStyle = gradient ? { gradient: true } : undefined;
  (line as any).pointInfoListForDraw = values.map((value, index) => {
    // 与 calculatePointInfoAction 一致：值不是数字时 point 为 null
    const point = typeof value === 'number' ? { x: index, y: value } : null;
    const pointInfo = new PointInfo(point);
    pointInfo.setValue(value);
    return pointInfo;
  });
  return line;
}

// 线上 y 越小位置越高，渐变起点取最高的点，终点为该点在 x 轴上的投影
describe('面积渐变参数计算兼容空数据点', () => {
  test('阶梯图：数据中间有空值时不报错，并取有效点中的最高点', () => {
    const line = buildLine([10, null, 4, 8], { step: true });

    const grd = (line as any).getLineGradientInfo((line as any).pointInfoListForDraw);

    expect(grd).toEqual({ begin: { x: 2, y: 4 }, end: { x: 2, y: 0 } });
  });

  test('面积渐变：首个数据点为空值时不报错', () => {
    const line = buildLine([null, 6, 3], { gradient: true });

    const grd = (line as any).getLineGradientInfo((line as any).pointInfoListForDraw);

    expect(grd).toEqual({ begin: { x: 2, y: 3 }, end: { x: 2, y: 0 } });
  });

  test('全部为空值或没有数据点时不报错', () => {
    const emptyLine = buildLine([null, null], { step: true });
    const noDataLine = buildLine([], { step: true });

    expect((emptyLine as any).getLineGradientInfo((emptyLine as any).pointInfoListForDraw)).toBeNull();
    expect((noDataLine as any).getLineGradientInfo((noDataLine as any).pointInfoListForDraw)).toBeNull();
  });

  test('未开启阶梯和面积渐变时不计算', () => {
    const line = buildLine([10, null, 4]);

    expect((line as any).getLineGradientInfo((line as any).pointInfoListForDraw)).toBeNull();
  });

  // 模拟 canvas 2D 上下文：所有方法都是空操作，createLinearGradient 返回带 addColorStop 的对象
  function createCtx() {
    const gradient = { addColorStop: () => undefined };
    return new Proxy<Partial<CanvasRenderingContext2D>>({ createLinearGradient: () => gradient }, {
      get: (target, key) => (key in target ? target[key] : () => undefined),
      set: (target, key, value) => {
        target[key] = value;
        return true;
      },
    }) as CanvasRenderingContext2D;
  }

  // 与线上报错堆栈一致：drawArea -> getLineGradientInfo
  test('面积渐变开启时，含空值的数据可以完成面积绘制', () => {
    const line = buildLine([10, null, 4, 8], { gradient: true });
    (line as any).color = '#246DE6';

    expect(() => line.drawArea(createCtx(), 1)).not.toThrow();
  });

  test('阶梯图含空值的数据可以完成面积绘制', () => {
    const line = buildLine([10, null, 4, 8], { step: true });
    (line as any).color = '#246DE6';

    expect(() => line.drawArea(createCtx(), 1)).not.toThrow();
  });
});
