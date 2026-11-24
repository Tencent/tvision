/* eslint-disable no-loop-func */
import SwimLaneGroup from './swimLaneGroup';
import SwimLane from './swimLane';
import TRRenderItem from '../../render/trRenderItem';
import TableRender from '../../render/TableRender';
import SwimLaneRenderItem from './swimLaneRenderItem';
import { get, getMin, getMax } from '../../utils/commonUtil';
import { HorizontalAxisRenderItem } from './horizontalAxisRenderItem';
import HorizontalAxis from '../../coordinate/horizontalAxis';
import SwimLaneLegndItem from './swimLaneLegendItem';
import EventHandler from '../../event/EventHandler';
import EmptyRenderItem from '../../render/EmptyRenderItem';
import { FontProperty } from '../../utils/FontProperty';
import SwimLaneLabelRenderItem from './swimLabelRenderItem';
import { AXIS_TYPE } from '../../utils/constant';
import { OptionManager } from '../../option/optionManager';
import IRenderItem from '../../interface/iRenderItem';
import BasicRenderItem from '../../render/BasicRenderItem';
/**
 *  (1)泳道图的横轴跟Coordinate类不一样，所以不通过CoordinateController进行渲染，泳道图横轴由SwimLaneManager管理绘制
 *  (2)SwimLane的布局有点复杂，布局的逻辑不直接放在chart.ts,用swimLaneManager封装swimLane布局
 */
export default class SwimLaneManager {
  public swimLaneGropMap = {}; // swimLaneGroupMap每一个item是SwimLane数组
  public indexOrder: Array<string> = []; // swimLaneGroup的顺序
  public optionManager: OptionManager;
  public eventHandler: EventHandler;
  public tableRender = new TableRender(); // 表格布局
  public width;
  public height;
  public type: string;
  // series[...,data{[1545518101000, "syslog日志1", "成功"]}], '成功'是一个status, statusVisibleMap决定status是否可见
  public statusVisibleMap: any = {};
  public localElement: IRenderItem;
  hasSwim() {
    return this.type === 'swimLane';
  }
  public init() {
    this.statusVisibleMap = {};
  }
  public setLocalElement(localElement) {
    this.localElement = localElement;
  }
  public setWidth(width) {
    this.width = width;
    this.tableRender.setWidth(width);
  }
  public setHeight(height) {
    // FIX ME
    this.height = height;
  }
  public setEventHandler(eventHandler) {
    this.eventHandler = eventHandler;
  }
  public setOptionManager(optionManager) {
    this.optionManager = optionManager;
  }
  /**
   * 设置泳道图主体部分(label, swimLane, 横轴)的左上角
   * @param x
   * @param y
   */
  public setPosition(x, y) {
    // 泳道图的左上角
    this.tableRender.setPosition(x, y);
  }
  /**
   * 在swimLaneGropMap的index位置上创建一个swimLaneGroup
   * @param index
   */
  public rebuildSwimLaneGroup(index) {
    if (index == null) {
      return;
    }
    if (this.indexOrder.indexOf(index) < 0) {
      this.indexOrder.push(index);
    }
    const oldGroup = this.swimLaneGropMap[index];
    const group = new SwimLaneGroup();
    if (oldGroup instanceof SwimLaneGroup) {
      const children = this.swimLaneGropMap[index].getChildren();
      group.addSwimLane(children);
    }
    this.swimLaneGropMap[index] = group;
  }
  /**
   * 添加一个swimLane到swimLaneGroup里
   * @param swimLane
   * @param swimLaneGroupIndex
   */
  public putSwimLane(swimLane, swimLaneGroupIndex: any = 0) {
    if (!(swimLane instanceof SwimLane) || swimLaneGroupIndex == null) {
      return;
    }
    swimLane.setSwimLaneManage(this);
    if (this.indexOrder.indexOf(swimLaneGroupIndex) < 0) {
      this.indexOrder.push(swimLaneGroupIndex);
    }
    if (!this.swimLaneGropMap[swimLaneGroupIndex]) {
      this.rebuildSwimLaneGroup(swimLaneGroupIndex);
    }
    if (this.swimLaneGropMap[swimLaneGroupIndex] instanceof SwimLaneGroup) {
      const children = this.swimLaneGropMap[swimLaneGroupIndex].getChildren();
      if (children.indexOf(swimLane) < 0) {
        this.swimLaneGropMap[swimLaneGroupIndex].addSwimLane(swimLane);
      }
    }
  }
  /**
   * 获取swimManager里所有的SwimLaneGroup
   */
  public getSwimGroups() {
    const result: any = [];
    for (const index in this.swimLaneGropMap) {
      if (this.swimLaneGropMap[index] instanceof SwimLaneGroup) {
        result.push(this.swimLaneGropMap[index]);
      }
    }
    return result;
  }
  // 泳道图主体部分的布局
  public calculate() {
    const labels: any = [];
    // 一个table布局
    // const tableRender = new TableRender();
    this.tableRender.clear();
    const tableRender = this.tableRender;
    tableRender.setWidth(this.width);
    let minValue;
    let maxValue;
    const array: Array<SwimLaneRenderItem> = [];
    for (let i = 0; i < this.indexOrder.length; i++) {
      const index: string = this.indexOrder[i];
      const swimLaneGroup = this.swimLaneGropMap[index];
      const children = swimLaneGroup.getChildren();
      children.forEach((swimLane) => {
        // 找swimLane的表示范围
        const valueRange = swimLane.getValueRange(swimLane);
        const labelStyle = swimLane.getLabelStyle();
        const fontProperty = new FontProperty();
        fontProperty.setMap(labelStyle);
        const color = get(labelStyle, 'color');
        const font = fontProperty.toString();
        // 找最小值
        minValue = getMin(valueRange.minValue, minValue);
        // 找最大值
        maxValue = getMax(valueRange.maxValue, maxValue);
        const label = swimLane.getLabel();
        labels.push(label);
        // 用来绘制swinLane的label
        const strRender = new SwimLaneLabelRenderItem();
        strRender.setText(label);
        strRender.setColor(color);
        strRender.setFont(font);
        // 用来对一个swimLane布局，swimLane的绘制委托给了swinLaneGroup
        const swimLaneRender = new SwimLaneRenderItem();
        swimLaneRender.setSwimLane(swimLane);
        array.push(swimLaneRender);
        // 一个tr布局
        const trRender = new TRRenderItem();
        trRender.add(strRender);
        // tr里加一个占位的renderItem
        trRender.add(new EmptyRenderItem(1, 30));
        trRender.add(swimLaneRender);
        tableRender.add(trRender);
      });
    }

    array.forEach((item) => {
      // 统一swimLane的表示范围
      item.setMaxValue(maxValue);
      item.setMinValue(minValue);
    });

    // 横轴
    const horizontalAxis = new HorizontalAxis();
    // 从option里获取横轴参数
    const axisParam = this.optionManager.getFromOption('swimAxis');
    // 横轴的label formatter
    const labelFormatter = get(axisParam, 'axisLabel.formatter');

    horizontalAxis.setAxisParam(axisParam);
    // 封装HorizontalAxis的绘制和相关计算
    const horizontalAxisRender = new HorizontalAxisRenderItem();
    horizontalAxis.setLabelFormatter(labelFormatter);
    horizontalAxis.setType(AXIS_TYPE.VALUE);
    horizontalAxisRender.setVisible(() => {
      // 是否绘制HorizontalAxis
      let hasSwimLane = false;
      const groups = this.getSwimGroups();
      for (let i = 0; i < groups.length; i++) {
        const group = groups[i];
        const children = group.getChildren() || [];
        children.forEach((element) => {
          if (element instanceof SwimLane) {
            hasSwimLane = true;
            return;
          }
        });
      }
      return hasSwimLane;
    });
    horizontalAxisRender.setAxis(horizontalAxis);
    // 设置horizontalAxis的表示范围
    horizontalAxis.setMaxValue(maxValue);
    horizontalAxis.setMinValue(minValue);
    const axisTr = new TRRenderItem();
    axisTr.add(new EmptyRenderItem(1, 1));
    // 一个宽20px的空RenterItem
    axisTr.add(new EmptyRenderItem(20, 1));
    axisTr.add(horizontalAxisRender);
    tableRender.add(axisTr);
    if (this.localElement) {
      this.localElement.dirtyItself();
    }
  }

  public calculateLayout() {
    this.tableRender.calculateLayout();
  }
  // swimLaneManager里所有swinGroup重绘
  public dirty() {
    if (this.localElement) {
      this.localElement.dirtyItself();
    }
    this.indexOrder.forEach((groupIndex: string) => {
      const swimLaneGroup = this.swimLaneGropMap[groupIndex];
      if (swimLaneGroup instanceof SwimLaneGroup) {
        swimLaneGroup.setDirty();
      }
    });
  }

  /**
   * 创建图例
   */

  public buildLegendItems() {
    // 泳道图的图例不是一个series对应一个图例，而是一个status对一个图例
    const legendArray: any = [];
    const legendData = this.optionManager.getFromOption('legend.data');
    const statusMap = this.getStatusMap();
    if (legendData instanceof Array) {
      legendData.forEach((element) => {
        if (element && typeof element === 'string') {
          const statusObject = get(statusMap, [element]);
          const color = get(statusObject, 'color', 'black');
          const legendItem = new SwimLaneLegndItem();
          legendItem.setEventHandler(this.eventHandler);
          legendItem.setSwimLaneManger(this);
          legendItem.setColor(color);
          legendItem.setName(element);
          legendArray.push(legendItem);
        }
      });
    }
    return legendArray;
  }
  /**
   * 设置泳道图的某种status的swimPoint是否可见
   * @param statusName
   * @param visible
   */
  public changeStatusMapVisible(statusName, visible) {
    this.statusVisibleMap[statusName] = visible;
  }
  /**
   * 某种status的swimPoint是否可见
   * @param statusName
   */
  public statusIsVisible(statusName) {
    return !(this.statusVisibleMap[statusName] === false);
  }
  /**
   * 从option获取statusMap原始数据
   */
  public getStatusArray() {
    return this.optionManager.getFromOption('status', []);
  }
  /**
   * 生成一个statusMap,statusMap保存有status对应的color
   */
  public getStatusMap() {
    const statusArray = this.getStatusArray();
    const statusMap = {};
    statusArray.forEach((element) => {
      const name = get(element, 'name');
      if (name) {
        statusMap[name] = element;
      }
    });
    return statusMap;
  }

  public onMouseMove(x, y) {
    this.tableRender.onMouseMove(x, y);
  }

  public draw(ctx) {
    this.tableRender.draw(ctx);
  }
}

export class SwimLaneMngLocalElement extends BasicRenderItem {
  public swimLaneManager: SwimLaneManager;
  public setSwimLaneManager(swimLaneManager) {
    this.swimLaneManager = swimLaneManager;
  }
  public draw(ctx) {
    if (this.swimLaneManager) {
      this.swimLaneManager.draw(ctx);
    }
  }
  public applySize(): { width: number; height: number; } {
    if (this.swimLaneManager.hasSwim()) {
      return this.swimLaneManager?.tableRender?.getSize();
    }
  }
  public getRect() {
    if (this.swimLaneManager?.tableRender) {
      return this.swimLaneManager.tableRender.getRect();
    }
  }
  calculateLayout = (rect) => {
    this.swimLaneManager.setPosition(rect.x, rect.y);
    this.swimLaneManager.setWidth(rect.width);
    this.swimLaneManager.setHeight(rect.height);
    this.swimLaneManager.calculate();
  };
}
