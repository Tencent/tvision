import { ChartPie } from './chartPie';
import ChartPieGroup from './chartPieGroup';

export default class TooltipHandler {
  private showAnimation = false;
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartPie || pipelines?.[0] instanceof ChartPieGroup;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const { point, handleTooltip } = params;
    if (
      pipelines
      && pipelines.length > 0
    ) {
      const dataItems = [];
      pipelines.forEach((pipeline) => {
        if (pipeline instanceof ChartPieGroup) {
          const isHover = pipeline.getHover(point.x, point.y, dataItems);
          if (isHover) {
            if (handleTooltip) {
              handleTooltip(point, dataItems);
            }
          }
        }
      });
    }
  }
}
