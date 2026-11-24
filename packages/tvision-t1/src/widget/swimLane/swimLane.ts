import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import SwimLaneGroup from './swimLaneGroup';
import { drawArc } from '../../utils/drawUtil';
import { get, isNum } from '../../utils/commonUtil';
import EventHandler from '../../event/EventHandler';
import SwimLaneManager from './swimLaneManager';
import SwimPoint from './SwimPoint';
import { matrixCompare, getInverseMatrix, Matrix, pointMultiplyMatrix } from '../../utils/matrixUtil';
import { distance } from '../../utils/vectorUtil';
import PrimitivePoint from '../../interface/PrimitivePoint';
/**
 * 泳道图series
 */
export default class SwimLane extends Pipeline implements ElementUI {
  public parent: SwimLaneGroup; // option里的每一个series 会被分成多个swimlane，swimlaneGroup包含多个swimlane
  public swimPoints: Array<SwimPoint> = []; // 泳道图的点
  public eventHandler: EventHandler;
  public swimLaneManager: SwimLaneManager;
  public labelStyle; // 泳道图label字体样式 {fontSize: 'xxx', fontWeight: 'xxx',....}
  public clickCallback; // 永道图点的鼠标左键回调
  public label; // 泳道图label, seriesName和labe是不同的，泳道图label会绘制在canvas上，seriesName则不会
  public pointRadius: 4;
  public setParent(parent) {
    if (parent instanceof SwimLaneGroup) {
      this.parent = parent;
    }
  }
  /**
   * 设置swimLane的label
   * @param label
   */
  public setLabel(label) {
    this.label = label;
  }
  public getLabel() {
    return this.label;
  }
  /**
   *
   * @param swimPoints 设置swimLane的swimPoints
   */
  public setSwimPoints(swimPoints) {
    this.swimPoints = swimPoints;
  }
  public getSwimPoints() {
    return this.swimPoints;
  }
  public setPointRadius(radius) {
    this.pointRadius = radius;
  }
  public getPointRadius() {
    return this.pointRadius;
  }
  /**
   * 设置swimPoint的click回调
   * @param callback
   */
  public setClickCallback(callback) {
    this.clickCallback = callback;
  }
  public getClickCallback() {
    return this.clickCallback;
  }
  public setLabelStyle(labelStyle) {
    this.labelStyle = labelStyle;
  }
  public getLabelStyle() {
    return this.labelStyle;
  }
  public setSwimLaneManage(swimLaneManager) {
    this.swimLaneManager = swimLaneManager;
  }
  public getParent() {
    return this.parent;
  }
  /**
   *
   * @param matrix 设置value的变换矩阵
   */
  public setMatrix(matrix) {
    if (!matrixCompare(this.matrix, matrix)) {
      this.matrix = matrix;
      if (matrix instanceof Matrix) {
        // 计算matrix的逆矩阵
        this.inverseMatrix = getInverseMatrix(matrix);
      } else {
        this.inverseMatrix = new Matrix();
      }
    }
  }
  /**
   * 获取最小、最大swimPoint
   */
  public getSwimPointRange() {
    const { swimPoints } = this;
    let first;
    let last;
    for (let i = 0; i < swimPoints.length; i++) {
      // 从头部开始找
      const swimPoint: SwimPoint = swimPoints[i];
      const value = swimPoint.getFromData('0');
      if (isNum(value)) {
        first = swimPoint;
        break;
      }
    }

    for (let i = swimPoints.length - 1; i >= 0; i--) {
      //  从尾部开始找
      const swimPoint: SwimPoint = swimPoints[i];
      const value = swimPoint.getFromData('0');
      if (isNum(value)) {
        last = swimPoint;
        break;
      }
    }
    return { first, last };
  }

  // 获取value的范围
  public getValueRange(swimLane: SwimLane) {
    let firstValue;
    let lastValue;
    const range = swimLane.getSwimPointRange();
    if (range.first instanceof SwimPoint) {
      firstValue = range.first.getFromData('0');
    }
    if (range.last instanceof SwimPoint) {
      lastValue = range.last.getFromData('0');
    }
    return { minValue: firstValue, maxValue: lastValue };
  }

  public getHover = function (x, y) {
    return this.getIntersect(x, y, (swimPoint) => {
      if (swimPoint instanceof SwimPoint) {
        const status = swimPoint.getFromData('2');
        return {
          seriesType: this.getSeriesType(),
          color: this.getStatusColor(status),
          axisValueLabel: swimPoint.getFromData('0'),
          value: swimPoint.getFromData('2'),
          seriesName: this.getName(),
          label: this.getLabel(),
          dataIndex: swimPoint.getIndex(),
          data: swimPoint.getData(),
        };
      }
    });
  };

  onClick = (pos: PrimitivePoint) => {
    this.getIntersect(pos?.x, pos.y, (swimPoint) => {
      if (swimPoint instanceof SwimPoint && typeof this.clickCallback === 'function') {
        this.clickCallback({
          data: swimPoint.getData(),
          dataIndex: swimPoint.getIndex(),
          seriesName: this.getName(),
          label: this.getLabel(),
          series: this,
        });
      }
    });
  };
  // 查找覆盖x，y的swimPoint
  public getIntersect(x, y, callback) {
    const compare = function (x, swimPoint) {
      // 比较大小的函数，x与未变换的值进行比较
      const sValue = swimPoint.getFromData('0');
      return x - sValue;
    };
    // 对鼠标坐标逆变换
    const point = pointMultiplyMatrix({ x, y }, this.inverseMatrix);
    let near: SwimPoint;
    // this.swimPoints已经经过排序
    if (this.swimPoints.length > 0) {
      if (compare(point.x, this.swimPoints[0]) < 0) {
        near = this.swimPoints[0];
      } else if (compare(point.x, this.swimPoints[this.swimPoints.length - 1]) > 0) {
        near = this.swimPoints[this.swimPoints.length - 1];
      } else {
        let start = 0;
        let end = this.swimPoints.length - 1;
        let old;
        let center = end;
        while (old != center) {
          // 折半查找
          old = center;
          center = Math.ceil((start + end) / 2);
          const r = compare(point.x, this.swimPoints[center]);
          if (r < 0) {
            end = center;
          } else {
            start = center;
          }
        }
        const startSwimPoint = this.swimPoints[start];
        const endSwimPoint = this.swimPoints[end];
        const startValue = startSwimPoint.getFromData('0');
        const endValue = endSwimPoint.getFromData('0');
        if ((startValue - point.x) * (startValue - point.x) > (endValue - point.x) * (endValue - point.x)) {
          near = this.swimPoints[end];
        } else {
          near = this.swimPoints[start];
        }
      }
      if (near instanceof SwimPoint) {
        const status = near.getFromData('2');
        if (this.getStatusVisible(status) == false) {
          return;
        }
        const dis = distance({ x, y }, { x: near.x, y: near.y });
        if (dis < near.radius) {
          if (typeof callback === 'function') {
            return callback(near);
          }
        }
      }
    }
  }
  /**
   * 获取与status对应的颜色
   * @param status
   */
  public getStatusColor(status) {
    const statusMap = this.swimLaneManager.getStatusMap() || {};
    const color = get(statusMap, [status, 'color'], 'black');
    return color;
  }

  /**
   * 对应status是否可见
   * @param status
   */
  public getStatusVisible(status) {
    let visible = this.swimLaneManager.statusIsVisible(status);
    visible = visible != false;
    return visible;
  }

  /**
   *
   * @param ctx
   * @param parent SwimLaneGroup
   */
  public draw(ctx, parent) {
    ctx = ctx;
    const colorMap = {};
    const visibleMap = {};
    if (parent instanceof SwimLaneGroup) {
      // 只有设置了parent才绘制，绘制方法由SwimLaneGroup进行调用
      for (let i = 0; i < this.swimPoints.length; i++) {
        const swimPoint: SwimPoint = this.swimPoints[i];
        if (swimPoint) {
          /*  let data = swimPoint.getData();
                     let status = get(data, ['2']); */
          const status = swimPoint.getFromData('2');
          let color = colorMap[status];
          let visible = visibleMap[status];
          if (!color) {
            color = this.getStatusColor(status);
            colorMap[status] = color;
          }
          if (visible == null && this.swimLaneManager) {
            visible = this.getStatusVisible(status);
            visible = visible != false;
          }
          if (visible !== false) {
            drawArc(ctx, swimPoint.x, swimPoint.y, swimPoint.getRadius(), color, color);
          }
        }
      }
    }
  }
}
