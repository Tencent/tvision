import PrimitivePoint from './PrimitivePoint';
/**
 * 点
 */
export default class Point extends PrimitivePoint {
  public constructor(x, y) {
    super();
    this.x = x;
    this.y = y;
  }
  /**
   * 获取x
   * @returns
   */
  public getX() {
    return this.x;
  }
  /**
 * 获取y
 * @returns
 */
  public getY() {
    return this.y;
  }
}
