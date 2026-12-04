import ChartHeatMap from './chartHeatMap';
import { isInRect, validateRect } from '../../utils/drawUtil';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';
import { GraphTooltipFormatterParam } from '../../export/tooltip';
export default class TooltipHandler {
  // public constructor() {
  // };

  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartHeatMap;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const dataItems = [];
    const { point, handleTooltip, coordinateRect } = params;
    pipelines.forEach((pipeline) => {
      const heatMap: ChartHeatMap = pipeline as ChartHeatMap;
      if (validateRect(coordinateRect) && isInRect(coordinateRect, point.x, point.y)) {
        const item = heatMap.getHover(point.x, point.y);
        if (item) {
          const dataItem: GraphTooltipFormatterParam = {
            ...item,
            seriesIndex: heatMap.getSeriesIndex(),
            seriesName: heatMap.getSeriesName(),
            seriesType: heatMap.getSeriesType(),
            dataIndex: item.dataIndex,
            name: item.axisValueLabel,
            value: item.items[0].count,
            data: item.items[0], // TODO: 确认数据
            color: item.color,
            marker: getDefaultTooltipMarker({
              seriesType: heatMap.getSeriesType(),
              color: item.color,
            }),
          };
          dataItems.push({ items: [dataItem] });
        }
        heatMap.setHover(true, point);
      } else {
        heatMap.setHover(false, point);
      }
    });
    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }
}
