import UserEvent from './userEvent';
import { setCanvasSize, drawRect, getCtx } from '../utils/drawUtil';
import { uuid, getBrowserInfo, openImagInIE, dataURLToBlob, get, simpleFilter, quicklyForEach, cloneArray, quicklyFindInArray } from '../utils/commonUtil';
import { pointMultiplyMatrix } from '../utils/matrixUtil';
import { ChartTypeEnum, TopoElementType } from '../utils/constant';
import DataContainer from '../dataContainer';
import { HoverManager } from '../data-manage/selectedManager';
import Pipeline from '../interface/pipeline';
const { EVENT_IDS, Event, TCharts } = UserEvent;
interface DispatchActionParams {
  dataContainer: DataContainer;
  bottomCanvas: any;
  middleCanvas: any;
  height: number;
  width: number;
  network: any;
  // eslint-disable-next-line no-unused-vars
  handleHoverListener: (event, point) => void;
  modifyClickPointHandle: (point) => void;
}
/**
 * DispatchActionHandler
 */
export default class DispatchActionHandler {
  // 组id
  public clickGroupId = '';
  // 线的点击组id
  public lineClickGroupId = '';
  // 绘制组id
  public renderGroupId = '';
  // tooltip组id
  public tooltipGroupId = '';
  // toolitp的处理函数
  public tooltipHideHandle: Function;
  // tooltip显示的控制函数
  public tooltipShowHandle: Function;
  // 处理缩放的函数
  public dataZoomHandle: Function;
  public leaverHandle: Function;
  public selectchangeHandle: Function;

  public constructor() {
    this.clickGroupId = uuid();
    this.lineClickGroupId = uuid();
    this.renderGroupId = uuid();
    this.tooltipGroupId = uuid();
  }
  /**
   * 获取tooltip的处理函数
   */
  public getTooltipHideHandle() {
    return this.tooltipHideHandle;
  }
  /**
   * 处理缩放的处理函数
   * @returns
   */
  public getDataZoomHandle() {
    return this.dataZoomHandle;
  }
  /**
   * 获取控制tooltip可见的函数
   * @returns
   */
  public getTooltipShowHandle() {
    return this.tooltipShowHandle;
  }
  /**
   * 获取线的点击分组id
   * @returns
   */
  public getLineClickGroupId() {
    return this.lineClickGroupId;
  }
  /**
   * 获取点击的分组id
   * @returns
   */
  public getClickGroupId() {
    return this.clickGroupId;
  }
  /**
   * 获取渲染分组id
   * @returns
   */
  public getRenderGroupId() {
    return this.renderGroupId;
  }
  /**
   * 获取鼠标离开时的处理回调
   * @returns
   */
  public getLeaverHandle() {
    return this.leaverHandle;
  }

  private selectEvent(params, action, pipelines) {
    const { handleHoverListener, network } = params;
    const dataIndex = action?.dataIndex;
    // 选中柱状图的一个类别
    const selectedId = action.id;
    let pointY = get(pipelines, `0.pointInfoList.${dataIndex}.point.y`) || 0;
    let pointX = get(pipelines, `0.pointInfoList.${dataIndex}.point.x`) || 100;
    // 拓扑节点选中的逻辑
    if (selectedId) {
      pipelines.forEach((selectedObj) => {
        if (selectedObj.id === selectedId) {
          const location = selectedObj?.location;
          pointX = location?.x;
          pointY = location?.y;
          if (network) {
            const matrix =  network.scrollView.buildMatrix();
            const  canvasPosition = pointMultiplyMatrix(location, matrix);
            pointX = canvasPosition?.x;
            pointY = canvasPosition?.y;
          }
        }
      });
    }

    handleHoverListener?.(null, { x: pointX, y: pointY });
  }

  private changeThemeEvent(action, pipelines) {
    const theme = action?.theme;
    if (theme) {
      const { color } = theme;
      pipelines.forEach((pipeLine) => {
        // seriesName 支持数组， 或者字符串
        if (Array.isArray(action.seriesName)) {
          if (action.seriesName.includes(pipeLine.name) && color.length === action.seriesName.length) {
            action.seriesName.forEach((seriesName, index) => {
              if (pipeLine.name === seriesName) {
                pipeLine.setColor(color[index], false);
              }
            });
          }
        } else {
          if (pipeLine.name === action.seriesName) {
            pipeLine.setColor(color, false);
          }
        }
      });
    }
  }

  private saveAsImageEvent(params, pipelines, action) {
    const MIME_TYPE = 'image/png';
    let isDrawCoordinate;
    // 创建一个离线canvas用于导出图片
    const offlineCanvas = document.createElement('canvas');

    // 是否为拓扑图：network 存在 scrollView 即支持缩放/平移（对齐 v2 MR!395）
    const isTopo = params.network?.scrollView;
    let exportWidth = params.width;
    let exportHeight = params.height;
    let needTransform = false;

    if (isTopo) {
      // 取拓扑图的完整内容区域（世界坐标），而非当前可视 viewport，
      // 修复缩放后 saveAsImage 只导出可视区域、图片不完整的问题
      const innerViewRect = params.network.scrollView.getInnerViewRect();
      if (innerViewRect && innerViewRect.width > 0 && innerViewRect.height > 0) {
        // 加 padding，避免边缘内容被裁剪
        const padding = action.padding || 20;
        exportWidth = innerViewRect.width + padding * 2;
        exportHeight = innerViewRect.height + padding * 2;
        needTransform = true;
      }
    }

    setCanvasSize(offlineCanvas, exportWidth, exportHeight);
    const offlineCtx = getCtx(offlineCanvas);
    if (!offlineCtx) {
      return;
    }
    // 画一个背景矩形，解决window下查看图表不清晰的问题
    const bgColor = action.backgroundColor || '#FFFFFF';
    drawRect(offlineCtx, 0, 0, exportWidth, exportHeight, null, bgColor);

    if (isTopo && needTransform) {
      // topo：重绘所有网元到离线 canvas，通过平移把完整内容以 1:1 自然比例映射进来
      const innerViewRect = params.network.scrollView.getInnerViewRect();
      const padding = action.padding || 20;

      offlineCtx.save();
      // 平移使得 innerViewRect 左上角对应到 canvas 的 padding 位置
      offlineCtx.translate(padding - innerViewRect.x, padding - innerViewRect.y);

      quicklyForEach(pipelines, (pipeline) => {
        if (pipeline && typeof pipeline.draw === 'function') {
          pipeline.draw(offlineCtx);
        }
      });

      offlineCtx.restore();
    } else {
      // 非 topo：沿用原有的 drawImage 方式
      isDrawCoordinate = true;
      for (let j = 0; j < pipelines.length; j++) {
        const pipeline = pipelines[j];
        if (pipeline.getSeriesType() === ChartTypeEnum.HBar) {
          isDrawCoordinate = false;
          break;
        }
      }
      if (isDrawCoordinate) {
        offlineCtx.drawImage(params.bottomCanvas, 0, 0, params.width, params.height);
      }
      offlineCtx.drawImage(params.middleCanvas, 0, 0, params.width, params.height);
    }

    const imgURL = offlineCanvas.toDataURL(MIME_TYPE);

    const filename = action.fileName || 'fileName';

    // 如果用户传入了 onGetImage 回调，直接把 dataURL 交给用户，不走内置下载（对齐 v2 MR!410）。
    // 适用场景：iframe 嵌入、跨源限制、需要走 postMessage / 上传后端 / 自定义保存等。
    // 参数说明：
    //   imgURL   —— 图片 dataURL（可直接赋给 <img src> 或转 Blob 上传）
    //   filename —— 用户传入的 fileName（未含扩展名，扩展名可用 MIME_TYPE 推导）
    //   mimeType —— 'image/png'
    if (typeof action.onGetImage === 'function') {
      try {
        action.onGetImage(imgURL, filename, MIME_TYPE);
      } catch (err) {
        console.error('[saveAsImage] onGetImage callback error:', err);
      }
      return;
    }

    const dlLink = document.createElement('a');

    const browserName = getBrowserInfo();
    if (browserName && browserName.indexOf('IE') >= 0) {
      openImagInIE(imgURL);
    } else if (typeof (window.navigator as any).msSaveOrOpenBlob === 'function') {
      const blob = dataURLToBlob(imgURL);
      (window.navigator as any).msSaveOrOpenBlob(blob, `${filename}.${MIME_TYPE.split('/')[1]}`);
    } else {
      dlLink.href = imgURL;
      dlLink.download = filename;
      dlLink.dataset.downloadUrl = [MIME_TYPE, dlLink.download, dlLink.href].join(':');
      document.body.appendChild(dlLink);
      dlLink.click();
      document.body.removeChild(dlLink);
    }
  }
  // 向图表发送事件
  public dispatchAction = function (action: any, params: DispatchActionParams) {
    // type: "highlight"
    const pipelines = params.dataContainer.getPipelines();
    const { handleHoverListener, modifyClickPointHandle } = params;
    const dataIndex = action?.dataIndex;
    let pointY;
    let pointX;
    switch (action?.type) {
      case 'highlight':
        const handleHighlight = () => {
          // seriesName 支持数组， 或者字符串
          // 同一转成字符串数组
          let names = action?.seriesName instanceof Array ? action?.seriesName : [action?.seriesName];
          const hovers = cloneArray(action?.hovers);

          const dataContainer: DataContainer = params.dataContainer;
          names = simpleFilter(names, name => name);
          // 处理高亮
          const tempArray = cloneArray(pipelines);


          const nodes = [];
          const links = [];
          const others = [];
          // 收集命中的 flame 名字（对齐 v2 MR!349 feat(flame): 新增highlight功能）
          const flames: string[] = [];
          // 移动到顶部
          names.forEach((name) => {
            if (name) {
              quicklyFindInArray(tempArray, (ele, index) => {
                if (ele) {
                  const type = ele.getSeriesType();
                  // flame 走内部 rect 名称匹配，不依赖 pipeline 的 name；
                  // 不 return true / 不清除 tempArray[index]，允许同 name 继续匹配到 node/link
                  if (type === 'flame') {
                    const flame = ele.findOneRectByName?.(name);
                    if (flame) {
                      flames.push(name);
                    }
                    return false;
                  }
                  if (ele.name === name) {
                    if (type === TopoElementType.node) {
                      nodes.push(ele);
                    } else if (type === TopoElementType.link) {
                      links.push(ele);
                    } else {
                      others.push(ele);
                    }
                    tempArray[index] = null;
                    return true;
                  }
                }
              });
            }
          });

          const allSelected = others.concat(links).concat(nodes.reverse());

          if (names.length > 0) {
            quicklyForEach(tempArray, (item) => {
              item?.highlight?.(false, false);
            });

            // 对当前存在的 flame pipeline 触发高亮（对齐 v2 MR!349）
            if (flames.length > 0) {
              quicklyForEach(pipelines, (item) => {
                if (item?.getSeriesType?.() === 'flame') {
                  item.highlight?.(flames);
                }
              });
            }


            const  highlightManager = new HoverManager<Pipeline>();
            const olgHighlight = dataContainer.topLayerData;
            highlightManager.set(allSelected, olgHighlight);
            highlightManager.calculate();
            highlightManager.callLeave((item: any) => {
              item?.setLayer?.(dataContainer.bLayer);
              item?.highlight?.(false, true);
              dataContainer.bLayer.addDirty(item);
              dataContainer.tLayer.addDirty(item);
            });
            highlightManager.callHover((item: any) => {
              item?.setLayer?.(dataContainer.tLayer);
              item?.highlight?.(true, true);

              dataContainer.bLayer.addDirty(item);
              dataContainer.tLayer.addDirty(item);
            });


            dataContainer.topLayerData = allSelected;
            dataContainer.pipelines = simpleFilter(tempArray, item => item).concat(allSelected);
          } else {
            quicklyForEach(dataContainer.topLayerData, (item) => {
              item?.highlight?.(true, true);
              item?.setHover?.(false, true);
              dataContainer.bLayer.addDirty(item);
              dataContainer.tLayer.addDirty(item);
            });
            dataContainer.topLayerData = [];
          }
          const oldHoverData = dataContainer.hoverData;
          const hoverManager = new HoverManager<any>();
          hoverManager.set(hovers, oldHoverData);
          hoverManager.calculate();
          hoverManager.callLeave((item) => {
            item?.setHover?.(false, true);
            dataContainer.bLayer.addDirty(item);
            dataContainer.tLayer.addDirty(item);
          });
          hoverManager.callHover((item) => {
            item?.setHover?.(true, true);
            dataContainer.bLayer.addDirty(item);
            dataContainer.tLayer.addDirty(item);
          });
          dataContainer.hoverData = hoverManager.waitHover.concat(hoverManager.keep);
        };

        handleHighlight();
        break;
      case 'visible':
        pipelines.forEach((pipeLine) => {
          // seriesName 支持数组， 或者字符串
          if (Array.isArray(action.seriesName)) {
            pipeLine.setVisible?.(action.seriesName.includes(pipeLine.name));
          } else {
            pipeLine.setVisible?.(pipeLine.name == action.seriesName);
          }
        });
        break;
      case 'downplay':
        pipelines.forEach((pipeLine) => {
          pipeLine.downplay();
        });
        break;
      case 'changeTheme':
        this.changeThemeEvent(action, pipelines);
        break;
      case 'saveAsImage':
        this.saveAsImageEvent(params, pipelines, action);
        break;
      case 'select':
        this.selectEvent(params, action, pipelines);
        break;
      case 'unselect':
        // FIXME 待开发中
        handleHoverListener?.(null, { x: 100, y: -1 });
        break;
      case 'click.select':
        // 选中柱状图的一个类别
        pointY = get(pipelines, `0.pointInfoList.${dataIndex}.point.y`) || 0;
        pointX = get(pipelines, `0.pointInfoList.${dataIndex}.point.x`) || 100;
        modifyClickPointHandle?.({ x: pointX, y: pointY });
        break;
      case 'selectchanged':
        // click选中的效果
        pipelines.forEach((pipeLine) => {
          // seriesName 支持数组， 或者字符串
          if (action.fromAction === 'select') {
            if (Array.isArray(action.seriesName)) {
              pipeLine.setSelected?.(action.seriesName.includes(pipeLine.id));
            } else {
              pipeLine.setSelected?.(pipeLine.id == action.seriesName);
            }
          }
        });
        break;
      case 'reset':
        // 重置图表到初始视图（对齐 v2 MR!350，目前由 flame 实现；
        // 其他图表未实现 reset 时可选链短路，不受影响）
        pipelines.forEach((pipeLine) => {
          pipeLine.reset?.();
        });
        break;
      default:
        console.log('dispatchAction', action);
    }
  };
  // 监听图表的事件, 绑定事件处理函数。
  public on = function (eventName, query, handler) {
    if (eventName === 'click' && query === 'xAxis.category') {
      //  该事件只有该图表本身关注，所以设置一个随机的clickGroupId
      this.off(eventName, handler);
      TCharts.connect(this.clickGroupId);
      Event.listen(EVENT_IDS.click, handler, this.clickGroupId);
    } else if (eventName === 'click' && (query === 'line' || query === 'bar' || query === 'map' || query === 'pie' || query === 'flame')) {
      //  该事件只有该图表本身关注，所以设置一个随机的clickGroupId
      this.off(eventName, handler);
      TCharts.connect(this.lineClickGroupId);
      Event.listen(EVENT_IDS.lineClick, handler, this.lineClickGroupId);
    } else if (eventName === 'tooltipShow' && query === 'xAxis.category') {
      this.tooltipShowHandle = handler;
    } else if (eventName === 'tooltipHide' && query === 'xAxis.category') {
      this.tooltipHideHandle = handler;
    } else if (eventName === 'mouseLeaver' && query === 'line') {
      this.leaverHandle = handler;
    } else if (eventName === 'leaveChart') {
      this.off(eventName, handler);
      TCharts.connect(this.tooltipGroupId);
      Event.listen(EVENT_IDS.leaveChart, handler, this.tooltipGroupId);
    } else if (eventName === 'didMount') {
      this.off(eventName, handler);
      TCharts.connect(this.renderGroupId);
      Event.listen(EVENT_IDS.didMount, handler, this.renderGroupId);
    } else if (eventName === 'dataZoom') {
      this.dataZoomHandle = handler;
    } else if (eventName === 'dbClick') {
      Event.listen(EVENT_IDS.dbClick, handler, this.lineClickGroupId);
    } else if (eventName === 'selectchanged') {
      this.selectchangeHandle = handler;
    }
  };
  // 解绑事件处理 (eventName: string, handler?: Function)
  public off = function (eventName, handler) {
    if (eventName === 'click') {
      Event.remove(EVENT_IDS.click, handler);
    } else if (eventName === 'tooltipShow') {
      Event.remove(EVENT_IDS.tooltipShow, handler);
    } else if (eventName === 'tooltipHide') {
      Event.remove(EVENT_IDS.tooltipHide, handler);
    } else if (eventName === 'didMount') {
      Event.remove(EVENT_IDS.didMount, handler);
    } else if (eventName === 'leaveChart') {
      Event.remove(EVENT_IDS.leaveChart, handler);
    } else if (eventName === 'dataZoom') {
      this.dataZoomHandle = null;
    } else if (eventName === 'mouseLeave') {
      this.mouseLeave = null;
    } else if (eventName === 'dbClick') {
      Event.remove(EVENT_IDS.dbClick, handler);
    }
  };
}
