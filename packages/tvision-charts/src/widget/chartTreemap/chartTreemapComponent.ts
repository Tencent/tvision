
/* eslint-disable no-param-reassign */
import { Convertor } from '../../interface/convertor';
import TooltipControl from '../../component/tooltip/TooltipControl';
// import ClickEventControl from '../../event/ClickEventControl';
// import ClickHandler from './ClickHandler';
import TooltipHandler from './TooltipHandler';
// import { generateFlameId } from './utils';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';
import ChartTreemapGroup from './chartTreemapGroup';
import { OptionManager } from '../../option/optionManager';
import Pipeline from '../../interface/pipeline';
import { getColorByIndex } from '../../../src/utils/colorUtil';
import { ChartCore } from '../../chart-core';

/**
 * ChartFlameComponent
 */
export class ChartTreemapComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.treemap.valueOf();
  public transformChart = (chartCore: ChartCore) => {
    const pipelines = chartCore.dataContainer.getPipelines();
    const { width, height } = chartCore;
    pipelines.forEach((item) => {
      if (item instanceof ChartTreemapGroup) {
        item.calculateLayout({ x: 0, y: 0, width, height });
      }
    });
  };
  public createChart =(optionManager: OptionManager, series, eventHandler, extendsParam) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('treemap', new TooltipHandler());
    if (series.data) {
      const treemapGroup = new ChartTreemapGroup(eventHandler, extendsParam.chart);
      treemapGroup.setColor(getColorByIndex(0));
      treemapGroup.setSeriesData(series.data);
      const treemapArray: Array<Pipeline> = [treemapGroup];
      treemapGroup.setSeriesIndex(extendsParam.seriesIndex);
      return treemapArray;
    }
  };
}

