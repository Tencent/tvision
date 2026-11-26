/* eslint-disable no-param-reassign */
import ChartWordcloudShape from './chartWordcloudShape';
import { Convertor } from '../../interface/convertor';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import BasicConvertor from '../../interface/basicConvertor';
import { ChartTypeEnum } from '../../utils/constant';

export class ChartWordcloudShapeComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.wordcloudShape.valueOf();
  public createChart = (optionManager, seriesItem, eventHandler, extendsParam) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('wordcloudShape', new TooltipHandler());

    extendsParam = extendsParam || {};
    if (seriesItem.data) {
      const chartWordcloud = new ChartWordcloudShape(optionManager, seriesItem, eventHandler);
      chartWordcloud.width = extendsParam.width;
      chartWordcloud.height = extendsParam.height;
      chartWordcloud.beginAnimation(optionManager.getFromOption('animation', true));
      return chartWordcloud;
    }
  };
}

