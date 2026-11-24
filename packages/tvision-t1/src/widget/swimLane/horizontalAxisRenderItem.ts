import BasicRenderItem from '../../render/BasicRenderItem';
import horizontalAxis from '../../coordinate/horizontalAxis';
import { unionRect } from '../../utils/commonUtil';
import { createWorldMatrix } from '../../utils/matrixUtil';

// 泳道图横轴,horizontalAxis不是继承自BasicRenderItem，用BasicRenderItem封装horizontalAxis
export class HorizontalAxisRenderItem extends BasicRenderItem {
  public horizontalAxis: horizontalAxis;
  public type;
  public oldFontStyle;
  public rect;
  public setAxis(horizontalAxis) {
    this.horizontalAxis = horizontalAxis;
  }
  /**
   * 计算横轴的label、刻度的坐标
   * @param rect
   */
  public calculateLayout(rect) {
    this.rect = rect;
    if (!this.horizontalAxis) {
      return;
    }
    this.horizontalAxis.setAxisLength(rect.width);
    // 设置横轴的中心，决定刻度是向外还是向内
    this.horizontalAxis.setCenter({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    const origin = this.horizontalAxis.getOrigin();
    // 坐标轴只有移动，没有缩放，sourceRect、targetRect的width和height保持不变
    const sourceRect = { x: origin.x, y: origin.y, width: rect.width, height: 1 };
    const targetRect = { x: rect.x, y: rect.y + rect.height / 2, width: rect.width, height: 1 };
    const matrix = createWorldMatrix(sourceRect, targetRect, true);
    // 计算横轴的label和labelRender
    const obj = this.horizontalAxis.calculateLabels(rect.width);
    // 设置刻度的数量
    this.horizontalAxis.setStickCount(obj.labelRenders.length || 1);
    // 设置横轴labelRender
    this.horizontalAxis.setLabelRenders(obj.labelRenders);
    // 设置横轴的label
    this.horizontalAxis.setLabels(obj.labels);

    this.horizontalAxis.setMatrix(matrix);
    // 计算横轴的label、刻度的坐标
    this.horizontalAxis.calculate(rect.width);
    // horizontalAxis所占的矩形矩区域
    const axisRect = this.horizontalAxis.getViewRect();
    this.rect = unionRect(this.rect, axisRect);
  }

  public getRect() {
    return this.rect;
  }

  public draw(ctx) {
    if (this.isVisible()) {
      this.horizontalAxis.draw(ctx);
    }
  }
}
