/* eslint-disable no-param-reassign */
import ChartWordcloud from './chartWordcloud';
import { Convertor } from '../../interface/convertor';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';

export class ChartWordcloudComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.wordcloud.valueOf();
  public createChart = (optionManager, seriesItem, eventHandler, extendsParam) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('wordcloud', new TooltipHandler());

    extendsParam = extendsParam || {};
    if (seriesItem.data) {
      const chartWordcloud = new ChartWordcloud(optionManager, seriesItem, eventHandler);
      chartWordcloud.width = extendsParam.width;
      chartWordcloud.height = extendsParam.height;
      chartWordcloud.beginAnimation(optionManager.getFromOption('animation', true));
      return chartWordcloud;
    }
  };
}

