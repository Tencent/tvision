import defaultsManager from '../../option/defaults';
import AbstractAxis from '../../coordinate/AbstractAxis';
import Pipeline from '../../interface/pipeline';
import PointInfo from '../../interface/pointInfo';
import { ValueRange } from '../../interface/ValueRange';
import { OptionManager } from '../../option/optionManager';
import {
  checkPoint,
  convertToNum,
  get,
  getByPath,
  getRangeFromRangArray,
  getValueRangeFromArray,
  isNum,
  quicklyForEach,
  setByPath,
} from '../../utils/commonUtil';
import {
  calculateRect,
  drawRect,
  drawText,
  fillRoundRect,
  isInRect,
  rectMinusPaddings,
  validateRect,
} from '../../utils/drawUtil';
import { createWorldMatrix, pointMultiplyMatrix } from '../../utils/matrixUtil';
import { convertHexToRgb, getW3RelativeLuminance } from '../../utils/colorUtil';
import Rect from '../../interface/Rect';
import {
  CHART_FONT_FAMILY,
  LABEL_COLOR,
  TOOLTIP_ITEM_MARGIN_VERTICAL,
  TOOLTIP_TEXT_COLOR,
  TOOLTIP_TEXT_FONT_SIZE,
  TOOLTIP_TEXT_MARGIN,
  TOOLTIP_TITLE_FONT_SIZE,
  TOOLTIP_TITLE_MARGIN,
} from 'tvision-token';
import { LABEL_COLOR as LABEL_COLOR_DARK } from 'tvision-token/esm/dark';

const X_BUCKETS = 20;
const Y_BUCKETS = 10;

interface HeatMapData {
  /** 当前数据色块基于坐标系原点的索引 */
  dataIndex: number;
  /** 当前数据色块的颜色 */
  fillColor: string;
  /** 色块标签配置 */
  label: {
    formatters: {
      hover(params: any): string;
      normal(params: any): string;
    };
    show: boolean;
  };
  /** 当前数据色块关联的数据点 */
  list: PointInfo[];
  /** 当前色块的位置信息 */
  rect: Rect;
  /** 当前数据y轴区间值 */
  values: number[];
  /** 当前色块在x轴的索引 */
  xIndex: number;
  /** 当前色块在y轴的索引 */
  yIndex: number;
}


export default class ChartHeatMap extends Pipeline {
  static readonly type = 'heatmap';
  static readonly defaultSerie = {};
  static readonly customs = {
    tooltip: {
      formatter(params) {
        const fontColor = TOOLTIP_TEXT_COLOR;
        const fontFamily = CHART_FONT_FAMILY;

        // tooltip 中一行 系列 的数据
        const buildTR = (
          label = '',
          value = '',
          marker = '',
          index = -1,
        ) => `
          <tr style="font-size:${TOOLTIP_TEXT_FONT_SIZE}px;line-height:1;color:${TOOLTIP_TEXT_COLOR};vertical-align:bottom;">
            <td style="${index > 0 ? `padding-top:${TOOLTIP_ITEM_MARGIN_VERTICAL}px` : ''}">
              ${marker || ''}<span style="vertical-align:middle;">${label}</span>
            </td>
            <td>
              <span style="padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>
            </td>
          </tr>
        `;

        // tooltip 的头部描述
        const buildTipHeader = (title: string) => (title ? `
        <tr style="color:${fontColor};font-weight:600;line-height:1;font-size:${TOOLTIP_TITLE_FONT_SIZE}px;">
          <td colspan="2" style="padding-bottom:${TOOLTIP_TITLE_MARGIN}px">
            <span>${title}</span>
          </td>
        </tr>
      ` : '');

        // tooltip 主要内容
        const getTipContent = () => {
          const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'heatMap') || [];
          let header = '';
          let content = '';
          if (!legalSeries.length) return '';
          if (legalSeries.length === 1) {
            const [param] = legalSeries;
            header = buildTipHeader(param.name);
            content = buildTR(param.data.buckets.join('~'), param.value, param.marker);
          }
          return `${header}${content}`;
        };
        const tip = getTipContent();
        return tip && `
          <table style="font-family:${fontFamily};border-collapse:collapse;">
            <tbody>
              ${tip}
            </tbody>
          </table>
        `;
      },
    },
  };

  public valueRange: ValueRange;
  public series: Array<{ data: Array<any> }>;
  public startIndex;
  public endIndex;
  public needCalculate = false;
  public dataMap: {
    [x: number]: {
      [y: number]: HeatMapData
    }
  };
  public cellWidth = 0;
  public cellHeight = 0;
  public optionManager: OptionManager;
  public maxCount;
  public minCount;
  public lowColor = '#ff00ff';
  public highColor = 'red';
  public hoverXIndex;
  public hoverYIndex;
  public isSupportClip = false;
  public chart;
  public setValueRange(valueRange) {
    this.valueRange = valueRange;
  }
  public getValueRange() {
    return this.valueRange;
  }
  public setOptionManager(optionManager) {
    this.optionManager = optionManager;
  }

  public setChart(chart) {
    this.chart = chart;
  }

  private getCoordinateInner() {
    return this.chart?.coordinateControl?.coordinate;
  }

  public setItemHover(xIndex, yIndex, notFire = false) {
    if (xIndex != this.hoverXIndex || yIndex != this.hoverYIndex) {
      const oldXIndex = this.hoverXIndex;
      const oldYIndex = this.hoverYIndex;
      this.hoverXIndex = xIndex;
      this.hoverYIndex = yIndex;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({
          type: 'hoverIndex',
          source: this,
          oldValue: { xIndex: oldXIndex, yIndex: oldYIndex },
          newValue: { xIndex, yIndex },
        });
      }
    }
  }

  public setSeries(series: Array<{ data: Array<any>, type: string }>) {
    this.series = series.filter(({ type }) => type === 'heatMap');
    const valueR: Array<ValueRange> = [];
    quicklyForEach(this.series, (seriesItem: { data: Array<any> }, index) => {
      valueR[index] = getValueRangeFromArray(get(seriesItem, 'data'));
    });
    this.setValueRange(getRangeFromRangArray(valueR));
  }

  public getYAxisIndex() {
    return 0;
  }
  public getXAxisIndex() {
    return 0;
  }
  public setIndexRange(startIndex, endIndex, notFire = false) {
    // 设置显示索引范围
    if (this.startIndex != startIndex || this.endIndex != endIndex) {
      this.needCalculate = true;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'IndexRange', source: this });
      }
    }
    this.startIndex = startIndex;
    this.endIndex = endIndex;
  }

  public createZoomOutMatrix(min, max, count) {
    const yBuckets = this.optionManager.getFromOption('yBuckets', Y_BUCKETS);
    const length = this.endIndex - this.startIndex;
    const source = { x: 0, y: min, width: length, height: max - min };
    const target = { x: 0, y: 0, width: count, height: yBuckets };
    const matrix = createWorldMatrix(source, target, false);
    return matrix;
  }

  public calculatePointInfo() {
    const xBuckets = this.optionManager.getFromOption('xBuckets', X_BUCKETS);
    const yBuckets = this.optionManager.getFromOption('yBuckets', Y_BUCKETS);
    const paddings = this.optionManager.getFromOption('bucketsPaddings', {});
    const paddingTop = isNum(paddings.paddingTop) ? convertToNum(paddings.paddingTop) : 0;
    const paddingLeft = isNum(paddings.paddingLeft) ? convertToNum(paddings.paddingLeft) : 0;
    const paddingRight = isNum(paddings.paddingRight) ? convertToNum(paddings.paddingRight) : 0;
    const paddingBottom = isNum(paddings.paddingBottom) ? convertToNum(paddings.paddingBottom) : 0;

    let length = this.endIndex - this.startIndex + 1;
    if (length == 0) {
      length = 1;
    }
    let xUnit = length / xBuckets;
    let count = xBuckets;
    if (xUnit < 1) {
      count = length;
      xUnit = 1;
    }

    this.dataMap = {};

    const yAxisIndex = this.getYAxisIndex();
    const xAxisIndex = this.getXAxisIndex();
    const coordinate = this.getCoordinateInner();
    const horizontalAxis = coordinate.getHorizontalAxisByIndex(xAxisIndex);
    const verticalAxis = coordinate.getVerticalAxisByIndex(yAxisIndex);
    if (!verticalAxis || !horizontalAxis) {
      return;
    }

    const valueAxis = horizontalAxis.isValueAxis() ? horizontalAxis : verticalAxis;
    const categoryAxis = horizontalAxis.isValueAxis() ? verticalAxis : horizontalAxis;
    const scaleInfo = valueAxis.getScaleInfo();
    const min = scaleInfo.minSupport;
    const max = scaleInfo.maxSupport;

    const axisData = categoryAxis.getFromAxisParam('data', []);
    const source = { x: 0, y: min, width: length, height: max - min };
    const target = { x: 0, y: 0, width: count, height: yBuckets };
    const zoomOutMatrix = createWorldMatrix(source, target, false);
    const nTarget = { x: 0, y: 0, width: xUnit * count, height: yBuckets };
    const nMatrix = createWorldMatrix(target, nTarget, false);

    quicklyForEach(this.series, (seriesItem) => {
      const data = get(seriesItem, 'data');
      const end = this.endIndex + 1;
      for (let i = this.startIndex; i < end && i < data.length && axisData.length; i++) {
        const value = data[i];
        const p = pointMultiplyMatrix({ x: i - this.startIndex, y: value }, zoomOutMatrix);

        const xIndex = Math.floor(p.x);
        const yIndex = Math.floor(p.y * 0.99);
        let item = getByPath(this.dataMap, [xIndex, yIndex]);
        if (!item) {
          item = {
            dataIndex: yIndex * xBuckets + xIndex,
          };
          setByPath(this.dataMap, [xIndex, yIndex], item);
        }
        const listPath = ['list'];
        const rectPath = ['rect'];
        let list = getByPath(item, listPath);
        if (!(list instanceof Array)) {
          list = [];
          setByPath(item, listPath, list);
        }

        const pointInfo = new PointInfo(null);
        pointInfo.setIndex(i);
        pointInfo.setYValue(value);
        pointInfo.setValue(value);
        pointInfo.setXValue(axisData[i]);
        pointInfo.setAdditionalDataByKey('xIndex', xIndex);
        pointInfo.setAdditionalDataByKey('yIndex', yIndex);
        list.push(pointInfo);

        const rect = getByPath(item, rectPath);
        if (!rect) {
          const nIndex = pointMultiplyMatrix({ x: xIndex, y: yIndex }, nMatrix);
          const newXIndex = nIndex.x;
          const newYIndex = nIndex.y;
          const nIndexNext = pointMultiplyMatrix({ x: xIndex + 1, y: yIndex + 1 }, nMatrix);

          let newXIndexNext = nIndexNext.x;
          const newYIndexNext = nIndexNext.y;
          if (newXIndexNext > length - 1) {
            newXIndexNext = length - 1;
          }
          const valueScale = (max - min) / yBuckets;
          const p1 = pointMultiplyMatrix({ x: newXIndex, y: min + valueScale * newYIndex }, this.matrix);
          const p2 = pointMultiplyMatrix({ x: newXIndexNext, y: min + valueScale * newYIndexNext }, this.matrix);
          if (length === 1) {
            const coordinateRect = coordinate.getCoordinateRect();
            p1.x = coordinateRect.x;
            p2.x = coordinateRect.x + coordinateRect.width;
          }
          const rect = calculateRect([p1, p2]);
          const newRect = rectMinusPaddings(rect, { paddingTop, paddingRight, paddingBottom, paddingLeft });
          if (newRect.width < 0) {
            newRect.width = 0;
          }
          if (newRect.height < 0) {
            newRect.height = 0;
          }
          setByPath(item, rectPath, newRect);
        }

        // 获取label相关信息
        setByPath(item, 'label', seriesItem.label);
      }
    });

    let minCount;
    let maxCount;
    for (const xIndex in this.dataMap) {
      const map = this.dataMap[xIndex];
      for (const yIndex in map) {
        const item = getByPath(this.dataMap, [xIndex, yIndex]);
        const len = getByPath(item, ['list', 'length']);
        setByPath(item, 'yIndex', convertToNum(yIndex));
        setByPath(item, 'xIndex', convertToNum(xIndex));

        const yIn = convertToNum(yIndex);
        const startValue = min + (yIn * (max - min)) / yBuckets;
        const endValue = min + ((yIn + 1) * (max - min)) / yBuckets;
        setByPath(item, 'values', [startValue, endValue]);
        if (isNum(len)) {
          if (!isNum(minCount) || minCount > len) {
            minCount = len;
          }
          if (!isNum(maxCount) || maxCount < len) {
            maxCount = len;
          }
        }
      }
    }

    this.maxCount = maxCount;
    this.minCount = minCount;
    this.generateFillColor();
    this.needCalculate = false;
  }

  public generateFillColor() {
    for (const xIndex in this.dataMap) {
      const map = this.dataMap[xIndex];
      for (const yIndex in map) {
        const lenPath = [xIndex, yIndex, 'list', 'length'];
        const colorPath = [xIndex, yIndex, 'fillColor'];
        const len = getByPath(this.dataMap, lenPath);
        let fillColor;
        if (isNum(len)) {
          let percent = 1;
          if (this.minCount != this.maxCount) {
            percent = (len - this.minCount) / (this.maxCount - this.minCount);
          }
          fillColor = getBucketsColor(percent);
        }
        setByPath(this.dataMap, colorPath, fillColor);
      }
    }
  }

  public getAreaValueRange() {
    return this.getValueRange();
  }

  public draw(ctx) {
    const drawItem = (item) => {
      if (!item) {
        return;
      }
      const path = ['rect'];
      const colorPath = ['fillColor'];
      const rect = getByPath(item, path);
      const fillColor = getByPath(item, colorPath);
      if (validateRect(rect)) {
        const validRect = this.getCoordinateRect();
        const radius = this.optionManager.getFromOption('bucketsRadius', 0);
        fillRoundRect(ctx, rect.x, rect.y, rect.width, rect.height, radius, fillColor, validRect);
      }
    };
    const drawLabel = (item) => {
      const label = getByPath(item, 'label');
      const rect = getByPath(item, 'rect');
      const fillColor = getByPath(item, 'fillColor');
      // TODO: 目前仅实现最基础的label展示，支持show/color配置
      if (label === true || label?.show) {
        const count = getByPath(item, ['list', 'length']);
        const color = getByPath(true, 'color', 'inherit');
        const colorWithInherit =          color === 'inherit'
          ? /* auto default color */ getW3RelativeLuminance(convertHexToRgb(fillColor)) > 0.5
            ? LABEL_COLOR
            : LABEL_COLOR_DARK
          : color;
        drawText(ctx, count, rect.x + rect.width / 2, rect.y + rect.height / 2, colorWithInherit, '12px sans-serif', 'center', 'middle');
      }
    };
    for (const xIndex in this.dataMap) {
      const map = this.dataMap[xIndex];
      if (map) {
        for (const yIndex in map) {
          if (!(xIndex == this.hoverXIndex && yIndex == this.hoverYIndex)) {
            const item = getByPath(this.dataMap, [xIndex, yIndex]);
            drawItem(item);
            drawLabel(item);
          }
        }
      }
    }
    if (this.hoverYIndex >= 0 && this.hoverXIndex >= 0) {
      const item = getByPath(this.dataMap, [this.hoverXIndex, this.hoverYIndex]);
      if (item) {
        const path = ['rect'];
        const colorPath = ['fillColor'];
        const rect = getByPath(item, path);
        const fillColor = getByPath(item, colorPath);
        let strokeStyle;
        if (!fillColor) {
          strokeStyle = 'black';
        }
        if (validateRect(rect)) {
          drawRect(ctx, rect.x, rect.y, rect.width, rect.height, strokeStyle, fillColor, null, {
            shadowColor: 'black',
            shadowBlur: 10,
          });
          drawLabel(item);
        }
      }
    }
  }

  public getHeatMapItemByPosition(x, y) {
    const coordinate = this.getCoordinateInner();
    const coordinateRect = coordinate.getCoordinateRect();
    if (!validateRect(coordinateRect) || !isInRect(coordinateRect, x, y)) {
      return;
    }
    // getHover的代码和calculatePointInfo的代码要优化
    const p = pointMultiplyMatrix({ x, y }, this.inverseMatrix);
    const yAxisIndex = this.getYAxisIndex();
    const xAxisIndex = this.getXAxisIndex();
    const verticalAxis: AbstractAxis = coordinate.getVerticalAxisByIndex(yAxisIndex);
    const horizontalAxis: AbstractAxis = coordinate.getHorizontalAxisByIndex(xAxisIndex);
    const valueAxis = verticalAxis.isValueAxis() ? verticalAxis : horizontalAxis;
    const scaleInfo = valueAxis.getScaleInfo();
    const min = scaleInfo.minSupport;
    const max = scaleInfo.maxSupport;
    let length = this.endIndex - this.startIndex + 1;

    const xBuckets = this.optionManager.getFromOption('xBuckets', X_BUCKETS);
    const yBuckets = this.optionManager.getFromOption('yBuckets', Y_BUCKETS);
    if (length == 0) {
      length = 1;
    }
    const xUnit = length / xBuckets;
    let count = xBuckets;
    if (xUnit < 1) {
      count = length;
    }

    if (checkPoint(p)) {
      const index = Math.floor(p.x);
      const value = p.y;
      const source = { x: 0, y: min, width: length, height: max - min };
      const target = { x: 0, y: 0, width: count, height: yBuckets };
      const matrix = createWorldMatrix(source, target, false);
      const indexPoint = pointMultiplyMatrix({ x: index, y: value }, matrix);
      const xIndex = Math.floor(indexPoint.x);
      const yIndex = Math.floor(indexPoint.y);
      let obj = getByPath(this.dataMap, [xIndex, yIndex]);
      let rect = getByPath(obj, ['rect']);
      if (length == 1) {
        // for(let xInd in this.dataMap) {
        obj = getByPath(this.dataMap, [0, yIndex]);
        rect = getByPath(obj, ['rect']);
        // }
      }
      if (validateRect(rect) && isInRect(rect, x, y)) {
        return obj;
      }
    }
  }

  public getHover = (x, y) => {
    // let horizontal: HorizontalAxis = coordinate.getHorizontalAxisByIndex(0);
    const yAxisIndex = this.getYAxisIndex();
    const xAxisIndex = this.getXAxisIndex();
    const coordinate = this.getCoordinateInner();
    const verticalAxis: AbstractAxis = coordinate.getVerticalAxisByIndex(yAxisIndex);
    const horizontalAxis: AbstractAxis = coordinate.getHorizontalAxisByIndex(xAxisIndex);
    const categoryAxis: AbstractAxis = horizontalAxis.isValueAxis() != true ? horizontalAxis : verticalAxis;
    const axisData = categoryAxis.getFromAxisParam('data');
    const item = this.getHeatMapItemByPosition(x, y);
    const length = this.endIndex - this.startIndex + 1;
    const xBuckets = this.optionManager.getFromOption('xBuckets', X_BUCKETS);
    const xUnit = length / xBuckets;
    let count = xBuckets;
    if (xUnit < 1) {
      count = length;
    }
    if (item) {
      const { values } = item;
      const items: Array<any> = [];
      const ind = Math.floor((item.xIndex * length) / count) + this.startIndex;
      items.push({ buckets: values, count: getByPath(item, ['list', 'length'], 0) });
      const axisValue = getByPath(axisData, [ind]);
      const result = {
        seriesType: 'heatMap',
        items,
        axisValue,
        axisValueLabel: axisValue,
        color: item.fillColor,
        dataIndex: item.dataIndex,
      };
      return result;
    }
  };
  public setHover(isHover, param: any = {}) {
    const { x, y } = param;
    if (isHover) {
      const item = this.getHeatMapItemByPosition(x, y);
      if (item) {
        const { xIndex } = item;
        const { yIndex } = item;
        this.setItemHover(xIndex, yIndex);
      } else {
        this.setItemHover(undefined, undefined);
      }
    } else {
      this.setItemHover(undefined, undefined);
    }
  }
  public supportClip(isSupport) {
    this.isSupportClip = isSupport;
  }
  public getCoordinateRect() {
    if (!this.isSupportClip) {
      return null;
    }
    return this.getCoordinateInner()?.getCoordinateRect();
  }
}

defaultsManager.register(ChartHeatMap);

// function getNumbersFromColor(str: string) {
//     if (/^#[0-9a-zA-Z]{6}/.test(str)) {
//         let array = [str.substr(1, 2), str.substr(3, 2), str.substr(5, 2)];
//         let values = array.map((ff) => {
//             return (getNumberFromOneHex(ff[0]) as number) * 16 + (getNumberFromOneHex(ff[1]) as number);
//         });
//         return values;
//     }
// }

// function getGradientsColor(start, end, percent = 1) {
//     if (!isNum(percent)) {
//         percent = 1;
//     }
//     percent = convertToNum(percent);
//     if (percent > 1) {
//         percent = 1;
//     } else if (percent < 0) {
//         percent = 0;
//     }
//     start = getHexColor(start);
//     end = getHexColor(end);
//     if (start && end) {
//         let startValues = getNumbersFromColor(start);
//         let endValues = getNumbersFromColor(end);
//         if (startValues && endValues) {
//             let result = new Array(3);
//             for (let i = 0; i < 3; i++) {
//                 result[i] = Math.ceil(startValues[i] + (endValues[i] - startValues[i]) * percent);
//             }
//             let gradientsColor = '#' + result.map((value) => {
//                 let text = value.toString(16);
//                 if (text.length === 1) {
//                     text = '0' + text;
//                 }
//                 return text;
//             }).join('');
//             return gradientsColor;
//         }

//     }
// }

function getBucketsColor(percent = 1) {
  let G6 = [
    '#FFEAE0',
    '#FFD4C2',
    '#FFBFA3',
    '#FFAA84',
    '#FFAA84',
    '#FF7F47',
    '#E6653E',
    '#CC4B35',
    '#B0352C',
    '#942528',
  ];
  G6 = G6.reverse();
  let index = 0;
  index = Math.round(percent * 10);
  index = index > 9 ? 9 : index;
  return G6[index];
}

