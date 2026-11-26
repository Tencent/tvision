import BasicRenderItem from '../../render/BasicRenderItem';
import { clone, get, isNum, convertToNum, getMax } from '../../utils/commonUtil';
import SwimLane from './swimLane';
import { createWorldMatrix, pointMultiplyMatrix } from '../../utils/matrixUtil';
import SwimPoint from './SwimPoint';
import { isInRect } from '../../utils/drawUtil';

/**
 *SwimLaneRenderItem
 */
export default class SwimLaneRenderItem extends BasicRenderItem {
  public swimLane: SwimLane;
  // 包围矩形
  public rect;
  // 最小值
  public minValue;
  // 最大值
  public maxValue;
  // paddingTop
  public paddingBT = 4;
  // 设置最小值
  public setMinValue(minValue) {
    this.minValue = minValue;
  }
  // 设置最小值
  public setMaxValue(maxValue) {
    this.maxValue = maxValue;
  }

  public setSwimLane(swimLane) {
    this.swimLane = swimLane;
  }
  // 设置包围矩形
  public setRect(rect) {
    this.width = rect.width;
    this.height = rect.height;
    this.x = rect.x;
    this.y = rect.y;
    this.rect = rect;
  }
  public calculateSize() {}
  // 获取尺寸
  public getSize() {
    let height = 0;
    const width = 0;
    if (this.swimLane instanceof SwimLane) {
      const pointRadius = this.swimLane.getPointRadius();
      if (isNum(pointRadius)) {
        height = (convertToNum(pointRadius) || 0) * 2;
      }
    }
    height += this.paddingBT;
    return { width, height: getMax(height, get(this.rect, 'height')) };
  }
  // 计算布局
  public calculateLayout(rect) {
    if (!this.swimLane) {
      return;
    }
    const swimPoints = this.swimLane.getSwimPoints();
    const first = this.minValue;
    const last = this.maxValue;
    let sourceWidth = 1;

    if (first == null) {
      sourceWidth = 0.5;
    } else {
      sourceWidth = last - first || 1;
    }

    this.rect = clone(rect);
    const targetRect = clone(rect);
    targetRect.y = targetRect.y + targetRect.height / 2;

    const sourceRect = { x: first, y: 0, height: targetRect.height, width: sourceWidth };
    const worldMatrix = createWorldMatrix(sourceRect, targetRect, true);
    this.swimLane.setMatrix(worldMatrix);
    swimPoints.forEach((element: SwimPoint) => {
      const data = element.getData();
      const value = get(data, '0');
      if (isNum(value)) {
        // 对(value, 0)进行变换
        const newPoint = pointMultiplyMatrix({ x: value, y: 0 }, worldMatrix);
        element.setPosition(newPoint.x, newPoint.y);
      } else {
        element.setPosition(undefined, undefined);
      }
    });
  }
  // 处理鼠标mousedown
  public onMouseDown(x, y) {
    if (isInRect(this.rect, x, y)) {
      this.swimLane.onClick({ x, y });
    }
  }
}
