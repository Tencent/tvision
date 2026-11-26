/* eslint-disable no-param-reassign */
import ChartFlame from './chartFlame';
import { Convertor } from '../../interface/convertor';
import TooltipControl from '../../component/tooltip/TooltipControl';
import ClickEventControl from '../../event/ClickEventControl';
import ClickHandler from './ClickHandler';
import TooltipHandler from './TooltipHandler';
import { generateFlameId } from './utils';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';

/**
 * ChartFlameComponent
 */
export class ChartFlameComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.flame.valueOf();
  public createChart =(optionManager, seriesItem, eventHandler, extendsParam) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('flame', new TooltipHandler());
    ClickEventControl.registerHandler('flame', new ClickHandler());

    extendsParam = extendsParam || {};
    if (seriesItem.data) {
      const { parentMap } = generateFlameId(seriesItem?.data);
      const chartFlame = new ChartFlame(optionManager, seriesItem, eventHandler);
      // 设置宽度
      chartFlame.width = extendsParam.width;
      // 设置高度
      chartFlame.height = extendsParam.height;
      chartFlame.parentMap = parentMap;
      // 设置是否有动画
      chartFlame.beginAnimation(optionManager.getFromOption('animation', true));
      return chartFlame;
    }
  };
}

