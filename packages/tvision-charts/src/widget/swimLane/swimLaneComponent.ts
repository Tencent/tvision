import { Convertor } from '../../interface/convertor';
import { get, insertSort } from '../../utils/commonUtil';
import SwimLane from './swimLane';
import SwimPoint from './SwimPoint';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';
import { ExtendParam } from '../../temp.interface';

export class SwimLaneComponent extends BasicConvertor implements Convertor {
  getHandleType = () => ChartTypeEnum.swimLane.valueOf();
  public createChart = (optionManager, serie, eventHandler, extendParam: ExtendParam) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('swimLane', new TooltipHandler());
    const { swimLaneManager } = extendParam;
    // 默认把swimLane放到第0个SwimLaneGroup里
    const swimGroupIndex = get(serie, 'xIndex', 0);
    const swims: any = buildSwimLanes(serie, eventHandler);
    swims.forEach((swimLane) => {
      swimLaneManager.putSwimLane(swimLane, swimGroupIndex);
    });
    // 把所有的swimGroup加入到数组里，pipelineFactory需要处理去重
    return swims.concat(swimLaneManager.getSwimGroups());
  };
}

function buildSwimLanes(serie, eventHandler) {
  const swimLanes: any = [];
  const label2Item = {};
  const values = get(serie, 'data', []);
  // swimPoint的半径
  let symbolSize = get(serie, 'symbolSize', 8);
  const labelStyle = get(serie, 'labelStyle');
  // 获取回调
  const click = get(serie, 'click');
  if (isNaN(symbolSize)) {
    symbolSize = 8;
  }
  if (values instanceof Array) {
    values.forEach((ele, index) => {
      const label = ele[1];
      if (ele) {
        // 根据label对swimPoint进行分组
        label2Item[label] = label2Item[label] || [];
        const point = new SwimPoint();
        point.setData(ele);
        // 保存索引，稍后对swimPoint排序
        point.setIndex(index);
        point.setRadius(symbolSize);
        label2Item[label].push(point);
      }
    });
  }
  for (const label in label2Item) {
    let swimPonts = label2Item[label];
    // 折半插入排序
    swimPonts = insertSort(swimPonts, (a, b) => {
      const aData = a.getData();
      const bData = b.getData();
      const aValue = get(aData, '0');
      const bValue = get(bData, '0');
      return aValue - bValue;
    });
    label2Item[label] = swimPonts;
    const swimLane = new SwimLane();
    swimLane.setEventHandler(eventHandler);
    swimLane.setName(get(serie, 'name'));
    swimLane.setLabel(label);
    swimLane.setPointRadius(symbolSize);
    swimLane.setClickCallback(click);
    swimLane.setSeriesType('swimLane');
    swimLane.setLabelStyle(labelStyle);
    swimLane.setSwimPoints(swimPonts);
    swimLanes.push(swimLane);
  }
  return swimLanes;
}
