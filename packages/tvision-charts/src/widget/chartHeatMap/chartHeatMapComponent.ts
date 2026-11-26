import { Convertor } from '../../interface/convertor';
import { OptionManager } from '../../option/optionManager';
import { isNum, quicklyFindInArray, simpleFilter } from '../../utils/commonUtil';
import ChartHeatMap from './chartHeatMap';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor, { transformWithCoordinate } from '../../interface/basicConvertor';
import { ChartCore } from '../../chart-core';

export class ChartHeatMapComponent extends BasicConvertor implements Convertor {
  // 获取处理类型
  public getHandleType = () => ChartTypeEnum.heatMap.valueOf();
  // 转换图元数九
  public transformChart = (chart: ChartCore) => {
    transformWithCoordinate(chart, arr => simpleFilter(arr, (ele) => {
      if (ele instanceof ChartHeatMap) {
        return ele;
      }
    }));
  };
  /**
   * 创建单个图元
   * @param optionManager
   * @param seriesItem
   * @param eventHandler
   * @param extendsParam
   * @returns
   */
  public createChart =(optionManager: OptionManager, seriesItem, eventHandler, extendsParam) => {
    const { name, type }  = seriesItem;
    const { seriesIndex, chart } = extendsParam;
    // 注册tooltip的监听
    TooltipControl.registerHandler('heatmap', new TooltipHandler());

    const series = optionManager.getFromOption('series', []);
    const chartHeatMap = new ChartHeatMap();
    chartHeatMap.setSeries(series);
    chartHeatMap.setEventHandler(eventHandler);
    // 设置名字
    chartHeatMap.setName(name);
    // 设置索引
    chartHeatMap.setSeriesIndex(seriesIndex);
    // 设置类型
    chartHeatMap.setSeriesType(type);
    chartHeatMap.setOptionManager(optionManager);
    // 设置chart引用
    chartHeatMap.setChart(chart);
    const yAxisIndex = 0;
    const xAxisIndex = 0;
    const paths = [
      `yAxis.${yAxisIndex}.min`,
      `yAxis.${yAxisIndex}.max`,
      `xAxis.${xAxisIndex}.min`,
      `xAxis.${xAxisIndex}.max`,
    ];
    const hasLimitValue = quicklyFindInArray(paths, (path) => {
      if (isNum(optionManager.getFromOption(path))) {
        return true;
      }
    });

    if (hasLimitValue) {
      chartHeatMap.supportClip(true);
    }
    return chartHeatMap;
  };
}
