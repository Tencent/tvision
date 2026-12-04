import SwimLane from './swimLane';
import { isInRect } from '../../utils/drawUtil';
import { GraphTooltipFormatterParam } from '../../export/tooltip';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';

export default class TooltipHandler {
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof SwimLane;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const dataItems = [];
    const { point, handleTooltip, swimLaneRect } = params;
    pipelines.forEach((pipeline: SwimLane) => {
      if (swimLaneRect && isInRect(swimLaneRect, point.x, point.y)) {
        const item = pipeline.getHover(point.x, point.y);
        if (item) {
          const color = item.color;
          const dataItem: GraphTooltipFormatterParam = {
            ...item,
            seriesIndex: pipeline.getSeriesIndex(),
            seriesType: pipeline.getSeriesType(),
            seriesName: pipeline.getSeriesName(),
            dataIndex: item.dataIndex,
            name: item.axisValueLabel,
            value: item.value,
            data: item.data,
            color,
            marker: getDefaultTooltipMarker({
              seriesType: pipeline.getSeriesType(),
              color,
            }),
          };
          dataItems.push({ items: [dataItem] });
        }
      }
    });
    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }
}
