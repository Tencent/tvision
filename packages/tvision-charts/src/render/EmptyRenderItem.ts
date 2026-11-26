import BasicRenderItem from './BasicRenderItem';

/**
 * EmptyRenderItem
 * 占位组件
 */
export default class EmptyRenderItem extends BasicRenderItem {
  public constructor(width: number, height: number) {
    super();
    this.setWidth(width);
    this.setHeight(height);
  }
  public calculateLayout(rect: { x: any; y: any; width: any; height: any }) {
    this.x = rect.x;
    this.y = rect.y;
    this.setWidth(rect.width);
    this.setHeight(rect.height);
  }
  public calculateSize() {}
}
