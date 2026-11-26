import ChartWordcloudShape from './chartWordcloudShape';
import Animation from '../../animation/animation';

export default class TooltipHandler {
  public markPointAnimation: Animation;

  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartWordcloudShape;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const dataItems = [];
    const { point, handleTooltip, isCancel } = params;
    let haveData = false;
    pipelines.forEach((pipeline) => {
      const chartWordcloud: ChartWordcloudShape = pipeline as ChartWordcloudShape;
      // 判断所在rect
      const { word, tooltipInfo } = chartWordcloud.calcuteWordInPoint(point);
      if (!isCancel && word) {
        dataItems.push({ items: [tooltipInfo] });
        haveData = true;
      }
    });
    if (!haveData || !handleTooltip) return;
    // 当包含数据的时候，才显示tooltip。
    handleTooltip(point, dataItems);
  }
}
