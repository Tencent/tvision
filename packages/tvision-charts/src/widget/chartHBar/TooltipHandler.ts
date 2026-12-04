import ChartHBar from './chartHBar';
import { GraphTooltipFormatterParam } from '../../export/tooltip';
import { getDefaultTooltipMarker } from '../../component/tooltip/tooltipFormatter';
export default class TooltipHandler {
  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    return pipelines?.[0] instanceof ChartHBar;
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const { point, handleTooltip } = params;
    const dataItems = [];
    pipelines.forEach((pipeline) => {
      const chartHBar: ChartHBar = pipeline as ChartHBar;
      // 使用统一命中判断（内部处理虚拟滚动的坐标转换，对齐 v2 b6a0e452）。
      // 与 v2 原文的差异：master 的 tooltip 数据结构是 GraphTooltipFormatterParam
      // （多了 marker / seriesIndex / dataIndex），v2 那一刻还是精简版，
      // 所以这里保留 master 的构造体，只把「遍历命中列表」换成「取唯一命中项」，
      // 并用 indexOf 还原 master 原有的 dataIndex 语义，不丢能力。
      const reactInfo = chartHBar.getHitRect(point);
      if (reactInfo) {
        // getHitRect 只返回命中项，dataIndex 需要回到完整列表里取下标
        const index = chartHBar.getHBarRects().indexOf(reactInfo);
        const color = reactInfo.info.map(info => info[0]);
          const dataItem: GraphTooltipFormatterParam = {
            ...reactInfo,
            seriesIndex: chartHBar.getSeriesIndex(),
            seriesName: reactInfo.seriesName,
            // seriesType: chartHBar.getSeriesType(),
            seriesType: 'hbar', // 兼容旧逻辑
            dataIndex: index,
            data: reactInfo.info.slice(0),
            name: reactInfo.names,
            value: reactInfo.values,
            color,
            maxValue: reactInfo.maxValue,
            marker: color.map(c => getDefaultTooltipMarker({
              seriesType: chartHBar.getSeriesType(),
              color: c,
            })),
          };
          dataItems.push({
            items: [
              dataItem,
            ],
            title: reactInfo.title,
          });
      }
    });
    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }
}
