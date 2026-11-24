import DataContainer from '../../dataContainer';
import PrimitivePoint from '../../interface/PrimitivePoint';
import EventHandler, { getEventPosition } from '../../event/EventHandler';
import { vectorSub } from '../../utils/vectorUtil';
import ChartMap from './chartMap';
import { checkPoint, checkSize, convertPercent, convertToNum, equal, getByPath, getKeepScale, getPointFromRect, getRectCenter, isFun, isNum, isPercent, moveRectCenter, percentToFloat, quicklyForEach } from '../../utils/commonUtil';
import { calculatePosition, calculateRect, validateRect } from '../../utils/drawUtil';
import { createWorldMatrixMap, getScaleMatrix, getTranslateMatrix, matrixMultiply, pointMultiplyMatrix } from '../../utils/matrixUtil';
import { ValueRange } from '../../interface/ValueRange';
import Rect from '../../interface/Rect';
import { Scatter } from './scatter';
import List from '../../utils/list';
import { GeoOption } from '../../export/geo';
import { geoMercator, identityProjection, projectRange, Projection } from '../../utils/mercatorProjection';
import UserEvent from '../../event/userEvent';
import Pipeline from '../../interface/pipeline';
import { IdManager } from '../../utils/id-manager';
import { Dependency } from '../../utils/dependency';
const { TCharts } = UserEvent;

const defaultScaleSize = 100;
const SCALE = 'scale';
const MOVE = 'move';


interface MapExtendInfo {
  minLongitude: number;
  maxLongitude: number;
  minLatitude: number;
  maxLatitude: number;
};
export default class ChartMapManager extends IdManager {
  eventHandler: EventHandler;
  // 上个点击位置
  lastPos: PrimitivePoint;
  dataContainer: DataContainer;
  // 漫游配置
  private roam: string | boolean;
  private mapDataRange: { longitude: ValueRange; latitude: ValueRange };
  // canvas上的矩形范围
  private windowRect: Rect;
  // 地图的范围
  private rectForMap: Rect;
  // 保存有最初的尺寸
  private originRect: Rect;
  private scaleLimit: GeoOption['scaleLimit'];
  // 示例 {x: '60%', y: 0.2 }
  private moveLimit: GeoOption['moveLimit'];
  private scatterList: List<Scatter> = new List<Scatter>();
  private mapRectChangeCallback;
  private mapExtendInfo: MapExtendInfo;
  // 经纬度到平面的投影方式，由 init 根据地图数据的坐标类型选定
  private projection: Projection = geoMercator;
  constructor(eventHandler, dataContainer: DataContainer) {
    super();
    this.eventHandler = eventHandler;
    this.dataContainer = dataContainer;
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);
    this.onMouseWheel = this.onMouseWheel.bind(this);
    this.onMouseLeave = this.onMouseLeave.bind(this);
  }
  /**
   * 设置原始rect
   * @param rect
   */
  setOriginRect(rect) {
    this.originRect = rect;
  }
  /**
   * 设置缩放范围
   * @param limit
   */
  setScaleLimit(limit) {
    this.scaleLimit = limit;
  }
  /**
   * 设置移动范围
   * @param limit
   */
  setMoveLimit(limit) {
    this.moveLimit = limit;
  }
  /**
   * 设置data的范围
   * @param dataRange
   */
  setMapDataRange = (dataRange: { longitude: ValueRange; latitude: ValueRange }) => {
    this.mapDataRange = dataRange;
  };
  /**
   * 获取data的范围
   * @returns
   */
  getMapDataRange()  {
    return this.mapDataRange;
  }
  /**
   * 获取当前地图使用的投影。多边形、气泡、缩放矩阵必须共用同一个投影才能对齐。
   * @returns
   */
  getProjection(): Projection {
    return this.projection;
  }
  /**
   * 设置漫游配置
   * @param roam
   */
  setRoam(roam) {
    this.roam = roam;
  }
  /**
   * 获取漫游的配置
   * @returns
   */
  getRoam() {
    return this.roam;
  }
  /**
   * 设置气泡对象的列表
   * @param list
   */
  setScatterList(list) {
    this.scatterList = list;
  }
  /**
   * 获取气泡对象的列表
   * @returns
   */
  getScatterList() {
    return this.scatterList;
  }
  setMapRectChangeCallback(callback) {
    this.mapRectChangeCallback = callback;
  };
  /**
 * 设置canvas上绘制的rect范围
 * @param windowRect
 */
  setWindowRect(windowRect: Rect) {
    this.windowRect = windowRect;
  }

  getWindowRect() {
    return this.windowRect;
  }

  setRectForMap(rect: Rect) {
    this.rectForMap = rect;
  }

  getRectForMap() {
    return this.rectForMap;
  }

  setMapExtendInfo(mapExtendInfo: MapExtendInfo) {
    this.mapExtendInfo = mapExtendInfo;
  }

  public init(mapType) {
    const chartMapMemory = TCharts.getChartMapMemory(mapType);
    // 带 hc-transform 的地图数据里存的已经是投影后的平面坐标，再做一次墨卡托会二次形变
    const hasTransformCrs = !!getByPath(chartMapMemory, ['hc-transform', 'default']);
    this.projection = hasTransformCrs ? identityProjection : geoMercator;

    // const { features } = chartMapMemory;
    const features = getByPath(chartMapMemory, ['features'], []);
    const chartMapExtendInfo = {
      minLongitude: Infinity,
      maxLongitude: -Infinity,
      minLatitude: Infinity,
      maxLatitude: -Infinity,
    };
    const collect = (position) => {
      const [positionX, positionY] = position || [];
      if (!isNum(positionX) || !isNum(positionY)) {
        return;
      }
      chartMapExtendInfo.maxLongitude = Math.max(chartMapExtendInfo.maxLongitude, positionX);
      chartMapExtendInfo.minLongitude = Math.min(chartMapExtendInfo.minLongitude, positionX);
      chartMapExtendInfo.maxLatitude = Math.max(chartMapExtendInfo.maxLatitude, positionY);
      chartMapExtendInfo.minLatitude = Math.min(chartMapExtendInfo.minLatitude, positionY);
    };
    features?.forEach?.((feature) => {
      const coordinates = feature?.geometry?.coordinates || [];
      const type = feature?.geometry?.type;
      if (type === 'MultiPolygon') {
        // MultiPolygon 的每个 polygon 只取外环，内环（洞）不会超出外环范围
        coordinates?.forEach?.((coordinate) => quicklyForEach(coordinate?.[0], collect));
      } else if (type === 'Polygon') {
        coordinates?.forEach?.((coordinate) => quicklyForEach(coordinate, collect));
      }
    });
    if (chartMapExtendInfo.minLongitude > chartMapExtendInfo.maxLongitude) {
      // 没有采集到任何有效坐标，保持 mapExtendInfo 为空，updateSize 会直接跳过
      return;
    }
    this.setMapExtendInfo(chartMapExtendInfo);
  }

  public updateSize(rect: Rect) {
    const windowRect = rect;
    if (!this.mapExtendInfo) {
      return;
    }
    if (!validateRect(windowRect)) {
      return;
    }
    const mapDataRange = {
      longitude: { min: this.mapExtendInfo.minLongitude, max: this.mapExtendInfo.maxLongitude },
      latitude: { min: this.mapExtendInfo.minLatitude, max: this.mapExtendInfo.maxLatitude },
    };

    this.setMapDataRange(mapDataRange);
    this.setWindowRect(windowRect);
    const projectedRect = projectRange(mapDataRange, this.projection);
    if (!validateRect(projectedRect)) {
      return;
    }
    const mapSize = getKeepScale({
      width: projectedRect.width,
      height: projectedRect.height,
    }, windowRect);
    if (!checkSize(mapSize)) {
      return;
    }
    const leftTop = calculatePosition(
      windowRect,
      mapSize,
      { horizontal: 'middle', vertical: 'middle' },
      { horizontal: 'middle', vertical: 'middle' },
    );
    const targetRect = { x: leftTop.x, y: leftTop.y, width: mapSize.width, height: mapSize.height };
    this.setOriginRect({ ...targetRect });
    this.setRectForMap(targetRect);
  }

  handleMapCalculatePointInfo(pipelines: Pipeline[]) {
    quicklyForEach(pipelines, (item) => {
      if (item instanceof ChartMap) {
        item.calculatePointInfo();
      }
    });
  }

  /**
 * 重置状态
 */
  public initState() {
    this.lastPos = null;
  }
  /**
   * 初始化事件监听
   */
  public initListener(dependency: Dependency) {
    dependency.effect(`ChartMapManager_${this.getId()}_initListener`, () => {
      this.eventHandler.registerListener('mousedown', this.onMouseDown);
      this.eventHandler.registerListener('mousemove', this.onMouseMove);
      this.eventHandler.registerListener('mouseup', this.onMouseUp);
      this.eventHandler.registerListener('mousewheel', this.onMouseWheel);
      this.eventHandler.registerListener('mouseleave', this.onMouseLeave);

      return () => {
        this.clearLister();
      };
    }, [this.eventHandler]);
  }
  /**
   * 清空事件监听
   */
  public clearLister() {
    this.eventHandler.unRegisterListener('mousedown', this.onMouseDown);
    this.eventHandler.unRegisterListener('mousemove', this.onMouseMove);
    this.eventHandler.unRegisterListener('mouseup', this.onMouseUp);
    this.eventHandler.unRegisterListener('mousewheel', this.onMouseWheel);
  }
  /**
   * 处理mousedown
   * @param event
   * @returns
   */
  onMouseDown(event) {
    if (this.roam !== true && this.roam !== MOVE) {
      return;
    }
    this.lastPos = getEventPosition(event);
  }
  /**
   * 移动地图
   * @param newRectCenter
   * @returns
   */
  private tryLimitMove(newRectCenter) {
    let offsetX;
    let offsetY;
    if (validateRect(this.originRect) && this.moveLimit) {
      if (isPercent(this.moveLimit.horizontal)) {
        offsetX = Math.abs(convertPercent(this.originRect.width, this.moveLimit.horizontal));
      } else if (isNum(this.moveLimit.horizontal)) {
        offsetX = Math.abs(convertToNum(this.moveLimit.horizontal) * this.originRect.width);
      }
      if (isPercent(this.moveLimit.vertical)) {
        offsetY = Math.abs(convertPercent(this.originRect.height, this.moveLimit.vertical));
      } else if (isNum(this.moveLimit.vertical)) {
        offsetY = Math.abs(convertToNum(this.moveLimit.vertical) * this.originRect.height);
      }
    }
    const originRectCenter = getRectCenter(this.originRect);
    const center = { ...newRectCenter };
    if (checkPoint(originRectCenter) && checkPoint(newRectCenter)) {
      if (offsetX >= 0) {
        const xRange = { min: originRectCenter.x - offsetX, max: originRectCenter.x + offsetX };
        if (newRectCenter.x < xRange.min) {
          center.x = xRange.min;
        }
        if (center.x > xRange.max) {
          center.x = xRange.max;
        }
      }
      if (offsetY >= 0) {
        const xRange = { min: originRectCenter.y - offsetY, max: originRectCenter.y + offsetY };
        if (newRectCenter.y < xRange.min) {
          center.y = xRange.min;
        }
        if (center.y > xRange.max) {
          center.y = xRange.max;
        }
      }
    }
    return center;
  }
  /**
 * 计算缩放限制
 * @returns
 */
  private computeScaleLimit() {
    let min;
    let max;
    if (this.scaleLimit) {
      if (isPercent(this.scaleLimit.min)) {
        min = percentToFloat(this.scaleLimit?.min);
      } else {
        min = convertToNum(this.scaleLimit?.min);
      }
      if (isPercent(this.scaleLimit.max)) {
        max =  percentToFloat(this.scaleLimit?.max);
      } else {
        max = convertToNum(this.scaleLimit?.max);
      }
    }
    return { min, max };
  }
  /**
 * 地图缩放
 * @param scale
 * @returns
 */
  private tryLimitScale(scale: number): number {
    const range = this.computeScaleLimit();
    if (range.min > 0 && range.min < 1 && scale < range.min) {
      return range.min;
    }
    if (range.max > 1 && scale > range.max) {
      if (range.min > 0 && range.max > range.min) {
        return range.max;
      }
    }
    return scale;
  }
  /**
   * 处理鼠标滚轮
   * @param event
   * @returns
   */
  onMouseWheel(event) {
    if (this.roam !== true &&  this.roam !== SCALE) {
      return true;
    }
    event?.stopPropagation?.();
    event?.preventDefault?.();
    const pipes = this.dataContainer?.getPipelines() || [];
    const pos = getEventPosition(event);
    let delta = event.wheelDelta;
    if (isNum(delta) && delta !== 0) {
      if (delta < 0) {
        delta = -1;
      } else {
        delta = 1;
      }
    }

    if (checkPoint(pos)) {
      const rect = this.getRectForMap();
      if (validateRect(rect)) {
        const transInverse = getTranslateMatrix(-pos.x, - pos.y);
        const trans = getTranslateMatrix(pos.x, pos.y);
        const points = getPointFromRect(rect);
        let sizeAfterScale = defaultScaleSize * delta + rect.width;
        if (sizeAfterScale < 0) {
          sizeAfterScale = 1;
        }
        const nowScale = sizeAfterScale / this.originRect.width;
        let scale = sizeAfterScale / rect.width;
        if (nowScale !== this.tryLimitScale(nowScale)) {
          // 缩放超出配置范围
          scale = (this.tryLimitScale(nowScale) * this.originRect.width) / rect.width;
        }
        const scaleMatrix = getScaleMatrix(scale, scale);
        const m = matrixMultiply(transInverse, scaleMatrix, trans);
        const newRect = calculateRect(points.map(p => pointMultiplyMatrix(p, m)));
        this.setRectForMap(newRect);
      }
      pipes.forEach((pipe: ChartMap) => {
        if (pipe instanceof ChartMap) {
          pipe.calculatePointInfo();
        }
      });
    }
    this.dataContainer.bLayer.repaintAll();
    if (isFun(this.mapRectChangeCallback)) {
      this.mapRectChangeCallback();
    }
  }
  /**
   * 处理鼠标移动
   * @param event
   */
  onMouseMove(event) {
    if (this.lastPos) {
      const pos = getEventPosition(event);
      const offset = vectorSub(pos, this.lastPos);
      const pipes = this.dataContainer?.getPipelines() || [];
      const oldRect = { ...this.rectForMap };
      const newRect = { ...oldRect };

      newRect.x = oldRect.x + offset.x;
      newRect.y = oldRect.y + offset.y;
      const resultRect = newRect;
      const center = this.tryLimitMove(getRectCenter(newRect));
      if (checkPoint(center) && (!equal(center.x, resultRect.x) || !equal(center.y, newRect))) {
        // 移动超出配置的范围
        moveRectCenter(resultRect, center);
      }
      this.setRectForMap(resultRect);
      pipes.forEach((pipe: ChartMap) => {
        if (pipe instanceof ChartMap) {
          pipe.calculatePointInfo();
        }
      });
      this.dataContainer.bLayer.repaintAll();
      if (isFun(this.mapRectChangeCallback)) {
        this.mapRectChangeCallback();
      }
      this.lastPos = pos;
    }
  }
  /**
   * 处理mouseup
   */
  onMouseUp() {
    this.lastPos = null;
  }
  /**
 * 处理鼠标leave
 */
  onMouseLeave() {
    this.lastPos = null;
  }

  /**
   * 创建投影平面到画布的转换矩阵。传入的点必须先经过 {@link getProjection} 投影，
   * 否则会与多边形错位。
   * @returns
   */
  public createMatrix() {
    const source = projectRange(this.getMapDataRange(), this.projection);
    const target = this.getRectForMap();
    if (validateRect(source) && validateRect(target)) {
      return createWorldMatrixMap(source, target);
    }
  }
}
