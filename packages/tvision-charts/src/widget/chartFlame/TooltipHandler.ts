import ChartFlame from './chartFlame';
import Animation from '../../animation/animation';
import { GraphTooltipFormatterParam } from '../../export/tooltip';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';

export default class TooltipHandler {
  public markPointAnimation: Animation;

  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartFlame;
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
      const chartFlame: ChartFlame = pipeline as ChartFlame;
      // 判断所在rect
      const { rect, tooltipInfo } = chartFlame.calculateRectInPoint(point);
      if (!isCancel && rect) {
        const dataItem: GraphTooltipFormatterParam = {
          ...tooltipInfo,
          seriesIndex: chartFlame.getSeriesIndex(),
          seriesName: chartFlame.getSeriesName(),
          seriesType: chartFlame.getSeriesType(),
          dataIndex: 0, // FIXME: 树形结构是否需要 dataIndex？
          data: tooltipInfo.value,
          name: tooltipInfo.name,
          value: tooltipInfo.value,
          color: tooltipInfo.actFillColor,
          marker: getDefaultTooltipMarker({
            seriesType: chartFlame.getSeriesType(),
            color: tooltipInfo.actFillColor,
          }),
          percent: tooltipInfo.percent,
        };
        dataItems.push({ items: [dataItem] });
        haveData = true;
      }
    });
    if (!haveData || !handleTooltip) return;
    // 当包含数据的时候，才显示tooltip。
    handleTooltip(point, dataItems);
  }
}
