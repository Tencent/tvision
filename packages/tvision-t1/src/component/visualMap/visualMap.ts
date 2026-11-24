/* eslint-disable @typescript-eslint/no-unused-vars */
import BasicRenderItem from '../../render/BasicRenderItem';

export default class VisualMap extends BasicRenderItem {
  visualMapParam;
  public clearContextRect(ctx) {
    const rect = this.getRect();
    if (rect && ctx) {
      ctx.save();
      ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
      ctx.restore();
    }
  }
  /**
   * 设置参数
   * @param visualMapParam
   */
  setVisualMapParam(visualMapParam) {
    this.visualMapParam = visualMapParam;
  }
  /**
   * 计算颜色
   * @param value
   * @returns
   */
  calculateColor(value: number): string {
    return;
  }
  /**
   * value变化时被调用
   * @param data
   */
  public onChange(data) {}
  /**
   * 处理鼠标按键松开
   * @param event
   */
  public handleMouseUp(event: MouseEvent) {}
  /**
   * 处理鼠标按下
   * @param event
   */
  public handleMouseDown(event: MouseEvent) {}
  /**
   * 处理鼠标移动
   * @param event
   */
  public handleMouseMove(event: MouseEvent) {}
  /**
   * 处理鼠标离开
   * @param event
   */
  public handleMouseLeave(event: MouseEvent) {}
}
