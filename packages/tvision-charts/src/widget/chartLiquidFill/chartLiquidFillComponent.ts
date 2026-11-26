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
   * @param {*} serie
   * @param {*} eventHandler
   * @param {*} extendParam
   * @returns
   * @memberof ChartLiquidFillComponent
   */
  public createChart = (optionManager: OptionManager, serie, eventHandler) => {
    const array: any = [];
    optionManager.getOption();
    const chart = new ChartLiquidFill(serie);
    const radius = get(serie, 'radius', '30%');
    const center = get(serie, 'center', ['50%', '50%']);
    // let data = get(serie, 'data');

    // 半径
    chart.setRadius(radius);

    // 位置
    chart.setPosition(center[0], center[1]);

    // 事件驱动器
    chart.setEventHandler(eventHandler);

    // 样式
    chart.setItemStyle(get(serie, 'itemStyle'));

    // 波纹方向
    chart.setWaveDirection(get(serie, 'direction'));

    // x/y坐标设置
    const formatters = getLabelFormatters(serie);
    const labelPosition = get(serie, 'label.normal.position', 'center');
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
 * @param {*} serie
 * @returns
 */
function getLabelFormatters(serie) {
  const formatter = get(serie, 'label.formatters');
  return formatter;
}
