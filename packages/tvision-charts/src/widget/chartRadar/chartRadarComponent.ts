import { ChartRadar } from './chartRadar';
import { get } from '../../utils/commonUtil';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import { Convertor } from '../../interface/convertor';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';
import { ExtendParam } from '../../temp.interface';

export class ChartRadarComponent extends BasicConvertor implements Convertor {
  public getHandleType = () => ChartTypeEnum.radar.valueOf();
  public createChart = (optionManager, seriesItem, eventHandler, extendParam: ExtendParam) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('radar', new TooltipHandler());

    const chartRadarArray: any = [];
    if (seriesItem) {
      // 获取设置的索引
      const radarIndex = get(seriesItem, 'radarIndex') || 0;
      let dataItems = get(seriesItem, 'data');
      if (!(dataItems instanceof Array)) {
        // 处理成数组
        dataItems = [dataItems];
      }
      const { radarManager } = extendParam;
      const radarParam = optionManager.getFromOption('radar');
      dataItems.forEach((data, index) => {
        const chartRadar = new ChartRadar(radarManager, eventHandler);
        const values = get(data, 'value');
        if (!values) {
          return;
        }
        // 线宽
        const lineWidth = get(data, 'lineStyle.width') || get(radarParam, 'lineStyle.width');
        // 填充配置
        const areaStyle = get(data, 'areaStyle') || get(radarParam, 'areaStyle', {});
        // 设置名字
        chartRadar.setName(data.name);
        // 保存数据
        chartRadar.setData(data);
        // 设置数据索引
        chartRadar.setDataIndex(index);
        // 设置图元类型
        chartRadar.setSeriesType('radar');
        chartRadar.setValues(values, true);
        // 设置填充配置
        chartRadar.setAreaStyle(areaStyle, true);
        // 设置索引
        chartRadar.setRadarIndex(radarIndex);
        // 设置线宽
        chartRadar.setLineWidth(lineWidth, true);
        chartRadarArray.push(chartRadar);
        let color;
        if (areaStyle.color) {
          // 配置的颜色优先
          color = areaStyle.color;
        } else {
          if (radarManager) {
            color = radarManager.registerColor(radarIndex, chartRadar.getId());
          }
        }
        // 设置颜色
        chartRadar.setColor(color);
      });
      return chartRadarArray;
    }
  };
}
