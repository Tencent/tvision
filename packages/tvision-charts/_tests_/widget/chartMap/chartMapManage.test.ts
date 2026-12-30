// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest';
import chinaMap from '@tvision-charts/_tests_/fixtures/china-bounds.json';
import ChartMapManager from '@tvision-charts/src/widget/chartMap/chartMapManage';
import UserEvent from '@tvision-charts/src/event/userEvent';
import { geoMercator } from '@tvision-charts/src/utils/mercatorProjection';
import { pointMultiplyMatrix } from '@tvision-charts/src/utils/matrixUtil';

const { TCharts } = UserEvent;

/** 按地图数据建好一个已完成布局的 manager */
function createManager(key: string, windowRect = { x: 0, y: 0, width: 800, height: 600 }) {
  const manager = new ChartMapManager(null, null);
  manager.init(key);
  manager.updateSize(windowRect);
  return manager;
}

beforeAll(() => {
  // 仅保留原始 GeoJSON 的四个极值点，这组测试只依赖经纬度包围盒。
  TCharts.registerMap('china', chinaMap);
  // 使用固定的负经度边界，避免依赖未注册的外部地图数据。
  TCharts.registerMap('negative-longitude-fixture', {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      properties: { name: 'test-region' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-187.357983, 17.929556],
          [-65.626797, 17.929556],
          [-65.626797, 71.351633],
          [-187.357983, 71.351633],
          [-187.357983, 17.929556],
        ]],
      },
    }],
  });
});

describe('ChartMapManager 经纬度包围盒', () => {
  it('全部经度为负的地图不会把最大经度钳到 0', () => {
    const manager = createManager('negative-longitude-fixture');
    const { longitude, latitude } = manager.getMapDataRange();

    expect(longitude.min).toBeCloseTo(-187.357983, 6);
    expect(longitude.max).toBeCloseTo(-65.626797, 6);
    expect(latitude.min).toBeCloseTo(17.929556, 6);
    expect(latitude.max).toBeCloseTo(71.351633, 6);
  });

  it('中国地图的经纬度范围覆盖漠河到南海', () => {
    const manager = createManager('china');
    const { longitude, latitude } = manager.getMapDataRange();

    expect(longitude.min).toBeCloseTo(73.502355, 6);
    expect(longitude.max).toBeCloseTo(135.09567, 6);
    expect(latitude.min).toBeCloseTo(18.143589, 6);
    expect(latitude.max).toBeCloseTo(53.563269, 6);
  });
});

describe('ChartMapManager 绘制区域', () => {
  it('中国地图按墨卡托的宽高比布局，而不是线性映射的 1.739', () => {
    const manager = createManager('china');
    const rect = manager.getRectForMap();

    expect(rect.width / rect.height).toBeCloseTo(1.3622, 3);
  });

  it('负经度区域按墨卡托的宽高比布局', () => {
    const manager = createManager('negative-longitude-fixture');
    const rect = manager.getRectForMap();

    expect(rect.width / rect.height).toBeCloseTo(1.4273, 3);
  });

  it('绘制区域完整落在容器内并居中', () => {
    const windowRect = { x: 0, y: 0, width: 800, height: 600 };
    const rect = createManager('china', windowRect).getRectForMap();

    expect(rect.width).toBeLessThanOrEqual(windowRect.width);
    expect(rect.height).toBeLessThanOrEqual(windowRect.height);
    expect(rect.x + rect.width / 2).toBeCloseTo(windowRect.width / 2, 6);
    expect(rect.y + rect.height / 2).toBeCloseTo(windowRect.height / 2, 6);
  });
});

describe('ChartMapManager.createMatrix', () => {
  it('气泡矩阵与多边形共用同一投影，经纬度角点落在绘制区域的角上', () => {
    const manager = createManager('china');
    const matrix = manager.createMatrix();
    const rect = manager.getRectForMap();
    const { longitude, latitude } = manager.getMapDataRange();

    // 西南角经纬度 -> 画布左下角（y 轴在 createWorldMatrixMap 中翻转）
    const southWest = pointMultiplyMatrix(
      toPoint(geoMercator(longitude.min, latitude.min)),
      matrix,
    );
    expect(southWest.x).toBeCloseTo(rect.x, 6);
    expect(southWest.y).toBeCloseTo(rect.y + rect.height, 6);

    // 东北角经纬度 -> 画布右上角
    const northEast = pointMultiplyMatrix(
      toPoint(geoMercator(longitude.max, latitude.max)),
      matrix,
    );
    expect(northEast.x).toBeCloseTo(rect.x + rect.width, 6);
    expect(northEast.y).toBeCloseTo(rect.y, 6);
  });
});

function toPoint([x, y]: [number, number]) {
  return { x, y };
}
