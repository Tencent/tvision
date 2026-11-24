/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { ChartTypeEnum } from '../../utils/constant';
import TooltipControl from '../../component/tooltip/TooltipControl';
import { Convertor } from '../../interface/convertor';
import Pipeline from '../../interface/pipeline';
import { OptionManager } from '../../option/optionManager';
import { isNum } from '../../utils/commonUtil';
import { ChartFunnel } from './chartFunnel';
import ChartFunnelGroup from './chartFunnelGroup';
import TooltipHandler from './TooltipHandler';
import BasicConvertor from '../../interface/basicConvertor';
import { ExtendParam } from '../../temp.interface';

/**
 * 漏斗图转换器
 */
export class ChartFunnelComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.funnel.valueOf();
  createChart = (optionManager: OptionManager, series, eventHandler, extendParam: ExtendParam) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('funnel', new TooltipHandler());
    // 过滤出数字
    const validData = (series.data || []).filter(item => isNum(item.value));
    // 排序
    const data = validData.sort((a, b) => b.value - a.value);
    // 漏斗图分组
    const funnelGroup = new ChartFunnelGroup(eventHandler, series);
    const array: Array<Pipeline> = [funnelGroup];
    const { gap, conversion } = series;
    // 数据的索引
    let dataIndex = 0;
    let lastIndex = 0;
    const children = [];
    // 文本
    const label = optionManager.getFromOption('series.0.label');
    const emphasisLabel = optionManager.getFromOption('series.0.emphasis.label');
    const emphasisAnimationDuration = optionManager.getFromOption('series.0.emphasis.animationDuration');
    // 是否暗黑主题
    const isDarkTheme = optionManager.isDarkTheme();
    data.forEach((item, index) => {
      if (isNum(item.value)) {
        const funnelItem = new ChartFunnel({
          gap,
          index,
          data: item,
          isDarkTheme,
        });
        // 设置颜色
        funnelItem.setColor(optionManager.getColorByIndex(lastIndex));
        // 设置文本样式
        funnelItem.setTextStyle(label);
        funnelItem.setEmphasisTextStyle(emphasisLabel);
        // 设置动画耗时
        funnelItem.setEmphasisAnimationDuration(emphasisAnimationDuration);
        // 设置名字
        funnelItem.setName(item.name);
        funnelItem.setConversion(conversion);
        children.push(funnelItem);
        array.push(funnelItem);
      }
      dataIndex++;
      lastIndex++;
    });

    funnelGroup.addChildren(children);

    return array;
  };
}
