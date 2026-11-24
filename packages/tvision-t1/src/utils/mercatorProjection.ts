import Rect from '../interface/Rect';
import { ValueRange } from '../interface/ValueRange';
import { isNum } from './commonUtil';
import { HALF_PI, RADIANS } from './constant';


export const log = Math.log;
export const tan = Math.tan;

/**
 * 墨卡托投影在两极处 y 趋于无穷，EPSG:3857 因此把有效纬度限制在 ±85.0511°。
 * 与 d3-geo、Leaflet、Mapbox 的取值一致。
 */
export const MERCATOR_MAX_LATITUDE = 85.0511287798;

/**
 * 把经纬度映射到平面坐标。要求对经度、纬度均单调递增，
 * 这样 {@link projectRange} 才能只投影包围盒的两个角点。
 */
export type Projection = (longitude: number, latitude: number) => [number, number];

/**
 * 墨卡托投影原始计算方法，将经纬度投影到二维平面上，x轴与赤道所在的纬线对齐，y轴与0度经线对齐；
 * 公式:https://mathworld.wolfram.com/MercatorProjection.html
 * @param lambda 经度的弧度表示
 * @param phi 纬度的弧度表示
 * @returns [x,y]
 */
export function geoMercatorRaw(lambda: number, phi: number): [number, number] {
  return [lambda, log(tan((HALF_PI + phi) / 2))];
}

/**
 * 对经纬度进行墨卡托投影,适用范围:World between 85.06°S and 85.06°N.(EPSG:3857:https://epsg.io/3857)
 * 超出范围的纬度会被截断，因此返回值恒为有限数。
 * @param longitude 经度,范围为±180°
 * @param latitude 纬度,超出±85.0511°的部分按边界处理
 * @returns [x,y]
 */
export function geoMercator(longitude: number, latitude: number): [number, number] {
  let lat = latitude;
  if (lat > MERCATOR_MAX_LATITUDE) {
    lat = MERCATOR_MAX_LATITUDE;
  } else if (lat < -MERCATOR_MAX_LATITUDE) {
    lat = -MERCATOR_MAX_LATITUDE;
  }
  return geoMercatorRaw(longitude * RADIANS, lat * RADIANS);
}

/**
 * 用于坐标本身已经是投影平面单位的地图数据（例如带 hc-transform 的 Highcharts 地图），
 * 这类数据再做一次墨卡托会二次形变。
 */
export const identityProjection: Projection = (x: number, y: number) => [x, y];

/**
 * 把经纬度范围投影成平面矩形，作为 createWorldMatrixMap 的 source。
 * @returns 范围无效时返回 undefined，调用方需要据此跳过绘制
 */
export function projectRange(
  range: { longitude: ValueRange; latitude: ValueRange },
  project: Projection,
): Rect {
  const { longitude, latitude } = range || {};
  if (!isNum(longitude?.min) || !isNum(longitude?.max)
    || !isNum(latitude?.min) || !isNum(latitude?.max)) {
    return undefined;
  }
  const [xMin, yMin] = project(longitude.min, latitude.min);
  const [xMax, yMax] = project(longitude.max, latitude.max);
  return {
    x: xMin,
    y: yMin,
    width: xMax - xMin,
    height: yMax - yMin,
  };
}
