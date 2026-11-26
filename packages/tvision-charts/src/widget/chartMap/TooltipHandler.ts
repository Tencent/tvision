import { GraphTooltipFormatterParam } from '../../export/tooltip';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';
import ChartMap from './chartMap';
export default class TooltipHandler {
  /**
   * 判断是地图组件，调用对应的tooltip处理逻辑
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartMap;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const dataItems = [];
    const { point, handleTooltip, parentDom, isCancel, data } = params;
    let haveData = false;
    pipelines.forEach((pipeline, index) => {
      const chartMap = pipeline as ChartMap;
      const isSelected = chartMap.getSelected(); // 是否hover在当前chartMap
      if (!isCancel && chartMap.isInPolygon(point)) {
        const color = chartMap.getVisualMapColor() || chartMap.getColor();
        const dataItem: GraphTooltipFormatterParam = {
          ...chartMap.data,
          seriesIndex: chartMap.getSeriesIndex(),
          seriesType: chartMap.getSeriesType(),
          seriesName: chartMap.getSeriesName(),
          dataIndex: index,
          name: chartMap?.data?.name,
          value: chartMap?.data?.value,
          data: chartMap?.data,
          color,
          marker: getDefaultTooltipMarker({
            seriesType: chartMap.getSeriesType(),
            color,
          }),
        };
        dataItems.push({ items: [dataItem] });
        if (!isSelected) {
          chartMap.setSelected(true);
        }
        if (chartMap.data !== undefined) {
          haveData = true;
          parentDom.style.cursor = 'pointer';
        } else {
          parentDom.style.cursor = 'default';
        }
      } else {
        if (isSelected) {
          parentDom.style.cursor = 'default';
          chartMap.setSelected(false);
        }
      }
    });
    // 当地图包含数据的时候，才显示tooltip。设置默认值defaultValue，也是有数据的
    if (handleTooltip) {
      if (haveData) {
        handleTooltip(point, dataItems);
      } else if (data) {
        // fix me
        handleTooltip(point, data);
      }
    }
  }
}
