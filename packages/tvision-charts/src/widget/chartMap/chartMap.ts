import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import RotateTextRender, { RotateTextRenderLocalElement } from '../../render/rotateTextRender';
import { pointMultiplyMatrix, createWorldMatrixMap } from '../../utils/matrixUtil';
import { calculateRect, clipDrawRect, isIntersect, validateRect } from '../../utils/drawUtil';
import PointInfo from '../../interface/pointInfo';
import { assign, checkPoint, equal, getRectCenter, isFun, unionRect } from '../../utils/commonUtil';
import { Scatter } from './scatter';
import { Emphasis } from './emphasis';
import defaultsManager from '../../option/defaults';
import ChartMapManager from './chartMapManage';
import { CHART_MAP_VISUALMAP_INRANGE_END, CHART_MAP_VISUALMAP_INRANGE_START } from 'tvision-token';
import { projectRange } from '../../utils/mercatorProjection';

export default class ChartMap extends Pipeline implements ElementUI {
  static readonly type = 'map';
  static readonly defaultSerie = {
    itemStyle: {
      borderColor: '#fff',
    },
    emphasis: {
      itemStyle: {
        borderColor: '#fff',
        borderWidth: 2,
      },
    },
  };
  static readonly customs = {
    grid: { // FIXME: 地图目前要用到这个配置
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    legend: {
      show: false,
    },
    visualMap: {
      inRange: {
        // color: ['#f6efa6', '#d88273', '#bf444c'],
        color: [
          CHART_MAP_VISUALMAP_INRANGE_START,
          CHART_MAP_VISUALMAP_INRANGE_END,
        ],
      },
    },
  };
  // 触发属性变更事件
  public eventHandler;
  // 画布的宽度
  public width;
  // 画布的高度
  public height;
  public pipeEventHandler;
  public color;
  public selectedColor;
  public visualMapColor: string;
  public feature;
  public data;
  public coordinatesPointInfoList = [];
  // public coordinatesControlPointInfoList = [];
  public mapMatrix;
  public type;
  public showLabel;
  public itemStyle;
  public emphasis;
  public emphasisElement: Emphasis;
  public scatter: Scatter;
  public textRender: RotateTextRender;
  public colorArray: string[];
  public textRenderLocalElement: RotateTextRenderLocalElement;
  public links;
  public nodeDatas;
  private selected: Boolean;
  private mapType: string;
  private theme: string;
  private chartMapManager: ChartMapManager;
  public constructor(feature, data, eventHandler, extendParam) {
    super();
    this.eventHandler = eventHandler;
    this.feature = feature || [];
    this.data = data;
    this.type = extendParam.type;
    // this.setRectSection(extendParam.rectSectionForDraw);
    this.showLabel = extendParam.showLabel;
    // this.mapDataRange = {
    //   longitude: { min: extendParam.minLongitude, max: extendParam.maxLongitude },
    //   latitude: { min: extendParam.minLatitude, max: extendParam.maxLatitude },
    // };
    this.chartMapManager = extendParam.chartMapManager;
    // this.calculatePointInfo();
  }

  public setChartMapManager(manage) {
    this.chartMapManager = manage;
  }

  public getChartMapManager() {
    return this.chartMapManager;
  }

  public setColorArray(colorArray) {
    this.colorArray = colorArray;
  }

  public setLinks(links) {
    this.links = links;
  }

  public getLinks() {
    return this.links;
  }

  public setNodeDatas(dataItems) {
    this.nodeDatas = dataItems;
  }

  public getNodeDatas() {
    return this.nodeDatas;
  }

  public setMapType(mapType) {
    this.mapType = mapType;
  }

  public getMapType() {
    return this.mapType;
  }


  /**
   * 设置hover状态
   */
  public setSelected(flag: boolean) {
    this.selected = flag;
    this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this });
  }

  /**
   * 是否正hover在当前区域
   */
  public getSelected() {
    return this.selected;
  }

  public setItemStyle(itemStyle) {
    this.itemStyle = itemStyle;
  }

  public setEmphasis(emphasis) {
    this.emphasis = emphasis;
  }

  public setVisualMapColor(color) {
    this.visualMapColor = color;
  }

  public getVisualMapColor() {
    return this.visualMapColor;
  }

  public getMatrix() {
    return this.mapMatrix;
  }

  public clearCoordinatesData() {
    this.coordinatesPointInfoList = [];
  }

  // 结算需要绘制的点的坐标
  public calculatePointInfo() {
    this.clearCoordinatesData();
    this.scatter = null;
    this.textRenderLocalElement = null;
    // 1. 把整张地图的经纬度范围投影成平面矩形，作为变换矩阵的源
    const coordinates = this.feature?.geometry?.coordinates || [];
    const project = this.chartMapManager.getProjection();
    const source = projectRange(this.chartMapManager.getMapDataRange(), project);

    // 2. 创建对应的转换矩阵
    const target = this.chartMapManager.getRectForMap();
    if (!validateRect(source) || !validateRect(target)) {
      return;
    }
    this.mapMatrix = createWorldMatrixMap(source, target);
    // 3. 把经纬度转为为对应的坐标
    coordinates.forEach((coordinate, index) => {
      if (!this.coordinatesPointInfoList[index]) {
        this.coordinatesPointInfoList[index] = [];
      }
      // MultiPolygon 的 coordinate 是 polygon（多个环），只画外环；Polygon 的 coordinate 就是环本身
      const ring = this.type === 'MultiPolygon' ? coordinate[0] : coordinate;
      ring.forEach((position) => {
        const [x, y] = project(position[0], position[1]);
        const p = pointMultiplyMatrix(
          { x, y },
          this.mapMatrix,
        );
        // const pointInfo = new PointInfo(p);
        this.coordinatesPointInfoList[index].push(p);
      });
    });
    const rects = [];
    this.coordinatesPointInfoList.forEach((coordinatesPointInfo) => {
      const tempRect = calculateRect(coordinatesPointInfo);
      rects.push(tempRect);
    });
    let center;
    const rect = rects.reduce((rect1, rect2) => unionRect(rect1, rect2), {});
    if (validateRect(rect)) {
      center = getRectCenter(rect);
    }
    this.rect = rect;


    if (this.showLabel && checkPoint(center) && !equal(this.data?.name, null)) {
      this.textRender = new RotateTextRender(this.data?.name);
      this.textRender.setPaddingByArray([0]);
      this.textRender.calculateSize();
      this.textRender.setPosition(center?.x, center?.y, 'middle', 'middle');
      this.textRenderLocalElement = new RotateTextRenderLocalElement(this.textRender);
    }
    if (this.data?.id && center) {
      // fix me, chartMapConvertor.ts中也有new Scatter代码
      this.scatter = new Scatter();
      this.scatter.setId(this.data.id);
      this.scatter.setData(this.data);
      this.scatter.setAdditionData({ ...this.data });
      this.scatter.setAnimation(this.data.animation);
      this.scatter.setTooltipConfig(this.data.tooltip);
      this.scatter.setPosition(center.x, center.y);
      this.scatter.setColor(this.data.color);
      this.scatter.setOnClick(this.data.onClick);
      let symbolSize = null;
      if (isFun(this.data.symbolSize)) {
        symbolSize = this.data.symbolSize(this.data);
      } else {
        symbolSize = this.data.symbolSize;
      }
      this.scatter.setRadius(symbolSize);
    }
    if (this.emphasis) {
      if (!this.emphasisElement) {
        this.emphasisElement = new Emphasis();
      }

      const rects = [];
      this.coordinatesPointInfoList.forEach((coordinatesPointInfo) => {
        const tempRect = calculateRect(coordinatesPointInfo);
        rects.push(tempRect);
      });
      let center;
      const rect = rects.reduce((rect1, rect2) => unionRect(rect1, rect2), {});
      if (validateRect(rect)) {
        center = getRectCenter(rect);
      }
      const emphasisItemStyle = assign({}, this.emphasis.itemStyle);
      if (!emphasisItemStyle.areaColor) {
        emphasisItemStyle.areaColor = this.visualMapColor;
      }
      this.emphasisElement.setPosition(center.x, center.y);
      this.emphasisElement.setItemStyle(emphasisItemStyle);
      this.emphasisElement.setCoordinatesPointerInfoList(this.coordinatesPointInfoList);
    }
  }

  public isInPolygon(Point) {
    let oddNodes = false;
    this.coordinatesPointInfoList.forEach((pointInfoList) => {
      let i = 0;
      let j = pointInfoList.length - 1;
      const len = pointInfoList.length;
      for (; i < len; i++) {
        if (
          (pointInfoList[i].y < Point.y && pointInfoList[j].y >= Point.y)
          || (pointInfoList[j].y < Point.y && pointInfoList[i].y >= Point.y)
        ) {
          if (
            pointInfoList[i].x
              + ((Point.y - pointInfoList[i].y) / (pointInfoList[j].y - pointInfoList[i].y))
                * (pointInfoList[j].x - pointInfoList[i].x)
            < Point.x
          ) oddNodes = !oddNodes;
        }
        j = i;
      }
    });
    return oddNodes;
  }

  public setWidth(width, notFire = false) {
    const w = parseFloat(width);
    if (w !== this.width) {
      this.width = w;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'width', source: this });
      }
    }
  }

  public setHeight(height, notFire = false) {
    const h = parseFloat(height);
    if (h !== this.height) {
      this.height = h;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'height', source: this });
      }
    }
  }

  public setColor(color) {
    this.color = color;
  }

  public setTheme(theme) {
    this.theme = theme;
  }

  public getColor() {
    return this.color;
  }
  // 设置选中的颜色
  public setSelectedColor(color, notFire = false) {
    this.selectedColor = color;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this });
    }
  }

  public getSelectedColor() {
    return this.selectedColor;
  }

  // 地图区域的类型
  public setType(type) {
    this.type = type;
  }

  public getType() {
    return this.type;
  }

  public draw(ctx) {
    const DEFAULT_STROKE_COLOR = this.theme === 'dark' ? '#5E5E5E' : '#489ECF';
    const borderColor = this.itemStyle?.borderColor || DEFAULT_STROKE_COLOR;
    let areaColor = this.visualMapColor || this.itemStyle?.areaColor || this.color;
    // hover样式设置
    // 根据用户配置的emphasis来设置样式
    // 同时配置之前的selectColor时，优先使用 emphasis
    if (this.emphasis) {
      if (this.getSelected()) {
        const emphasisItemStyle = assign({}, this.emphasis.itemStyle);
        if (!emphasisItemStyle.areaColor) {
          emphasisItemStyle.areaColor = this.visualMapColor;
        }
        this.emphasisElement.setItemStyle(emphasisItemStyle);
        this.emphasisElement?.setVisible(true);
      } else {
        this.emphasisElement?.setVisible(false);
      }
    } else {
      if (this.getSelected()) {
        areaColor = this.selectedColor || areaColor;
      }
    }
    const windowRect = this.chartMapManager.getWindowRect();
    if (validateRect(this.rect) && validateRect(windowRect)) {
      if (!isIntersect(this.rect, windowRect)) {
        return;
      }
    }

    clipDrawRect(ctx, (ctx) => {
      this.coordinatesPointInfoList.forEach((coordinatesPointInfo) => {
        const pointInfoList = [];
        coordinatesPointInfo.forEach((point) => {
          const pointInfo = new PointInfo(point);
          pointInfoList.push(pointInfo);
        });
        pointInfoList.push(pointInfoList[0]);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pointInfoList[0].point.x, pointInfoList[0].point.y);
        for (let i = 1; i < pointInfoList.length; i++) {
          ctx.lineTo(pointInfoList[i].point.x, pointInfoList[i].point.y);
        }
        ctx.strokeStyle = borderColor;
        ctx.fillStyle = areaColor;
        ctx.stroke();
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    }, windowRect);
  }

  public drawAfter(ctx) {
    // 地图文字画在最上方
    this.drawTextRender(ctx);
  }

  getLabelLocalElement() {
    if (this.textRender instanceof RotateTextRender) {
      return new RotateTextRenderLocalElement(this.textRender);
    }
  }

  getTopLayerLocalEle() {
    return {
      scatter: this.scatter,
      emphasis: this.emphasisElement,
    };
  }

  private drawTextRender(ctx) {
    if (this.textRender instanceof RotateTextRender) {
      this.textRender.draw(ctx);
    }
  }
}

defaultsManager.register(ChartMap);
