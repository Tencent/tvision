import proj4 from 'proj4';
import { Convertor } from '../../interface/convertor';
import ChartMap from './chartMap';
import UserEvent from '../../event/userEvent';
import TooltipControl from '../../component/tooltip/TooltipControl';
import ClickEventControl from '../../event/ClickEventControl';
import TooltipHandler from './TooltipHandler';
import ClickHandler from './ClickHandler';
import { checkPoint, getByPath, isFun, isNum, quicklyFindInArray, quicklyForEach, simpleFilter } from '../../utils/commonUtil';
import { FlowLink, Scatter } from './scatter';
import PrimitivePoint from '../../interface/PrimitivePoint';
import { Emphasis } from './emphasis';
import { pointMultiplyMatrix } from '../../utils/matrixUtil';
import ChartMapManager from './chartMapManage';
import List from '../../utils/list';
import { ChartTypeEnum } from '../../utils/constant';
import BasicConvertor from '../../interface/basicConvertor';
import { ExtendParam } from '../../temp.interface';
import { ChartCore } from '../../chart-core';
import VisualMapManager from '../../component/visualMap/visualMapManager';
import VisualMap from '../../component/visualMap/visualMap';
import VisualMapForPieces from '../../component/visualMap/visualMapForPieces';
import VisualMapForDrag from '../../component/visualMap/visualMapForDrag';
import { computeSouthChinaSeaRect, SouthChinaSeaRender } from './SouthChinaSea';
import { validateRect } from '../../utils/drawUtil';
import { geoMercator } from '../../utils/mercatorProjection';
const { TCharts } = UserEvent;

export class ChartMapComponent extends BasicConvertor implements Convertor {
  chartMapManager: ChartMapManager;
  visualMapManager: VisualMapManager = new VisualMapManager();
  southChinaSeaRender: SouthChinaSeaRender;
  /**
   * 获取处理类型
   * @returns
   */
  getHandleType =() => ChartTypeEnum.map.valueOf();
  static getInstance() {
    return new ChartMapComponent();
  }

  afterUpdateOption(chart: ChartCore) {
    const chartMapManager = new ChartMapManager(chart.eventHandler, chart.dataContainer);
    const geo = chart.optionManager.getFromOption('geo');
    chartMapManager.setRoam(geo?.roam);
    chartMapManager.setScaleLimit(geo?.scaleLimit);
    chartMapManager.setMoveLimit(geo?.moveLimit);
    const series = chart.optionManager.getFromOption('series', []);
    const mapType = quicklyFindInArray(series, (ele) => {
      if (ele.mapType) {
        return ele.mapType;
      }
    });
    chartMapManager.init(mapType);
    this.chartMapManager = chartMapManager;

    this.initVisualMapManager(chart);

    chart.dependency.effect('ChartMapComponent_afterUpdateOption', () => {
      const showSouthChinaSea = chart.optionManager.getFromOption('showSouthChinaSea');
      let southChinaSeaRender: SouthChinaSeaRender;
      if (showSouthChinaSea) {
        southChinaSeaRender = new SouthChinaSeaRender(chart.optionManager);
        southChinaSeaRender.loadImageData();
        chart.topLayer.add(southChinaSeaRender);
        this.southChinaSeaRender = southChinaSeaRender;
      }

      return () => {
        chart.topLayer.remove(southChinaSeaRender);
      };
    });
  }

  public afterSizeChange(chart: ChartCore): void {
    const { width, height } = chart;
    this.visualMapManager.calculateLayout({ x: 0, y: 0, width, height });
    this.visualMapManager.dirtyItself();
  }

  transformChart(chart: ChartCore) {
    this.chartMapManager.initListener(chart.dependency);
    const rect = chart.mainRender.getRect();
    this.chartMapManager.updateSize(rect);
    const pipelines = chart.dataContainer.getPipelines();

    this.chartMapManager.handleMapCalculatePointInfo(pipelines);
    pipelines.forEach((pipeline) => {
      const color = this.visualMapManager?.calculateColor?.(pipeline.data?.value);
      pipeline.setVisualMapColor?.(color);
    });

    const seaRect = computeSouthChinaSeaRect(pipelines);
    if (this.southChinaSeaRender && validateRect(seaRect)) {
      this.southChinaSeaRender.setRect(seaRect);
      this.southChinaSeaRender.dirtyItself();
    }
  }
  /**
   * 创建图元
   * @param optionManager
   * @param seriesItem
   * @param eventHandler
   * @param extendParam
   * @returns
   */
  public createChart = (optionManager, seriesItem, eventHandler, extendParam: ExtendParam) => {
    const DEFAULT_COLOR = optionManager.isDarkTheme() ? '#2C2C2C' : '#E7F1FE';
    // 注册tooltip的监听
    TooltipControl.registerHandler('map', new TooltipHandler());
    ClickEventControl.registerHandler('map', new ClickHandler());
    const dataArray = seriesItem?.data || [];
    const nameMap = seriesItem?.nameMap || {};
    const showLabel = seriesItem?.label?.show;
    const itemStyle = seriesItem?.itemStyle;
    const emphasis = seriesItem?.emphasis;
    const defaultValue = seriesItem?.defaultValue;
    const keys = Object.keys(nameMap);
    const name2Alias = {};
    keys.forEach((key) => {
      name2Alias[nameMap[key]] = key;
    });
    const name2dataMap = {};
    dataArray.forEach((item) => {
      name2dataMap[name2Alias[item.name] || item.name] = item;
    });
    const chartMapMemory = TCharts.getChartMapMemory(seriesItem?.mapType);
    const  features  = getByPath(chartMapMemory, ['features'], []);
    const array: Array<ChartMap> = [];
    const nodeDatas = seriesItem?.nodes;

    if (features) {
      features.forEach((feature) => {
        const name = feature?.properties?.name;
        const type = feature?.geometry?.type;
        let data = name2dataMap[name];
        if (defaultValue !== undefined) {
          data = name2dataMap[name] || { ...(data || {}), name, value: defaultValue };
        }

        const chartMap = new ChartMap(feature, data, eventHandler, {
          ...extendParam,
          type,
          showLabel,
          optionManager,
          chartMapManager: this.chartMapManager,
        });
        // chartMap.setOptionManager(optionManager);

        // 设置名字
        chartMap.setName(seriesItem.name);
        // 设置link
        chartMap.setLinks(seriesItem.links);
        // 设置节点数据
        chartMap.setNodeDatas(nodeDatas);
        // 设置类型
        chartMap.setType(type);
        if (seriesItem.backgroundColor) {
          // 设置颜色
          chartMap.setColor(seriesItem.backgroundColor);
        } else {
          // 设置颜色
          chartMap.setColor(DEFAULT_COLOR);
        }
        chartMap.setItemStyle(itemStyle);
        // 设置选择颜色
        chartMap.setSelectedColor(optionManager.getFromOption('tooltip.selectColor', '#F4A460'), true);
        chartMap.setEmphasis(emphasis);
        chartMap.setMapType(seriesItem?.mapType);
        chartMap.setTheme(optionManager.getTheme());
        array.push(chartMap);
      });
    }

    return array;
  };
  /**
   * 创建图元的附属对象
   * @param param0
   * @returns
   */
  handleForCreateChart = ({ pipelines, visualMapManager }) => {
    let linkSettings;
    let nodeDatas;
    const wrapperTextRenders = [];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let scatters: Scatter[] = [];
    const emphases: Emphasis[] = [];
    // fix me
    let mapType;
    let chartMapManager: ChartMapManager ;
    quicklyForEach(pipelines, (pipe) => {
      if (pipe && pipe instanceof ChartMap) {
        const mapPipe: ChartMap = pipe;
        linkSettings = mapPipe.getLinks();
        nodeDatas = mapPipe.getNodeDatas();
        chartMapManager = mapPipe.getChartMapManager();
        if (mapPipe.getMapType()) {
          mapType = mapPipe.getMapType();
        }
        const wrapperText = mapPipe.getLabelLocalElement();
        if (wrapperText) {
          wrapperTextRenders.push(wrapperText);
        }
        const { scatter, emphasis } = mapPipe.getTopLayerLocalEle();
        if (scatter) {
          scatters.push(scatter);
        }
        if (emphasis) {
          emphases.push(emphasis);
        }
      }
    });
    const transformCrs = getTransformCrsFromMapJson(TCharts.getChartMapMemory(mapType));
    // 气泡必须和多边形用同一个投影，否则纬度越高偏移越大
    const project = chartMapManager?.getProjection?.() || geoMercator;

    const handlePosition = (ele, mapMatrix) => {
      if (!mapMatrix) {
        return;
      }
      let pos: PrimitivePoint;
      if (isNum(ele?.longitude) && isNum(ele.latitude) && mapMatrix) {
        let x = ele.longitude;
        let y = ele.latitude;
        if (transformCrs) {
          const xy = lonLatToXY(x, y, transformCrs);
          x = xy[0];
          y = -xy[1];
        } else {
          [x, y] = project(x, y);
        }
        pos = pointMultiplyMatrix({ x, y }, mapMatrix);
      } else if (checkPoint(ele)) {
        pos = { x: ele?.x, y: ele?.y };
      }
      return pos;
    };
    const pMatrix =  chartMapManager?.createMatrix?.();
    scatters = scatters.concat(simpleFilter(nodeDatas, (item) => {
      if (item) {
        const pos = handlePosition(item, pMatrix);
        if (checkPoint(pos)) {
          // fix me, chartMap.ts中也同样存在new Scatter代码
          const scatter = new Scatter();
          // 设置id
          scatter.setId(item.id);
          // 设置data
          scatter.setData(item);
          // 设置位置
          scatter.setPosition(pos.x, pos.y);
          // 设置颜色
          scatter.setColor(item?.color);
          // 设置文本
          scatter.setText(item.text);
          // 设置额外data
          scatter.setAdditionData({ ...item });
          // 设置是否显示动画
          scatter.setAnimation(item.animation);
          // 设置文本样式
          scatter.setTextStyle(item.textStyle);
          // 设置tooltip配置
          scatter.setTooltipConfig(item.tooltip);
          // 设置click回调
          scatter.setOnClick(item.onClick);
          if (visualMapManager && item?.value) {
            const visualMapColor = visualMapManager.calculateColor(item.value);
            scatter.setVisualMapColor(visualMapColor);
          }
          let symbolSize = 0;
          if (isFun(item.symbolSize)) {
            symbolSize = item.symbolSize(item);
          } else if (isNum(item.symbolSize)) {
            symbolSize = item.symbolSize;
          }
          scatter.setRadius(symbolSize);
          return scatter;
        }
      }
    }));

    const links = simpleFilter(linkSettings, (linkData) => {
      const scatterSource: Scatter = quicklyFindInArray(scatters, (scatter: Scatter) => {
        const id = scatter?.getId();
        if (id && id === linkData?.source) {
          return scatter;
        }
      });
      const scatterTarget: Scatter = quicklyFindInArray(scatters, (scatter: Scatter) => {
        const id = scatter?.getId();
        if (id && id === linkData?.target) {
          return scatter;
        }
      });
      if (scatterSource && scatterTarget) {
        return buildFLowLink(scatterSource, scatterTarget, linkData);
      }
    });
    if (chartMapManager) {
      chartMapManager.setScatterList(new List(scatters));
      chartMapManager.setMapRectChangeCallback(() => {
        const m = chartMapManager.createMatrix();
        scatters.forEach((scatter: Scatter) => {
          const pos = handlePosition(scatter.getAdditionData(), m);
          if (checkPoint(pos)) {
            scatter.setPosition(pos.x, pos.y);
            scatter.setNeedRecalculate(true);
            scatter.dirtyItself();
          }
        });
      });
    }
    return [...emphases, ...links, ...scatters, ...wrapperTextRenders];
  };
  /**
     * init visual map manager
     *
     * @memberof ChartMapComponent
     */
  private initVisualMapManager(chart: ChartCore) {
    chart.dependency.effect('ChartMapComponent_initVisualMapManager', () => {
      let listeners: Array<{ name: string; callback: Function}> = [];
      const visualMapParam = chart.optionManager.getFromOption('visualMap');
      let visualMapManager: VisualMapManager ;
      if (visualMapParam) {
        visualMapManager = new VisualMapManager();
        let visualMap: VisualMap;
        const pieces = getByPath(visualMapParam, ['pieces']);
        if (pieces instanceof Array) {
          visualMap = new VisualMapForPieces();
        } else {
          visualMap = new VisualMapForDrag();
        }
        visualMapManager.setVisualMap(visualMap);
        visualMap.setVisualMapParam(visualMapParam);
        const colorArray = this.getColorArrayFromVisualMap(chart);
        visualMapManager.setColorArray(colorArray);
        const visible = !!getByPath(visualMapParam, ['show'], true);
        visualMapManager.setVisible(visible);
        const min = getByPath(visualMapParam, ['min']);
        const max = getByPath(visualMapParam, ['max']);
        visualMapManager.setRange({ min, max });
        this.visualMapManager = visualMapManager;
        chart.barLayer.add(visualMapManager.visualMap);

        visualMapManager.onChange(() => {
          chart.dataContainer.getPipelines().forEach((pipeline) => {
            if (pipeline) {
              const color = this.visualMapManager?.calculateColor?.(pipeline.data?.value);
              pipeline.setVisualMapColor?.(color);
              chart.dataContainer.dirty(pipeline);
            }
          });
          quicklyForEach(chart.topLayer.list.data, (item) => {
            if (isFun(item.setVisualMapColor)) {
              const color = this.visualMapManager?.calculateColor?.(item.data?.value);
              item.setVisualMapColor?.(color);
            }
          });
        });

        listeners = [
          { name: 'mousedown', callback: visualMapManager.handleMouseDown },
          { name: 'mousemove', callback: visualMapManager.handleMouseMove },
          { name: 'mouseup', callback: visualMapManager.handleMouseUp },
          { name: 'mouseleave', callback: visualMapManager.handleMouseLeave },
        ];

        listeners.forEach((item) => {
          chart.eventHandler.registerListener(item.name, item.callback);
        });
      }

      return () => {
        if (visualMapManager) {
          chart.barLayer.remove(visualMapManager?.visualMap);
          visualMapManager.onChange(undefined);
        }
        listeners.forEach((item) => {
          chart.eventHandler.unRegisterListener(item.name, item.callback);
        });
      };
    });
  }

  /**
   * 获取颜色表
   *
   * @returns
   * @memberof ChartMapComponent
   */
  private getColorArrayFromVisualMap(chart: ChartCore) {
    const visualMap = chart.optionManager.getFromOption('visualMap', {});
    let colorArray = getByPath(visualMap, ['inRange', 'color']);
    if (colorArray?.length < 1) {
      colorArray = ['yellow', 'orangered'];
    }
    return colorArray;
  }
}

function buildFLowLink(source: Scatter, target: Scatter, linkData) {
  const link = new FlowLink();
  // 设置source端点
  link.setSourceNode(source);
  // 设置颜色
  link.setColor(linkData?.color);
  // 设置data
  link.setData(linkData);
  // 设置线宽
  link.setLineWidth(linkData?.linkWidth);
  // 设置是否展示动画
  link.setAnimation(linkData?.animation);
  // 设置tooltip配置
  link.setTooltipConfig(linkData?.tooltip);
  // 设置click回调
  link.setOnClick(linkData?.onClick);
  // 设置target端点
  link.setTagetNode(target);
  return link;
}

function getTransformCrsFromMapJson(mapJson) {
  const pathArray = ['hc-transform', 'default'];
  return getByPath(mapJson, pathArray);
}

function lonLatToXY(longitude, latitude, transform) {
  let lon = longitude;
  let lat = latitude;
  if (typeof lon === 'string') {
    lon = parseFloat(lon);
  }
  if (typeof lat === 'string') {
    lat = parseFloat(lat);
  }
  try {
    const projected = proj4(transform.crs, [lon, lat]);
    const cosAngle = transform.cosAngle || (transform.rotation && Math.cos(transform.rotation));
    const sinAngle = transform.sinAngle || (transform.rotation && Math.sin(transform.rotation));
    const rotated = transform.rotation
      ? [projected[0] * cosAngle + projected[1] * sinAngle, -projected[0] * sinAngle + projected[1] * cosAngle]
      : projected;
    const x = ((rotated[0] - (transform.xoffset || 0)) * (transform.scale || 1)
      + (transform.xpan || 0)) * (transform.jsonres || 1)
      + (transform.jsonmarginX || 0);
    const y = (((transform.yoffset || 0) - rotated[1]) * (transform.scale || 1)
      + (transform.ypan || 0)) * (transform.jsonres || 1)
      - (transform.jsonmarginY || 0);
    return [
      parseFloat(x),
      y,
    ];
  } catch (err) {
  }
  return [longitude, latitude];
}
