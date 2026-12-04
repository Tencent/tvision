import {
  geoMercator,
  identityProjection,
  MERCATOR_MAX_LATITUDE,
  projectRange,
} from '../../../packages/tvision-charts/src/utils/mercatorProjection';

/** 取自 site/legacy/static/native/demo/data/china_map_geojson.202007211628.json 的真实经纬度范围 */
const CHINA_RANGE = {
  longitude: { min: 73.502355, max: 135.09567 },
  latitude: { min: 18.143589, max: 53.563269 },
};

describe('geoMercator', () => {
  it('赤道处 y 为 0', () => {
    const [, y] = geoMercator(120, 0);
    expect(y).toBeCloseTo(0, 10);
  });

  it('与 d3-geo geoMercatorRaw 公式一致', () => {
    // d3-geo: [lambda, log(tan((halfPi + phi) / 2))]
    const lon = 116.4;
    const lat = 39.9;
    const lambda = (lon * Math.PI) / 180;
    const phi = (lat * Math.PI) / 180;
    const expected = [lambda, Math.log(Math.tan((Math.PI / 2 + phi) / 2))];

    const [x, y] = geoMercator(lon, lat);
    expect(x).toBeCloseTo(expected[0], 12);
    expect(y).toBeCloseTo(expected[1], 12);
  });

  it('南北纬对称', () => {
    const [, north] = geoMercator(0, 45);
    const [, south] = geoMercator(0, -45);
    expect(north).toBeCloseTo(-south, 12);
  });

  it('极点纬度被截断到 EPSG:3857 的有效范围，不会返回 Infinity', () => {
    const [, northPole] = geoMercator(0, 90);
    const [, southPole] = geoMercator(0, -90);
    expect(Number.isFinite(northPole)).toBe(true);
    expect(Number.isFinite(southPole)).toBe(true);
    expect(northPole).toBeCloseTo(geoMercator(0, MERCATOR_MAX_LATITUDE)[1], 12);
    expect(southPole).toBeCloseTo(geoMercator(0, -MERCATOR_MAX_LATITUDE)[1], 12);
  });
});

describe('projectRange', () => {
  it('中国地图的宽高比与 d3-geo / Leaflet 一致，而非线性映射的 1.739', () => {
    const rect = projectRange(CHINA_RANGE, geoMercator);
    const aspect = rect.width / rect.height;

    expect(aspect).toBeCloseTo(1.3622, 3);
    // 线性映射（等距圆柱）会得到 1.739，横向拉伸约 28%
    const linearAspect = (CHINA_RANGE.longitude.max - CHINA_RANGE.longitude.min)
      / (CHINA_RANGE.latitude.max - CHINA_RANGE.latitude.min);
    expect(linearAspect).toBeCloseTo(1.739, 3);
    expect(aspect).not.toBeCloseTo(linearAspect, 2);
  });

  it('包含两极的范围仍然得到有限的矩形', () => {
    const rect = projectRange(
      { longitude: { min: -180, max: 180 }, latitude: { min: -90, max: 90 } },
      geoMercator,
    );
    expect(Number.isFinite(rect.width)).toBe(true);
    expect(Number.isFinite(rect.height)).toBe(true);
    expect(rect.height).toBeGreaterThan(0);
  });

  it('identityProjection 原样透传，用于坐标已投影的地图数据', () => {
    const rect = projectRange(CHINA_RANGE, identityProjection);
    expect(rect.x).toBe(CHINA_RANGE.longitude.min);
    expect(rect.y).toBe(CHINA_RANGE.latitude.min);
    expect(rect.width).toBeCloseTo(61.593315, 6);
    expect(rect.height).toBeCloseTo(35.41968, 6);
  });

  it('范围缺失时返回 undefined，调用方据此跳过绘制', () => {
    expect(projectRange(undefined, geoMercator)).toBeUndefined();
    expect(projectRange({ longitude: {}, latitude: {} }, geoMercator)).toBeUndefined();
    expect(projectRange(
      { longitude: { min: 0, max: 10 }, latitude: { min: 0 } },
      geoMercator,
    )).toBeUndefined();
  });
});
