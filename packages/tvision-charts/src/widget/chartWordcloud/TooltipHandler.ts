import ChartWordcloud from './chartWordcloud';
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
    return pipelines?.[0] instanceof ChartWordcloud;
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
      const chartWordcloud: ChartWordcloud = pipeline as ChartWordcloud;
      // 判断所在rect
      const { word, tooltipInfo } = chartWordcloud.calculateWordInPoint(point);
      if (!isCancel && word) {
        dataItems.push({ items: [tooltipInfo] });
        const dataItem: GraphTooltipFormatterParam = {
          ...tooltipInfo,
          seriesIndex: chartWordcloud.getSeriesIndex(),
          seriesName: chartWordcloud.getSeriesName(),
          seriesType: chartWordcloud.getSeriesType(),
          dataIndex: 0,
          data: tooltipInfo.value,
          name: tooltipInfo.name,
          value: tooltipInfo.value,
          color: tooltipInfo.color,
          marker: getDefaultTooltipMarker({
            seriesType: chartWordcloud.getSeriesType(),
            color: tooltipInfo.color,
          }),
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
