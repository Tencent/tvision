/* eslint-disable no-prototype-builtins */
import Pipeline from '../../interface/pipeline';
import { isNum, convertToNum, checkIfPointInLine, get, calculateAxisLine, checkPoint } from '../../utils/commonUtil';
import { pointMultiplyMatrix } from '../../utils/matrixUtil';
import { calculateRect, isInRect } from '../../utils/drawUtil';
import PointInfo from '../../interface/pointInfo';
import { RadarManager } from './radarManager';
import defaultsManager from '../../option/defaults';
import {
  AXIS_GRID_COLOR,
  CHART_RADAR_LINE_WIDTH,
  LABEL_COLOR,
  LABEL_FONT_SIZE,
  LABEL_LINEHEIGHT,
} from 'tvision-token';
import { getDefaultLightTooltipFormatter } from '../../component/tooltip/tooltipFormatter';
import { distance } from '../../utils/vectorUtil';

export class ChartRadar extends Pipeline {
  static readonly type = 'radar';
  static readonly defaultSerie = {
  };
  static readonly customs = {
    radar: {
      singleDimension: false, // 新增属性 false-默认 true-仅展示当前维度多雷达图数据
      radius: '64%',
      name: {
        textStyle: {
          // 文本样式
          color: LABEL_COLOR,
          fontSize: LABEL_FONT_SIZE,
          lineHeight: LABEL_LINEHEIGHT,
        },
      },
      splitLine: {
        // 绕圆的线样式
        lineStyle: {
          width: 1,
          color: AXIS_GRID_COLOR,
        },
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: ['#ffffff', '#f8f8f8'],
        },
      },
      axisLine: {
        lineStyle: {
          color: AXIS_GRID_COLOR,
        },
      },
      /**
       * 雷达图线条样式控制
       */
      lineStyle: {
        width: CHART_RADAR_LINE_WIDTH,
      },
      areaStyle: {
        opacity: 0.8,
      },
    },
    tooltip: {
      formatter(params) {
        const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'radar') || [];
        if (!legalSeries.length) return '';
        let header = legalSeries[0].marker;
        header += (legalSeries[0].name || legalSeries[0].seriesName || `series${legalSeries[0].seriesIndex}`);
        return getDefaultLightTooltipFormatter({
          header,
          list: legalSeries.map(param => [
            param.label,
            param.value,
          ]),
        });
      },
    },
  };
  /** 用户传入的数据 */
  public data;
  /** 当前数据在数据系列的索引值 */
  public dataIndex: number;
  public valueArray;
  // 每条射线的点的变换矩阵
  public matrixArray;
  public closeLine: any; // hover到的雷达上每个点的坐标组成的数组
  public needCalculate = true;
  public lineWidth = 1;
  // 跟颜色有关
  public radarIndex = 0;
  public isNeedRefresh = true;
  public areaStyle: any = {};
  public radarManager: RadarManager;
  public rect;
  public constructor(radarManager: RadarManager, eventHandler) {
    super();
    this.radarManager = radarManager;
    this.eventHandler = eventHandler;
  }
  /**
   * 获取维度类型
   * @returns dimensionType 维度类型
   */
  public getDimensionType() {
    const dimensionType = this.radarManager.maps[0]?.radarPram?.singleDimension;
    return dimensionType;
  }
  public setData(data) {
    this.data = data;
  }
  public getData() {
    return this.data;
  }
  public setDataIndex(dataIndex) {
    this.dataIndex = dataIndex;
  }
  public getDataIndex() {
    return this.dataIndex;
  }
  public setValues(valueArray, notFire = false) {
    this.valueArray = valueArray;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'valueArray', source: this });
    }
    this.needCalculate = true;
    this.isNeedRefresh = true;
  }
  public setValueMatrixArray(matrixArray, notFire = false) {
    this.matrixArray = matrixArray;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'matrixArray', source: this });
    }
    this.needCalculate = true;
  }
  public calculate() {
    this.closeLine = [];
    if (this.matrixArray instanceof Array) {
      for (let i = 0; i < this.matrixArray.length; i++) {
        // 连接射线上的点，构成绕圆心的线条
        const matrix = this.matrixArray[i];
        let v = this.valueArray[i];
        if (isNum(v)) {
          v = parseFloat(v);
          const point = { x: v, y: 0 };
          this.closeLine.push(pointMultiplyMatrix(point, matrix));
        } else {
          this.closeLine.push(null);
        }
      }
      // 计算包围矩形
      this.rect = calculateRect(this.closeLine);
    }
    this.needCalculate = false;
  }
  /**
   * 获取所占矩形区域
   * @returns
   */
  public getRect() {
    return this.rect;
  }
  /**
   * 判断是否要刷新
   * @returns
   */
  public needRefresh() {
    return this.isNeedRefresh;
  }
  public refresh() {
    this.isNeedRefresh = true;
  }
  /**
   * 设置线宽
   * @returns
   */
  public getLineWidth() {
    return this.lineWidth;
  }
  public setColor(color, notFire = false) {
    this.color = color;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this });
    }
  }
  /**
   * 设置线宽
   * @param width
   * @param notFire
   */
  public setLineWidth(width, notFire = false) {
    if (isNum(width) && this.lineWidth != width) {
      this.lineWidth = parseInt(width, 10) || 1;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'lineWidth', source: this });
      }
    }
  }
  // 设置线条的索引，用来计算线条的颜色
  public setRadarIndex(radarIndex) {
    this.radarIndex = radarIndex;
  }
  public getRadarIndex() {
    return this.radarIndex;
  }
  public setAreaStyle(areaStyle, notFire = false) {
    if (areaStyle) {
      let isDirty = false;
      if (areaStyle?.hasOwnProperty?.('color') && areaStyle.color != this.areaStyle.color) {
        this.areaStyle.color = areaStyle.color;
        isDirty = true;
      }
      if (areaStyle?.hasOwnProperty?.('borderColor') && areaStyle.borderColor != this.areaStyle.borderColor) {
        this.areaStyle.borderColor = areaStyle.borderColor;
        isDirty = true;
      }

      if (areaStyle.opacity != this.areaStyle.opacity && isNum(areaStyle.opacity)) {
        this.areaStyle.opacity = convertToNum(areaStyle.opacity);
        isDirty = true;
      }

      if (areaStyle.shadowBlur != this.areaStyle.shadowBlur && isNum(areaStyle.shadowBlur)) {
        this.areaStyle.shadowBlur = convertToNum(areaStyle.shadowBlur);
        isDirty = true;
      }

      if (areaStyle.shadowOffsetX != this.areaStyle.shadowOffsetX && isNum(areaStyle.shadowOffsetX)) {
        this.areaStyle.shadowOffsetX = convertToNum(areaStyle.shadowOffsetX);
        isDirty = true;
      }

      if (areaStyle.shadowOffsetY != this.areaStyle.shadowOffsetY && isNum(areaStyle.shadowOffsetY)) {
        this.areaStyle.shadowOffsetY = convertToNum(areaStyle.shadowOffsetY);
        isDirty = true;
      }

      if (isDirty && !notFire) {
        // 触发重绘
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'areaStyle', source: this });
      }
    }
  }
  public getPointInfo = function (x, y) {
    const isSingleDimension = this.getDimensionType();
    if (this.isVisible() && isInRect(this.rect, x, y)) {
      const valueArray = this.valueArray;
      const mouseToPointDisArray = []; // 记录当前hover的点到每个端点的距离
      for (let i = 0; i <= this.closeLine.length; i++) { // 遍历雷达的边需要闭环，故条件为 <= length
        const point = this.closeLine[i % this.closeLine.length]; // mod避免越界
        if (isSingleDimension) {
          if (checkPoint(point)) {
            // 记录鼠标到达各点的距离数组
            mouseToPointDisArray.push(distance({ x, y }, point));
            // 单维度状态下展示tooltip信息判断逻辑 该展示哪个点的信息
            if (mouseToPointDisArray.length === this.closeLine.length) {
              const minDistance = Math.min(...mouseToPointDisArray);
              const minDistanceIndex = mouseToPointDisArray.indexOf(minDistance);
              const pointInfo = new PointInfo({ ...this.closeLine[minDistanceIndex] });
              pointInfo.setIndex(minDistanceIndex);
              pointInfo.setYValue(valueArray[minDistanceIndex]);
              return pointInfo;
            }
          }
        } else {
          const pointInLineIndex = checkIfPointInLine(x, y, this.closeLine);
          if (pointInLineIndex > -1) {
            const pointInfo = new PointInfo(this.closeLine[pointInLineIndex]);
            pointInfo.setYValue(valueArray[pointInLineIndex]);
            return pointInfo;
          }
        }
      }
    }
  };
  public getAxisInfo = function (x, y) {
    const radarIndex = this.getRadarIndex();
    const radar = this.radarManager.getRadar(radarIndex);
    if (this.isVisible() && isInRect(radar.getRect(), x, y)) {
      const axisLen = radar.axises.length;
      for (let i = 0; i < axisLen; i++) {
        const linePoints = radar.axises[i];
        const pointInLineIndex = checkIfPointInLine(x, y, linePoints);
        if (pointInLineIndex > -1) {
          const indicator = get(radar.radarPram, 'indicator', []);
          const axisText = calculateAxisLine(indicator[i].max, linePoints.length - 1);
          return {
            axis: i,
            axisPoints: axisText.map((item, index) => {
              const angle = i * 360 / axisLen;
              return {
                textContent: item,
                textRotate: angle === 180 ? 0 : Math.PI / 180 * angle,
                ...linePoints[index],
              };
            }),
          };
        }
      }
    }
  }
  public draw(ctx) {
    if (this.needCalculate) {
      this.calculate();
    }
    if (this.closeLine instanceof Array && this.closeLine.length > 0) {
      const lineWidth = this.getLineWidth();
      if (this.areaStyle.color != null) {
        ctx.save();
        this.buildLinePath(ctx);
        if (this.areaStyle.opacity != null) {
          ctx.globalAlpha = this.areaStyle.opacity;
        }
        if (this.areaStyle.color != null) {
          ctx.fillStyle = this.areaStyle.color;
        }

        if (this.areaStyle.shadowColor != null) {
          ctx.shadowColor = this.areaStyle.shadowColor;
          if (this.areaStyle.shadowBlur != null) {
            ctx.shadowBlur = this.areaStyle.shadowBlur;
          }
          if (this.areaStyle.shadowOffsetX != null) {
            ctx.shadowOffsetX = this.areaStyle.shadowOffsetX;
          }
          if (this.areaStyle.shadowOffsetY != null) {
            ctx.shadowOffsetY = this.areaStyle.shadowOffsetY;
          }
        }
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      const borderColor = this.areaStyle.borderColor || this.getColor();
      this.buildLinePath(ctx);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
      ctx.restore();
    }
  }
  /**
   * 构建线条路径
   * @param ctx
   */
  public buildLinePath(ctx) {
    ctx.beginPath();
    let i = 0;
    let start: any = null;
    for (; i < this.closeLine.length; i++) {
      const point = this.closeLine[i];
      if (point) {
        ctx.moveTo(point.x, point.y);
        start = point;
        break;
      }
    }

    for (; i < this.closeLine.length; i++) {
      const point = this.closeLine[i];
      if (point) {
        ctx.lineTo(point.x, point.y);
      }
    }
    if (start) {
      ctx.lineTo(start.x, start.y);
    }

    ctx.closePath();
  }
  public destroy(): void {
    this.radarManager.unregisterColor(this.radarIndex, this.getId());
  }
}

defaultsManager.register(ChartRadar);

