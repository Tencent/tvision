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
  public createChart = (optionManager, seriesItem, eventHandler, extendParam: ExtendParam) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('swimLane', new TooltipHandler());
    const { swimLaneManager } = extendParam;
    // 默认把swimLane放到第0个SwimLaneGroup里
    const swimGroupIndex = get(seriesItem, 'xIndex', 0);
    const swims: any = buildSwimLanes(seriesItem, eventHandler);
    swims.forEach((swimLane) => {
      swimLaneManager.putSwimLane(swimLane, swimGroupIndex);
    });
    // 把所有的swimGroup加入到数组里，pipelineFactory需要处理去重
    return swims.concat(swimLaneManager.getSwimGroups());
  };
}

function buildSwimLanes(seriesItem, eventHandler) {
  const swimLanes: any = [];
  const label2Item = {};
  const values = get(seriesItem, 'data', []);
  // swimPoint的半径
  let symbolSize = get(seriesItem, 'symbolSize', 8);
  const labelStyle = get(seriesItem, 'labelStyle');
  // 获取回调
  const click = get(seriesItem, 'click');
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
    let swimPoints = label2Item[label];
    // 折半插入排序
    swimPoints = insertSort(swimPoints, (a, b) => {
      const aData = a.getData();
      const bData = b.getData();
      const aValue = get(aData, '0');
      const bValue = get(bData, '0');
      return aValue - bValue;
    });
    label2Item[label] = swimPoints;
    const swimLane = new SwimLane();
    swimLane.setEventHandler(eventHandler);
    swimLane.setName(get(seriesItem, 'name'));
    swimLane.setLabel(label);
    swimLane.setPointRadius(symbolSize);
    swimLane.setClickCallback(click);
    swimLane.setSeriesType('swimLane');
    swimLane.setLabelStyle(labelStyle);
    swimLane.setSwimPoints(swimPoints);
    swimLanes.push(swimLane);
  }
  return swimLanes;
}
