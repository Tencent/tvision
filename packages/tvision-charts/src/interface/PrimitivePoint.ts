/**
 * 点
 */
export default class PrimitivePoint {
  // x坐标
  public x: number;
  // y坐标
  public y: number;
}

/**
 * IndexPoint
 */
export class IndexPoint extends PrimitivePoint {
  public index: number;
}
