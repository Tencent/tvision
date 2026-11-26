import { getPipelineInstance } from './view/pipelineFactory';
import Pipeline from './interface/pipeline';
import EventHandler from './event/EventHandler';
import {
  quicklyForEach,
  isNum,
  getRangeFromRangArray,
  quicklyFindInArray,
  addIfAbsent,
} from './utils/commonUtil';
import { Layer } from './view/Layer';
import { ValueRange } from './interface/ValueRange';
import { Convertor } from './interface/convertor';
import { ChartTypeEnum } from './utils/constant';

/**
 * 承载数据容器
 *
 * @export
 * @class DataContainer
 */
export default class DataContainer {
  //  所有的pipeline，全量刷新使用该缓存
  public pipelines: any[];
  public pipelinesMap: any = {};

  // 当前界面中可见的pipeline，不可见不需要刷新
  // public visibleList: String[];
  // 缓存需要刷新的pipeline的id
  // public dirtyList: String[];
  // public dirtyMap: any;
  public eventHandler: EventHandler;
  public valueRange: {};
  public clipRect;

  // 缓存其他可视化化对象
  public attachments: any[];
  public tLayer: Layer;
  public bLayer: Layer;
  public topLayerData: any[];
  public hoverData: any[];
  public constructor(eventHandler, bottomLayer: Layer, topLayer: Layer) {
    this.pipelines = [];
    // this.visibleList = [];
    // this.dirtyList = [];
    // this.dirtyMap = {};
    this.eventHandler = eventHandler;
    this.attachments = [];
    this.tLayer = topLayer;
    this.bLayer = bottomLayer;
    this.topLayerData = [];
    this.hoverData = [];
  }

  /**
   * 获取值范围
   *
   * @returns
   * @memberof DataContainer
   */
  public getValueRange() {
    return this.valueRange;
  }

  /**
   * 初始化pipelines
   *
   * @param {*} optionManager
   * @param {*} extendParam
   * @memberof DataContainer
   */
  public initPipelines(convertorMap: Record<string, Convertor>, optionManager, extendParam) {
    // 销毁旧的pipeline
    this.removeAll();
    this.setPipelines(getPipelineInstance(convertorMap, optionManager, this.eventHandler, extendParam));
  }

  /**
   * set pipelines
   *
   * @param {*} [pipelines=[]]
   * @memberof DataContainer
   */
  public setPipelines(pipelines = []) {
    // this.dirtyList = [];
    this.pipelinesMap = {};
    // this.dirtyMap = {};
    pipelines.forEach((pipeline) => {
      // this.dirty(pipeline);
      pipeline.setEventHandler(this.eventHandler);
    });
    this.pipelines = pipelines;
    this.layerDataFromPipelines(pipelines);
    this.getPipelines().forEach((pipeline) => {
      const id = pipeline.getId();
      this.pipelinesMap[id] = pipeline;
    });
  }

  /**
 * 删除节点和链路
 * @param elements
 */
  public moveElement(elements) {
    quicklyForEach(elements, (element) => {
      if (element) {
        this.removeFromPipelines(element);
        [this.tLayer, this.bLayer].forEach((layer) => {
          if (layer) {
            const hasFindInTop = layer.drawRectDataList.quicklyFind((item) => {
              if (item.element === element) {
                return true;
              }
            });
            if (hasFindInTop) {
              layer.addDirty(element);
            }
          }
        });
      }
    });
  }

  private removeFromPipelines(pipeline) {
    if (pipeline) {
      const id = pipeline.getId();
      delete this.pipelinesMap[id];
      const index = this.pipelines.findIndex(pipeline =>  pipeline.id === id);
      if (index >= 0) {
        this.pipelines.splice(index, 1);
      }
    }
  }

  public getPipelines() {
    return this.pipelines || [];
  }

  public getPipelineById(id) {
    return this.pipelinesMap[id];
  }
  public getAttachments() {
    return this.attachments || [];
  }
  public addAttachment(pipeline) {
    if (pipeline) {
      addIfAbsent(this.attachments, pipeline);
    }
  }

  public removeAttachment(pipeline) {
    if (pipeline) {
      const index = this.attachments.indexOf(pipeline);
      if (index >= 0) {
        this.attachments.splice(index, 1);
      }
    }
  }

  public clearAttachments() {
    this.attachments = [];
  }

  /**
   * 通过名称获取pipeline
   *
   * @param {*} name
   * @returns
   * @memberof DataContainer
   */
  public getPipelineByName(name) {
    const pipelines = this.getPipelines();
    for (let i = 0; i < pipelines.length; i++) {
      const pipeline = pipelines[i];
      if (pipeline && pipeline.getName() === name) {
        return pipeline;
      }
    }
  }

  /**
   * 添加pipeline
   *
   * @param {*} pipeline
   * @memberof DataContainer
   */
  public addPipeline(pipeline) {
    if (pipeline instanceof Pipeline) {
      const id = pipeline.getId();
      const index = quicklyFindInArray(this.pipelines, (item, index) => {
        if (item) {
          const oId = item?.getId();
          if (oId == id) {
            return index;
          }
        }
      });
      if (index >= 0) {
        this.pipelines[index] = pipeline;
      } else {
        this.pipelines.push(pipeline);
      }
      if (id !== null && id !== undefined) {
        this.pipelinesMap[id] = pipeline;
      }
    }
  }

  public dirty(pipeline) {
    const arr = [];
    if (this.tLayer) {
      arr.push(this.tLayer);
    }
    if (this.bLayer) {
      arr.push(this.bLayer);
    }
    if (pipeline instanceof Pipeline) {
      if (this.topLayerData.indexOf(pipeline) >= 0) {
        this.tLayer.addDirty?.(pipeline);
      } else if (this.pipelines.indexOf(pipeline) >= 0) {
        this.bLayer.addDirty?.(pipeline);
      }
    }
  }

  public dirtyAll() {
    this.layerDataFromPipelines(this.pipelines);
  }

  public removeAll() {
    this.pipelines = [];
    this.pipelinesMap = {};
    this.topLayerData = [];
  }

  // NOTE: 这个方法会改变数据间原有的顺序关系，折线图等已弃用
  // 拓扑图仍保留
  public sortPipeline() {
    const compare = function (pipeline1, pipeline2) {
      let z1 = pipeline1.getZIndex();
      let z2 = pipeline2.getZIndex();
      z1 = isNaN(z1) ? 0 : z1;
      z2 = isNaN(z2) ? 0 : z2;
      if (z1 < z2) {
        return -1;
      }
      if (z1 > z2) {
        return 1;
      }
      return 0;
    };
    const pipelines = this.pipelines;
    if (pipelines) {
      const copy = pipelines.concat();
      this.pipelines = copy.sort(compare);
      this.layerDataFromPipelines(this.pipelines);
    }
  }
  public isDirty() {
    // return this.dirtyList.length > 0;
    return this.bLayer.isDirty();
  }
  // public clearDirty() {
  //   this.dirtyList = [];
  //   this.dirtyMap = [];
  // }

  public getAreaValueRange(xIndex: any = 0, yIndex: any = 0, seriesDataStartIndex, seriesDataEndIndex) {
    let max;
    let min;
    this.getPipelines().forEach((chartLine) => {
      if (
        [ChartTypeEnum.line.valueOf(),
          ChartTypeEnum.bar.valueOf(),
        ].includes(chartLine.getSeriesType())
        && chartLine?.getYAxisIndex() == yIndex
        && chartLine?.getXAxisIndex() == xIndex
      ) {
        const range = chartLine?.getAreaValueRange(seriesDataStartIndex, seriesDataEndIndex);
        if (max === null) {
          max = range?.max;
        } else {
          if (range?.max > max) {
            max = range.max;
          }
        }

        if (min == null) {
          min = range?.min;
        } else {
          if (range?.min < min) {
            min = range.min;
          }
        }
      }
    });
    return { max, min };
  }

  /**
   * 通过Yindex获取chartline
   *
   * @param {number} [yIndex=0]
   * @returns
   * @memberof DataContainer
   */
  public getChartlineOrBarByYIndex(yIndex = 0) {
    const result: any = [];
    this.getPipelines().forEach((pipeline) => {
      if ([ChartTypeEnum.bar, ChartTypeEnum.line].includes(pipeline.getSeriesType())
        && pipeline.getYAxisIndex() == yIndex) {
        result.push(pipeline);
      }
    });
    return result;
  }

  /**
   * 通过YIndex获取区域图的值
   *
   * @param {*} [yIndex=0]
   * @param {*} seriesDataStartIndex
   * @param {*} seriesDataEndIndex
   * @returns
   * @memberof DataContainer
   */
  public getAreaValueRangeByYIndex(yIndex: any = 0, seriesDataStartIndex, seriesDataEndIndex) {
    const rangeArray: ValueRange[] = [];
    this.getPipelines().forEach((chartLine) => {
      const seriesType = chartLine.getSeriesType();
      if ([
        ChartTypeEnum.bar.valueOf(),
        ChartTypeEnum.line.valueOf(),
        ChartTypeEnum.heatMap.valueOf(),
        ChartTypeEnum.scatter.valueOf(),
      ].includes(seriesType)
        && chartLine.getYAxisIndex() == yIndex
        && chartLine.isVisible()
      ) {
        const range = chartLine.getAreaValueRange(seriesDataStartIndex, seriesDataEndIndex);
        rangeArray.push(range);
      }
    });
    const valueRange = getRangeFromRangArray(rangeArray);
    return { max: valueRange.max, min: valueRange.min, validate: isNum(valueRange.max) && isNum(valueRange.min) };
  }

  public getAreaValueRangeByXIndex(xIndex: any = 0, seriesDataStartIndex, seriesDataEndIndex) {
    let max;
    let min;
    this.getPipelines().forEach((chartLine) => {
      const seriesType = chartLine.getSeriesType();
      if ([
        ChartTypeEnum.bar.valueOf(),
        ChartTypeEnum.line.valueOf(),
        ChartTypeEnum.heatMap.valueOf(),
      ].includes(seriesType)
        && chartLine?.getXAxisIndex() == xIndex
        && chartLine.isVisible()
      ) {
        const range = chartLine.getAreaValueRange(seriesDataStartIndex, seriesDataEndIndex);
        if (max == null) {
          max = range?.max;
        } else {
          if (range?.max > max) {
            max = range.max;
          }
        }

        if (min == null) {
          min = range?.min;
        } else {
          if (range?.min < min) {
            min = range.min;
          }
        }
      }
    });
    return { max, min, validate: isNum(max) && isNum(min) };
  }

  /**
   * 收集某数值横轴上、以 [x, y] 数对供数的系列的 x 分量取值范围。
   * 未实现 getXValueRange 的 pipeline（折线/柱状等按类目索引定位的系列）会被跳过。
   *
   * @param xIndex 横轴索引
   * @returns
   * @memberof DataContainer
   */
  public getXComponentValueRange(xIndex: any = 0) {
    const rangeArray: ValueRange[] = [];
    this.getPipelines().forEach((pipeline: any) => {
      // 先做能力判定：并非所有 pipeline 都实现了 getXAxisIndex（如 HBar）
      if (typeof pipeline?.getXValueRange === 'function'
        && pipeline.getXAxisIndex?.() == xIndex
        && pipeline.isVisible()
      ) {
        const range = pipeline.getXValueRange();
        if (range) {
          rangeArray.push(range);
        }
      }
    });
    if (rangeArray.length === 0) {
      return { validate: false } as ValueRange;
    }
    const valueRange = getRangeFromRangArray(rangeArray);
    return { max: valueRange.max, min: valueRange.min, validate: isNum(valueRange.max) && isNum(valueRange.min) };
  }

  /**
   * 该横轴上是否存在以 x 分量定位的系列（散点图）
   * @param xIndex 横轴索引
   */
  public hasXComponentSeries(xIndex: any = 0) {
    return !!quicklyFindInArray(this.getPipelines(), (pipeline: any) => {
      // 先做能力判定：并非所有 pipeline 都实现了 getXAxisIndex（如 HBar）
      if (typeof pipeline?.getXValueRange === 'function' && pipeline.getXAxisIndex?.() == xIndex) {
        return true;
      }
    });
  }

  /**
   * 该轴组合上按类目索引定位的系列（如折线）的最大数据长度。
   *
   * 双数值轴下没有类目轴提供索引长度，这些系列会拿到空的索引区间，
   * 既不参与数值域计算也无法绘制。取最长的数据长度兜底，让它们按 0..n-1 落位。
   * 散点等自带 x 分量的系列不按索引定位，不参与统计。
   *
   * @param yIndex 纵轴索引
   * @param xIndex 横轴索引，不传则不按横轴过滤
   */
  public getMaxIndexedDataLength(yIndex: any = 0, xIndex?: any) {
    let max = 0;
    this.getPipelines().forEach((pipeline: any) => {
      // 先做能力判定：以数值分量定位的系列（散点）不参与，未提供数据数组的系列也无从统计
      if (typeof pipeline?.getXValueRange === 'function' || typeof pipeline?.getValueArray !== 'function') {
        return;
      }
      if (!pipeline.isVisible?.() || pipeline.getYAxisIndex?.() != yIndex) {
        return;
      }
      if (xIndex != null && pipeline.getXAxisIndex?.() != xIndex) {
        return;
      }
      const length = pipeline.getValueArray()?.length || 0;
      if (length > max) {
        max = length;
      }
    });
    return max;
  }

  /**
   * 消毁
   *
   * @memberof DataContainer
   */
  public destroy() {
    quicklyForEach(this.pipelines, (pipe: Pipeline) => {
      pipe.destroy();
    });
    this.pipelines = [];
    this.pipelinesMap = {};
    this.attachments = [];
    this.topLayerData = [];
  }

  private layerDataFromPipelines(pipelines) {
    quicklyForEach(pipelines, (pipe) => {
      this.bLayer.addDirtySilent(pipe);
    });
  }
}
