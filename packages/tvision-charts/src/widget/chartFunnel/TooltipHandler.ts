/*
 * @项目名称: monitor-dashboard-web
 * @文件名: filename
 * @版权保护声明: tencent.Co.Ltd
 * @内容描述: file content
 * @创建时间: 2021-05-17 11:47:24
 * @修订记录:
 */
import { GraphTooltipFormatterParam } from '../../export/tooltip';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';
import { isInPolygon } from '../../utils/commonUtil';
import { ChartFunnel } from './chartFunnel';
export default class TooltipHandler {
  // eslint-disable-next-line @typescript-eslint/no-useless-constructor
  constructor() {}

  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  concert(pipelines) {
    return pipelines.filter(pipeline => pipeline instanceof ChartFunnel).length > 0;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  showTooltip(pipelines, params) {
    const dataItems = [];
    const { point, handleTooltip } = params;
    pipelines.forEach((pipeline) => {
      if (pipeline instanceof ChartFunnel) {
        const funnel: ChartFunnel = pipeline as ChartFunnel;
        if (isInPolygon([funnel.getFinalPointsCoordinates()], point)) {
          const dataItem: GraphTooltipFormatterParam = {
            ...funnel.data,
            seriesIndex: funnel.getSeriesIndex(),
            seriesName: funnel.getSeriesName(),
            seriesType: funnel.getSeriesType(),
            dataIndex: funnel.getIndex(),
            data: {
              ...funnel.data,
            },
            name: funnel.data.name,
            value: funnel.data.value,
            color: funnel.getColor(),
            marker: getDefaultTooltipMarker({
              seriesType: funnel.getSeriesType(),
              color: funnel.getColor(),
            }),
            percent: funnel.getPercent(),
          };
          dataItems.push({ items: [dataItem] });
          funnel.setIsHover(true);
        } else {
          funnel.setIsHover(false);
        }
      }
    });
    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }
}
