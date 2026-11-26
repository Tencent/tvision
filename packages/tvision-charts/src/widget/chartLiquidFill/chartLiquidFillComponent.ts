import { OptionManager } from '../../option/optionManager';
import { Convertor } from '../../interface/convertor';
import { get } from '../../utils/commonUtil';
import { ChartLiquidFill } from './chartLiquidFill';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';

/**
 * 水波图
 *
 * @export
 * @class ChartLiquidFillComponent
 * @implements {Convertor}
 */
export class ChartLiquidFillComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.liquidFill.valueOf();
  /**
   * 创建图表
   *
   * @param {OptionManager} optionManager
   * @param {*} seriesItem
   * @param {*} eventHandler
   * @param {*} extendParam
   * @returns
   * @memberof ChartLiquidFillComponent
   */
  public createChart = (optionManager: OptionManager, seriesItem, eventHandler) => {
    const array: any = [];
    optionManager.getOption();
    const chart = new ChartLiquidFill(seriesItem);
    const radius = get(seriesItem, 'radius', '30%');
    const center = get(seriesItem, 'center', ['50%', '50%']);
    // let data = get(seriesItem, 'data');

    // 半径
    chart.setRadius(radius);

    // 位置
    chart.setPosition(center[0], center[1]);

    // 事件驱动器
    chart.setEventHandler(eventHandler);

    // 样式
    chart.setItemStyle(get(seriesItem, 'itemStyle'));

    // 波纹方向
    chart.setWaveDirection(get(seriesItem, 'direction'));

    // x/y坐标设置
    const formatters = getLabelFormatters(seriesItem);
    const labelPosition = get(seriesItem, 'label.normal.position', 'center');
    chart.setLabelPosition(labelPosition);
    chart.setFormatters(formatters);

    // 配置管理器
    chart.setOptionManager(optionManager);
    // chart.setData(data);
    array.push(chart);

    // 开始播放动画
    chart.startWave();

    return chart;
  };
}

/**
 * get label formatters
 *
 * @param {*} seriesItem
 * @returns
 */
function getLabelFormatters(seriesItem) {
  const formatter = get(seriesItem, 'label.formatters');
  return formatter;
}
