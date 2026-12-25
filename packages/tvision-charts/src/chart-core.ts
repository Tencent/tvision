import { cancelFrame, requestFrame } from './utils/trigger';
import { OptionManager } from './option/optionManager';
import {
  isInRect,
  setCanvasSize,
  mergeRect,
  validateRect,
  clearShadowContainer,
  getCtx,
  clearRect,
  rectMinusPaddings,
  addEventListenerWrapper,
  removeEventListenerWrapper,
  clipDrawRect,
  getPaddingFromArray,
  drawArc,
  drawText,
  fillRoundRect,
  drawRect,
  setDomVisible,
} from './utils/drawUtil';
import ProgressBar from './component/dataZoom/progressBar';
import EventHandler, { getEventPosition } from './event/EventHandler';
import Tooltip, { createTooltipContainer, TooltipData } from './component/tooltip/tooltip';
import { dispatchHBarScrollEvent } from './widget/chartHBar/hbarScrollDispatcher';
import DataContainer from './dataContainer';
import { Legend } from './component/legend/Legend';
import BtnNode from './widget/chartLine/BtnNode';
import { detectVisualMapHoverBold, clearAllVisualMapHoverBold } from './widget/chartLine/TooltipHandler';
import {
  applySeriesFocus as chartLineApplySeriesFocus,
  detectSeriesFocusHover as chartLineDetectSeriesFocusHover,
  hasSeriesEmphasisFocus as chartLineHasSeriesEmphasisFocus,
} from './widget/chartLine/FocusHandler';
import ChartBar from './widget/chartBar/chartBar';
import Animation from './animation/animation';
import PropertyChangeHandler from './event/propertyChangeHandler';
import { ChartPie } from './widget/chartPie/chartPie';
import Pipeline from './interface/pipeline';
import { FontProperty } from './utils/FontProperty';
import ChartPieGroup from './widget/chartPie/chartPieGroup';
import { ChartOption } from './export/options';
import {
  uuid,
  convertPercent,
  assign,
  get,
  quicklyForEach,
  setByPath,
  getByPath,
  checkPoint,
  addIfAbsent,
  isNum,
  equal,
  quicklyFindInArray,
  isFun,
  removeDom,
  convertToNum,
  cloneArray,
  simpleFilter,
} from './utils/commonUtil';
import CoordinateControl from './coordinate/coordinateControl';
import ViewClip from './view/viewClip';
import BGImageControl from './view/bgImageControl';
import { RadarManager, RadarManagerLocalItem } from './widget/chartRadar/radarManager';
import { ChartRadar } from './widget/chartRadar/chartRadar';
import SwimLaneManager, { SwimLaneMngLocalElement } from './widget/swimLane/swimLaneManager';
import SwimLane from './widget/swimLane/swimLane';
import { Toolbox, ToolboxLocalElement } from './component/toolbox/toolbox';
import { Layer } from './view/Layer';
import UserEvent from './event/userEvent';
import DispatchActionHandler from './event/dispatchActionHandler';
import PointInfo from './interface/pointInfo';
import { distance } from './utils/vectorUtil';
import { TopFixedAxis } from './widget/chartBar/TopFixedAxis';

import TooltipControl from './component/tooltip/TooltipControl';
import ClickEventControl from './event/ClickEventControl';
import NetworkManager from './widget/chartTopo/NetworkManager';
import { buildAndDrawPickedMark, handleClickForChart } from './event/eventHandle/click';
import { BackgroundAnimation, buildAndDrawBackground, buildPickedMarkForBackground, drawGradientBackground } from './remark/background';
import PrimitivePoint from './interface/PrimitivePoint';
import HoverLocalElement from './view/HoverLocalElement';
import Rect from './interface/Rect';
import { ChartTypeEnum, DEFAULT_FONT_SIZE, EventNameEnum, HorizontalAlign } from './utils/constant';
import BasicRenderItem from './render/BasicRenderItem';
import { HorizontalFlexLayout, VerticalFlexLayout, VirtualFlexLayout } from './render/FlexLayout';
import PaginationLocalElement, { ScrollLegend } from './component/legend/PaginationLocalElement';
import TitleLocalElement from './view/TitleLocalElement';
import { TvisionLegendItem } from './component/legend/tvisionLegendItem';
import List from './utils/list';
import { getDefaultTooltipMarker } from './component/tooltip/tooltipFormatter';
import { GraphTooltipFormatterParam } from './export/tooltip';
import IRenderItem from './interface/iRenderItem';
import { Paddings } from './interface/paddings';
import SelectManager from './event/selectManager';
import { buildLayout, getDefaultLayoutConfig } from './utils/layoutUtil';
import { Convertor } from './interface/convertor';
import ScrollView, { resolveScrollbarStyle } from './view/scrollView';
import { SymbolPoint } from './interface/symbolPoint';
import PickMark from './component/pickedMark/pickedMark';
import { AnimationManager } from './animation/animationManager';
import { queryHoverData } from './utils/dataUtil';
import { HoverManager } from './data-manage/selectedManager';
import { Dependency } from './utils/dependency';
import { ExtendParam } from './temp.interface';

const { EVENT_IDS, Event, TCharts } = UserEvent;
const ID_STRING = 'tcharts-instance';
// 实例表在全局对象上的 key：window.__tcharts_map__[instanceId] 可按实例 ID 取到 chart 实例
const TCHARTS_MAP_GLOBAL_KEY = '__tcharts_map__';
type ChartInstanceMap = { [key: string]: ChartCore };

// 使用无原型对象，避免 getInstance('toString') 这类查询命中 Object.prototype 上的属性
const createChartMap = (): ChartInstanceMap => Object.create(null);

/**
 * 解析全局实例表：
 * - 已存在且可写入则复用，保证多份 bundle（UMD/ESM、微前端）共享同一张表
 * - 全局属性被其他库占用或不可写时，尝试替换；替换失败则退化为模块内表
 * - 非浏览器环境（Node/SSR）没有 window，同样退化为模块内表
 */
const resolveChartMap = (): ChartInstanceMap => {
  if (typeof window === 'undefined') {
    return createChartMap();
  }
  const existing = window[TCHARTS_MAP_GLOBAL_KEY];
  if (existing && typeof existing === 'object' && Object.isExtensible(existing)) {
    return existing;
  }
  try {
    const chartMap = createChartMap();
    window[TCHARTS_MAP_GLOBAL_KEY] = chartMap;
    return chartMap;
  } catch (error) {
    return createChartMap();
  }
};
const CHART_MAP: ChartInstanceMap = resolveChartMap();

const getChartFromMap = (instanceId: string): ChartCore | undefined => (
  instanceId && Object.prototype.hasOwnProperty.call(CHART_MAP, instanceId)
    ? CHART_MAP[instanceId]
    : undefined
);

declare global {
  interface Window {
    __tcharts_map__: { [key: string]: ChartCore };
  }
}
const RESET_BTN_ID = 'resetBtn';
const defaultPaddings = { paddingTop: 20, paddingBottom: 10, paddingLeft: 10, paddingRight: 10 };
const canvasNameArray = [
  'barCanvas',
  'bottomCanvas',
  'middleCanvas',
  'topCanvas',
  'operateCanvas',
];
const globalConvertToClassList = [];

export class ChartCore {
  public convertToClassList = globalConvertToClassList;
  public convertors: Record<string, Convertor> = {};
  public selectManager: SelectManager;
  // 多层canvas所在的div
  public container: HTMLElement;
  // 用户事件层canvas，绘制用户操作需要渲染的对象
  public topCanvas: any = null;
  // 可视化组件主渲染层
  public middleCanvas: any = null;
  // 坐标轴和图例渲染层
  public bottomCanvas: any = null;
  // 图例所在的div
  public tipContainer: HTMLElement = null;
  public barCanvas: any = null;
  // 绘图组件所属的dom
  public parentDom: any = null;
  // 是否需要刷新middle层的数据
  public needRefreshFlag = true;
  // canvas的宽度
  public width = 0;
  // canvas的高度
  public height = 0;
  // 最底层的layer
  public bottomLayer: Layer;
  public middleLayer: Layer;
  public animationManager = new AnimationManager(16);
  // 用统一控制topCanvas上的绘制
  public topLayer: Layer;
  public barLayer: Layer = new Layer();
  public operatorLayer: Layer = new Layer();
  public optionManager: OptionManager = new OptionManager();
  public paddings = assign({}, defaultPaddings);
  // coordinate;
  public type;
  // 滑动组件
  public progressBar: ProgressBar;
  // public barHeight = 40;
  public eventHandler: EventHandler = new EventHandler();
  // toolbox高度
  public toolboxHeight = 0;
  // tooltip组件
  public tooltip: Tooltip;
  // legend组件
  public legend: Legend;
  // 缓存图例的点击状态（对齐 v2 1214d769/95423f03）
  private legendClickMap = {};
  // pipeLine的缓存，其他地方通过访问这个缓存获取渲染的对象
  public dataContainer: DataContainer;
  // markpoint动画
  public markPointAnimation;
  // 属性变化回调
  public propertyChangeHandler: PropertyChangeHandler;
  // 属性集合
  public properties;
  public backgroundAnimation: BackgroundAnimation;
  // 动画列表，用于结束动画
  public animationArray;
  // tooltip 的setTimeout返回值
  public tooltipTimer: any = null;
  // hover对象列表
  public hoverList: Array<String> = [];
  // chart 实例id
  public instanceId;
  public coordinateControl: CoordinateControl;
  // radar 管理器
  public radarManager = new RadarManager();
  public swimLaneManager = new SwimLaneManager();
  // 折线图的clip view
  public chartLineViewClip = new ViewClip();
  // 背景图 manager
  public bgImageControl: BGImageControl;
  public operateCanvas;
  // toolbox
  public toolbox: Toolbox = new Toolbox();
  public dispatchActionHandler: DispatchActionHandler = new DispatchActionHandler();
  public themeCache;
  // groupid
  public groupId = null;
  // chart的eventid
  public chartUniqId = uuid();
  // 样式监听
  public observer;
  // operateCanvas是否需要重绘
  public operateCanvasDirty = true;
  // chart开始的时间戳
  public startTime;
  // canvas 初始化时间戳
  public initCanvasTime;
  // 初始化图形的时间戳
  public initPipelineTime;
  // 初始化坐标系的时间戳
  public initCoordinateTime;
  // 图形坐标变换的时间戳
  public transformChartTime;
  // 鼠标hover的setTimeout id
  public mouseoverTime;
  // 循环定时器id
  public loopTimer;
  // markline管理器
  public handleTooltipInCoordinateRegion = false;
  // topo管理器
  public network: NetworkManager;
  // 地图管理器
  // public chartMapManager: ChartMapManager;
  // 主绘制区域对象
  public mainRender: BasicRenderItem = new BasicRenderItem();
  // 纵向弹性布局
  public layout: VirtualFlexLayout;
  // 鼠标点击位置
  public posClick: PrimitivePoint;
  public clickIndex: number | undefined;
  // 用于鼠标悬浮在坐标区域内axisPointer的绘制（cross/line/shadow）
  public hoverLocalElement: HoverLocalElement;
  // 点击选中的高亮点（tooltip.triggerOn='click'），独立于 hover 状态
  public pickedElement: HoverLocalElement;
  // 纯 click 模式移出图表/移出 tooltip 时，延迟清除高亮点的定时器
  private pickedLeaveTimer: any = null;
  // 纯 click 模式：延迟到下一 tick 弹出 tooltip 的定时器（见 handleClickTriggerTooltip 的差异说明）
  private pickedShowTimer: any = null;
  public handleHoverListener: any;
  public oldPipelines = null;
  public oldOption = null;
  public hoverSetTimeout;
  // chart 尺寸是否变化
  private sizeHasChange = true;
  // 实例是否已销毁，保证 destroy 只执行一次
  private destroyed = false;
  private hoverElementTaskList: Array<{target: BasicRenderItem, callback: () => void}> = [];
  public dependency = new Dependency();
  public constructor(type: string, parentDom) {
    // chart实例id
    this.instanceId = uuid();
    // 初始化注册convertor对象
    this.buildConvertors();
    this.changeProgress = this.changeProgress.bind(this);
    this.handleHoverListener = this.handleHoverListenerFun.bind(this);
    this.modifyClickPointHandle = this.modifyClickPointHandle.bind(this);
    this.groupMousemoveHandler = this.groupMousemoveHandler.bind(this);
    this.handleMouseClickListener = this.handleMouseClickListener.bind(this);
    this.handleDbclickListener = this.handleDbclickListener.bind(this);
    this.onresizeAction = this.onresizeAction.bind(this);
    this.hideTooltip = this.hideTooltip.bind(this);
    this.stopHideTooltip = this.stopHideTooltip.bind(this);
    // 稳定绑定引用：tipContainer 的 click/mousedown prevent 监听需要 add/remove 引用一致，
    // 否则移除永不生效（对齐 v2 cdf0fe06 的事件监听优化）
    this.preventTipContainerEvent = this.preventTipContainerEvent.bind(this);
    this.legendClickAction = this.legendClickAction.bind(this);
    this.legendHoverAction = this.legendHoverAction.bind(this);
    this.lineHoverAction = this.lineHoverAction.bind(this);
    this.handleSeriesFocusHover = this.handleSeriesFocusHover.bind(this);
    this.handleVisualMapHoverBold = this.handleVisualMapHoverBold.bind(this);
    try {
      this.init(type, parentDom);
      // 初始化成功后才登记到实例表，避免留下半初始化的脏条目
      this.registerInstance();
    } catch (error) {
      this.rollbackFailedInit();
      throw error;
    }
  }

  /**
   * 登记到全局实例表，供 window.__tcharts_map__[instanceId] / ChartCore.getInstance 查询
   */
  private registerInstance(): void {
    if (this.instanceId) {
      CHART_MAP[this.instanceId] = this;
    }
  }

  /**
   * 从全局实例表注销，并清理仍指向当前实例的容器 DOM 索引
   */
  private unregisterInstance(): void {
    if (this.instanceId) {
      // 只删自己，避免误删同 id 的其他实例
      if (CHART_MAP[this.instanceId] === this) {
        delete CHART_MAP[this.instanceId];
      }
    }
    if (this.parentDom?.getAttribute?.(ID_STRING) === this.instanceId) {
      this.parentDom.removeAttribute(ID_STRING);
    }
  }

  /**
   * 构造过程中初始化失败时的尽力清理：实例尚未完整创建，只回收初始化阶段可能已建立的资源
   */
  private rollbackFailedInit(): void {
    this.unregisterInstance();
    Event.removeByInstanceId(this.instanceId);
    if (typeof window !== 'undefined') {
      removeEventListenerWrapper(window, 'resize', this.onresizeAction);
    }
    if (this.observer && typeof this.observer.disconnect === 'function') {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.container && this.parentDom?.contains?.(this.container)) {
      this.parentDom.removeChild(this.container);
    }
    this.dependency.clear();
  }

  /**
   * 已销毁的实例内部对象均已释放，不允许再次挂载容器
   */
  private assertNotDestroyed(action: string): void {
    if (this.destroyed) {
      throw new Error(`[tvision] chart instance is destroyed, cannot ${action}.`);
    }
  }

  /**
   * 获取当前合并后的配置（主题默认值 + 用户配置）。
   * 返回的是内部活引用：只读使用，勿原地修改；destroy 后返回空对象 {}。
   */
  public getOption() {
    return this.optionManager.getOption();
  }

  /**
   * 获取配置的深拷贝快照，供导出/序列化/调试使用；函数字段保留原引用。
   * 会复制 series.data 等大数组，不建议在渲染循环中频繁调用。
   */
  public getOptionSnapshot() {
    return this.optionManager.getOptionSnapshot();
  }

  /**
   * 按实例 ID 获取 chart 实例
   * @param instanceId 容器 DOM 上 tcharts-instance 属性的值
   */
  public static getInstance(instanceId: string): ChartCore | undefined {
    return getChartFromMap(instanceId);
  }

  /**
   * 按图表容器 DOM 获取 chart 实例
   * @param dom 初始化时传入的容器元素
   */
  public static getInstanceByDom(dom: HTMLElement): ChartCore | undefined {
    const instanceId = dom?.getAttribute?.(ID_STRING);
    return getChartFromMap(instanceId);
  }

  public initInnerObject(type: string | undefined) {
    this.type = type;
    this.bottomLayer = new Layer();
    this.middleLayer = new Layer();
    this.topLayer = new Layer();
    if (!(this.eventHandler  instanceof EventHandler)) {
      this.eventHandler = new EventHandler();
    }
    this.legend = new Legend(this.width);
    this.legend.align = 'middle';
    this.legend.setEventHandler(this.eventHandler);
    this.legend.setOptionManager(this.optionManager);
    this.dataContainer = new DataContainer(this.eventHandler, this.middleLayer, this.topLayer);
    this.propertyChangeHandler = new PropertyChangeHandler(this);
    this.coordinateControl = new CoordinateControl();
    this.coordinateControl.setEventHandler(this.eventHandler);
    this.coordinateControl.setToolbox(this.toolbox);
    this.coordinateControl.setZoomChangeCallback(this.changeProgress);
    this.toolbox.setEventHandler(this.eventHandler);
    this.toolbox.setProgressBar(this.progressBar);
    this.toolbox.setZoomChangeCallback(this.changeProgress);
    this.bgImageControl = new BGImageControl(this.optionManager);
    this.properties = {};
    this.radarManager.setEventHandler(this.eventHandler);
    this.radarManager.setOptionManager(this.optionManager);
    // 初始化拓扑实例
    this.selectManager = new SelectManager();
  }

  /**
   * 添加convertor
   * @param convertorClass
   */
  public static use(convertorClass) {
    if (convertorClass) {
      addIfAbsent(globalConvertToClassList, convertorClass);
    }
  }
  /**
   * 实例化convertor对象
   */
  public buildConvertors() {
    const convertors: Record<string, Convertor> = {};
    this.dependency.effect('chart_core_buildConvertors', () => {
      quicklyForEach(globalConvertToClassList, (ConvertorClass) => {
        if (isFun(ConvertorClass) && isFun(ConvertorClass.constructor)) {
          const convertorObj: Convertor = new (ConvertorClass as any)();
          const handleType = convertorObj?.getHandleType?.();
          if (typeof handleType === 'string') {
            convertors[handleType] = convertorObj;
          }
        }
      });
      this.convertors = { ...convertors };
      // 合并配置时 series.type 按注册名归一大小写，与 convertors 的键保持一致
      this.optionManager.setRegisteredChartTypes(Object.keys(this.convertors));
      return () => {
        Object.keys(convertors).forEach((key) => {
          const item = convertors[key];
          item.beforeDestroy(this);
        });
      };
    });
  }

  /**
   * 实例化convertor对象
   */
  public initConvertors() {
    const convertors = this.convertors || {};
    Object.keys(convertors).forEach((chartType) => {
      // 应用坐标变换
      const convertor = convertors[chartType];
      convertor?.afterUpdateOption?.(this);
    });
  }
  /**
   * 设置容器div
   * @param dom
   */
  setParentDom(dom) {
    const oldDom = this.parentDom;
    this.initDom(dom);
    if (dom && oldDom !== dom) {
      this.afterDomChange();
    }
  }
  /**
   * 容器div改变时调用
   */
  afterDomChange() {
    this.network?.updateParentDom?.(this.parentDom);
    this.onresizeAction();
    this.initResizeListener();
  }
  /**
   * chart尺寸改变时调用
   */
  afterSizeChange() {
    if (this.optionManager?.option) {
      this.beginCalculate();
    }
    Object.keys(this.convertors).forEach((key) => {
      const item = this.convertors[key];
      item?.afterSizeChange?.(this);
    });
  }

  /**
   * 初始化，依据类型和DOM节点，创建不同的图表类型
   *
   * @param {*} type
   * @param {HTMLElement} parentDom
   * @memberof Chart
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public init(type: string | undefined, parentDom: HTMLElement) {
    this.setParentDom(parentDom);
    this.initInnerObject(type);
  }

  /**
   * 初始化容器DOM
   *
   * @param {HTMLElement} parentDom
   * @memberof Chart
   */
  initDom(parentDom: HTMLElement) {
    this.assertNotDestroyed('init');
    const oldContainer = this.container;
    const oldParentDom = this.parentDom;
    if (oldContainer) {
      this.detachContainerListener();
      if (this.parentDom?.contains?.(oldContainer)) {
        removeDom(oldContainer, oldParentDom);
      }
    }
    removeEventListenerWrapper(window, 'resize', this.onresizeAction);
    this.initEventListener();
    this.parentDom = parentDom;
    if (oldParentDom && oldParentDom !== parentDom
      && oldParentDom.getAttribute?.(ID_STRING) === this.instanceId) {
      // 切换容器后，旧容器不再承载当前实例，移除其 DOM 索引
      oldParentDom.removeAttribute(ID_STRING);
    }
    if (parentDom) {
      // 当浏览器窗口大小改变时，重绘图表
      addEventListenerWrapper(window, 'resize', this.onresizeAction);
      this.initResizeListener();
      const oldChart = ChartCore.getInstanceByDom(parentDom);
      if (oldChart && oldChart !== this) {
        // 同一容器被新实例接管时销毁旧实例，避免其常驻实例表并持续占用资源
        oldChart.destroy();
      }
      parentDom.setAttribute(ID_STRING, this.instanceId);
      // 禁用 canvas 元素上的原生右键菜单
      this.parentDom.oncontextmenu = function (e) {
        e.preventDefault();
        e.stopPropagation();
      };

      if (!checkDomTagName(this.container, 'DIV')) {
        this.container = document.createElement('div');
        this.container.style.position = 'relative';
      }
      canvasNameArray.forEach((key) => {
        if (!(this[key])) {
          this[key] = createCanvas();
          this.container.appendChild(this[key]);
        }
      });

      if (!this.parentDom.contains(this.container)) {
        parentDom.appendChild(this.container);
      }
    }

    if (this.container) {
      this.initContainerListener();
    }
  }

  private preventTipContainerEvent(event) {
    if (event) {
      event.stopPropagation?.();
      // event.preventDefault?.();
    }
  }

  public clearTipContainerListener() {
    if (this.tipContainer) {
      if (this.eventHandler) {
        removeEventListenerWrapper(this.tipContainer, 'mouseleave', this.eventHandler.mouseleaveListener);
      }
      removeEventListenerWrapper(this.tipContainer, 'mouseleave', this.hideTooltip);
      // 历史背景：此前这里漏移除 mouseenter，而 initTooltipDom 每次 setOption 都会重新
      // 注册 mouseenter，导致 stopHideTooltip 监听随 setOption 无限积累（监控类秒级刷新
      // 场景尤甚）。同时 prevent 监听此前用未绑定引用移除，remove 永不生效。
      // 对齐 v2 cdf0fe06：四个监听全部成对清理，prevent 用构造函数中绑定的稳定引用。
      removeEventListenerWrapper(this.tipContainer, 'mouseenter', this.stopHideTooltip);
      removeEventListenerWrapper(this.tipContainer, 'mousedown', this.preventTipContainerEvent);
      removeEventListenerWrapper(this.tipContainer, 'click', this.preventTipContainerEvent);
    }
  }

  public initTooltipDom(parentDom, tooltipOption) {
    this.clearTipContainerListener();
    if (parentDom) {
      if (!this.tipContainer) {
        this.tipContainer = createTooltipContainer(parentDom);
        // tooltip 放到 body 上防止遮挡
      }

      const enterable = get(tooltipOption, 'enterable');
      if (enterable) {
        if (!document.body.contains(this.tipContainer)) {
          this.detachTipContainer();
          document.body.appendChild(this.tipContainer);
        }
      } else {
        if (!document.body.contains(this.tipContainer)) {
          this.detachTipContainer();
          document.body.appendChild(this.tipContainer);
        }
      }
      addEventListenerWrapper(this.tipContainer, 'mouseleave', this.hideTooltip);
      addEventListenerWrapper(this.tipContainer, 'mouseenter', this.stopHideTooltip);
      addEventListenerWrapper(this.tipContainer, 'click', this.preventTipContainerEvent);
      addEventListenerWrapper(this.tipContainer, 'mousedown', this.preventTipContainerEvent);
    }
    this.tooltip?.destroy?.();
    this.tooltip = new Tooltip(this);
  }

  public detachTipContainer() {
    if (this.tipContainer) {
      removeEventListenerWrapper(this.tipContainer, 'mouseleave', this.hideTooltip);
      removeEventListenerWrapper(this.tipContainer, 'mouseenter', this.stopHideTooltip);
      removeEventListenerWrapper(this.tipContainer, 'click', this.preventTipContainerEvent);
      removeEventListenerWrapper(this.tipContainer, 'mousedown', this.preventTipContainerEvent);
      removeDom(this.tipContainer);
    }
  }


  public initTopoInstance(type, container) {
    this.dependency.effect(
      'initTopoInstance',
      () => {
        if (type === 'topo' || type === 'sankey') {
          this.network =  this.network || new NetworkManager(this.optionManager, this.eventHandler, {
            dataContainer: this.dataContainer,
            container,
            middleCanvasCtx: getCtx(this.middleCanvas),
            parentDom: this.parentDom,
            animationManager: this.animationManager,
          });
          this.network.initListener(this.dependency);
        }

        return () => {
          this.network?.destroy?.();
        };
      }, [type],
    );
  }

  public resetFieldWhileSetOption() {
    this.handleTooltipInCoordinateRegion = false;
    this.operateCanvasDirty = true;
  }

  public initResizeListener() {
    const that = this;
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.parentDom.parentNode && window.MutationObserver) {
      this.observer = new window.MutationObserver((mutationList) => {
        for (const mutation of mutationList) {
          const { type } = mutation;
          switch (type) {
            case 'attributes':
              this.onresizeAction();
              break;
            default:
              break;
          }
        }
      });
      this.observer.observe(that.parentDom.parentNode, {
        attributes: true,
        attributeOldValue: true,
      });
    }
  }

  public onresizeAction() {
    const width = convertToNum(parseInt(getComputedStyle(this.parentDom).getPropertyValue('width'), 10), 0);
    const height = convertToNum(parseInt(getComputedStyle(this.parentDom).getPropertyValue('height'), 10), 0);
    if (parseInt(width, 10) !== this.width || parseInt(height, 10) !== this.height) {
      this.container.style.width = `${width}px`;
      this.container.style.height = `${height}px`;
      // this.parentDom.style.width = `${width}px`;
      // this.parentDom.style.height = `${height}px`;
      this.width = parseInt(width, 10);
      this.height = parseInt(height, 10);
      // this.setOption(this.optionManager.getOption(), this.themeCache);
      // this.afterSizeChange();
      this.eventHandler.dispatchBatchEvent(EventNameEnum.sizeChange);
    }
  }

  /**
   * 手动触发一次尺寸自适应（对齐 v2 b9a15a7e「修改数字组件背景色没有生效问题」
   * 引入的公开入口）：重新读取容器宽高并派发 sizeChange 批量事件。
   * 场景：容器尺寸被外部改变但未触发 window resize 时（如容器在隐藏的 tab 里
   * 先建图再显示、flex 布局晚收缩），业务侧可主动调用来刷新图表尺寸/背景。
   * v2 加在 chart.ts；master 的图表逻辑在 ChartCore，故落在等价位置。
   */
  public resize() {
    this.onresizeAction();
  }

  public initBottomLayers() {
    window['_drawRect'] = (rect: Rect) => {
      const ctx = getCtx(this.topCanvas);
      drawRect(ctx, rect.x, rect.y, rect.width, rect.height, 'blue');
    };
    this.layout.getChildren().forEach((item: BasicRenderItem) => {
      item?.destroy();
    });
    this.layout.clear();
    // 初始化最下层的的layer
    this.bottomLayer.clearAll();
    const mainRender = new BasicRenderItem();
    this.mainRender = mainRender;
    mainRender.name = 'main';
    // 泳道图manager局部刷新对象(刷新横轴)
    const swimLaneMngElement = new SwimLaneMngLocalElement();
    swimLaneMngElement.setSwimLaneManager(this.swimLaneManager);
    swimLaneMngElement.setHeightGrow(0);
    mainRender.applySize = () => ({
      width: this.width * 0.5,
      height: this.height * 0.5,
      ...mainRender.getLayoutConfig(),
    });
    mainRender.setHeightGrow(1);
    mainRender.setWidthGrow(1);
    mainRender.getRect = () => {
      if (!this.coordinateControl.getCoordinate()) {
        return;
      }
      const rect1 = this.coordinateControl.getCoordinateRegion();
      const rect2 = swimLaneMngElement.getRect();
      return mergeRect(rect1, rect2);
    };
    mainRender.calculateLayout = (rect: Rect) => {
      mainRender.setRect(rect);
      swimLaneMngElement.calculateLayout(rect);
      this.coordinateControl.calculateLayout(rect);
    };
    mainRender.draw = (ctx) => {
      swimLaneMngElement.draw(ctx);
      this.coordinateControl.draw(ctx);
    };
    this.coordinateControl.setLocalElement(mainRender);
    // this.bottomLayer.add(swimLaneMngElement);
    // 雷达图局部刷新对象(刷新雷达)
    const radarManagerLocalElement = new RadarManagerLocalItem();
    radarManagerLocalElement.setRadarManager(this.radarManager);
    // 标题的局部刷新对象
    const titleLocalElement = new TitleLocalElement();
    titleLocalElement.setHeightGrow(0);
    titleLocalElement.setWidthGrow(0);
    titleLocalElement.horizontalAlign = HorizontalAlign.LEFT;
    titleLocalElement.init(this.optionManager.getTitle(), {
      paddings: this.paddings,
      chartSize: { width: this.width, height: this.height },
    });

    // Toolbox的局部刷新对象
    const toolboxLocalElement = new ToolboxLocalElement();
    toolboxLocalElement.setToolbox(this.toolbox);
    toolboxLocalElement.setTempWidth(this.width / 2);
    const horizontalFlex = new HorizontalFlexLayout({ eventHandler: this.eventHandler });
    horizontalFlex.setHeightGrow(0);
    horizontalFlex.add(titleLocalElement);
    horizontalFlex.add(toolboxLocalElement);


    // 绘制柱状图的背景色（或者斑马纹）
    const backgroundElement = new BasicRenderItem();
    backgroundElement.getRect = () => this.backgroundAnimation?.getRect?.();
    backgroundElement.getDirtyRect = () => this.backgroundAnimation?.getDirtyRect?.();

    backgroundElement.draw = (ctx) => {
      buildAndDrawBackground(ctx, this);
      this.backgroundAnimation?.draw?.(ctx);
      if (this.type === 'flame') {
        drawGradientBackground(ctx, this);
      }
    };

    if (this.type === 'topo') {
      if (!(this.backgroundAnimation)) {
        this.backgroundAnimation = new BackgroundAnimation(this);
        this.backgroundAnimation.onChange(() => {
          this.bottomLayer.addDirtySilent(backgroundElement);
        });
      }
      this.backgroundAnimation?.run?.();
    }
    this.coordinateControl.setHeightGrow(2);
    // this.layout.add(this.coordinateControl);
    // this.layout.add(swimLaneMngElement);

    const legendRender = this.calculateLegend();
    legendRender.initEventListener(this.eventHandler, this.dependency, this.container);

    this.progressBar.setWidth(this.width);
    const arr = [
      titleLocalElement,
      toolboxLocalElement,
      mainRender,
      legendRender,
      this.progressBar,
    ];
    const list = new List<BasicRenderItem>(arr);
    this.layout?.clear?.();
    const layoutConfig = this.optionManager.getFromOption(
      'layoutConfig',
      getDefaultLayoutConfig(
        this.optionManager.getOption()?.title,
        this.optionManager.getOption()?.legend,
      ),
    );
    buildLayout(layoutConfig, this.layout, list, this.eventHandler);
    const remain = list;
    remain?.forEach?.((item) => {
      this.layout.add(item);
    });

    const waitAdd = [
      radarManagerLocalElement,
      mainRender,
      toolboxLocalElement,
      backgroundElement,
      titleLocalElement,
      this.progressBar,
      legendRender,
    ];

    this.dependency.effect('ChartCore_bottomLayer_add', () => {
      this.bottomLayer.add(this.bgImageControl);
      waitAdd.forEach((item) => {
        this.bottomLayer.add(item);
      });
      return () => {
        waitAdd.forEach((item) => {
          this.bottomLayer.remove(item);
        });
        this.bgImageControl.destroy();
      };
    });
  }

  public initTopLayerLocalELements() {
    this.hoverLocalElement = new HoverLocalElement();
    this.hoverLocalElement.setChart(this);
    // 点击选中的高亮点（tooltip.triggerOn='click'），独立于 hover 状态
    this.pickedElement = new HoverLocalElement();
    this.pickedElement.setChart(this);
  }

  public initTopLayer() {
    this.middleLayer.clearAll();

    this.dependency.effect('ChartCore_initTopLayer', () => {
      let waitAdd = [];
      const pickMarkElement = new BasicRenderItem();
      pickMarkElement.draw = (ctx) => {
        buildAndDrawPickedMark(ctx, this);
      };
      pickMarkElement.getRect = () => {
        const rect = this.topCanvas.getBoundingClientRect();
        return { x: 0, y: 0, width: rect.width, height: rect.height };
      };
      waitAdd.push(this.hoverLocalElement);
      waitAdd.push(this.pickedElement);

      waitAdd.push(pickMarkElement);

      const pipelineLocalElements = simpleFilter(this.dataContainer.getPipelines(), (pipe) => {
        if (pipe?.getTopLayerLocalElement) {
          const element = pipe.getTopLayerLocalElement();
          if (element) {
            return element;
          }
        }
      });

      waitAdd = waitAdd.concat(pipelineLocalElements);

      waitAdd.push(this.coordinateControl.zoomRect);

      const result = this.handlePipelineAfterCreate({
        pipelines: this.dataContainer.getPipelines(),
        optionManager: this.optionManager,
      });

      waitAdd = waitAdd.concat(result);
      waitAdd.forEach((item) => {
        this.topLayer.add(item);
      });

      return () => {
        waitAdd.forEach((item) => {
          this.topLayer.remove(item);
        });
      };
    });

    // this.topLayer.clearAll();
  }

  public handlePipelineAfterCreate({ pipelines, optionManager }) {
    let result: BasicRenderItem[] = [];
    Object.keys(this.convertors).forEach((key) => {
      const convertor = this.convertors[key];
      const r = convertor?.handleForCreateChart?.({ pipelines, optionManager });
      if (r) {
        result = result.concat(simpleFilter(r, (item) => {
          if (item) {
            return item;
          }
        }));
      }
    });
    return result;
  }

  public setLegendOption() {
    const showLegend = this.optionManager.getFromOption('legend.show') != false;
    this.legend.setVisible(!!showLegend, true);

    const legendFont = new FontProperty();
    const legendTextStyle = this.optionManager.getFromOption('legend.textStyle');
    if (legendTextStyle) {
      legendFont.setMap({
        fontSize: DEFAULT_FONT_SIZE,
        ...legendTextStyle,
      });
      this.legend.setFont(legendFont.toString());
    }

    const legendAlign = this.optionManager.getFromOption('legend.align');
    if (legendAlign) {
      this.legend.align = legendAlign;
    }
  }


  public initObject() {
    this.setLegendOption();
    this.swimLaneManager.setOptionManager(this.optionManager);
    this.initToolbox();
    this.initProgressBar();

    this.initTopLayerLocalELements();
    this.initTopLayer();
    const extendParam: ExtendParam = {
      chart: this,
      radarManager: this.radarManager,
      swimLaneManager: this.swimLaneManager,
      parentDom: this.parentDom,
    };
    // 将宽高保存到optionManager中

    this.initCanvasTime = new Date().getTime(); // 初始化配置时间
    const oldPipelines = this.dataContainer.getPipelines();
    const oldType = this.oldOption?.series?.type || this.oldOption?.series?.map(d => d.type);
    // eslint-disable-next-line max-len
    const type = this.optionManager.getOption()?.series?.type || this.optionManager.getOption()?.series?.map(d => d.type);
    this.oldPipelines = JSON.stringify(type) !== JSON.stringify(oldType) ? oldPipelines : [];
    this.oldOption = this.optionManager.getOption();
    this.dataContainer.initPipelines(this.convertors, this.optionManager, extendParam);

    if (this.type === 'topo') {
      this.network.updatePipelineSetting();
      this.dataContainer.setPipelines(oldPipelines);
      oldPipelines?.forEach((pipe) => {
        this.dataContainer.dirty(pipe);
      });
    }
    this.initBottomLayers();
  }

  public beginCalculate() {
    let width = this.parentDom.clientWidth || this.width;
    let height = this.parentDom.clientHeight || this.height;
    width = parseInt(width, 10);
    height = parseInt(height, 10);
    this.sizeHasChange = false;

    this.network?.setSize?.(width, height);
    this.optionManager.setSize({ width, height });
    this.network?.classify();
    this.initPipelineTime = new Date().getTime(); // 初始化 pipeLine 时间
    this.coordinateControl.coordinate.setCanvasRect({ x: 0, y: 0, height, width });
    this.initCoordinateTime = new Date().getTime(); // 初始化坐标轴时间

    this.chartLineViewClip.setSize(width, height);
    this.chartLineViewClip.setPosition(0, 0);
    this.chartLineViewClip.setInnerWidth(width);


    const w = convertToNum(parseInt(width, 10), 0);
    const h = convertToNum(parseInt(height, 10), 0);
    this.width = w;
    this.height = h;
    // 容器可能已被销毁/解绑（如 React 组件卸载后再触发尺寸设置），
    // 此时 this.container 为 undefined，直接取 .style 会抛
    // "Cannot read properties of undefined (reading 'style')"（对齐 v2 b8a95382）
    if (this.container) {
      this.container.style.width = `${w}px`;
      this.container.style.height = `${h}px`;
    }
    const isLarge = this.optionManager.getFromOption('large');
    setCanvasSize(this.topCanvas, w, h, isLarge ? 1 : undefined);
    setCanvasSize(this.middleCanvas, w, h);
    setCanvasSize(this.bottomCanvas, w, h);
    setCanvasSize(this.barCanvas, w, h);
    setCanvasSize(this.operateCanvas, w, h);

    const paddings = this.optionManager.getGrid() || assign({}, defaultPaddings);
    const paddingLeft = convertPercent(this.width, paddings.paddingLeft, 0);
    const paddingRight = convertPercent(this.width, paddings.paddingRight, 0);
    const paddingTop = convertPercent(this.height, paddings.paddingTop, 0);
    const paddingBottom = convertPercent(this.height, paddings.paddingBottom, 0);
    this.paddings = {
      paddingLeft,
      paddingRight,
      paddingTop,
      paddingBottom,
    };
    this.optionManager.setSize({ width, height });
    const newRect = rectMinusPaddings({ x: 0, y: 0, width: this.width, height: this.height }, this.paddings);

    this.layout.calculateLayout(newRect);
    // 第二次调用是为了确定legend的高度
    this.layout.calculateLayout(newRect);

    // 计算coordinate自身的变换矩阵和提供给chartLine的矩阵
    this.coordinateControl.handleXAxisChange();

    this.toolbox.setParentRect({ x: 0, y: 0, width: parseFloat(width), height: parseFloat(height) });


    this.dataContainer.getPipelines().forEach((pipeline) => {
      if (pipeline.ignoreCanvasSizeChange()) {
        return;
      }
      pipeline?.setWidth?.(width);
      pipeline?.setHeight?.(height);
    });

    const radarParam = this.optionManager.getFromOption('radar');
    this.radarManager.putRadar(radarParam, 0);
    this.radarManager.calculate();

    // 对雷达图应用坐标变换
    this.transformChartRadar();
    this.initEventListener();
    this.transformChartTime = new Date().getTime(); // 坐标转换时间
    this.initTopLayer();
    this.transformResetBtn();
    this.bgImageControl?.setSize({ width, height });
  }
  /**
   * 数据驱动
   *
   * @param {ChartOption} option 驱动数据
   * @param {string} theme 主题
   * @memberof Chart
   */
  updateOption(option: ChartOption, theme: string) {
    this.optionManager.setOption(option, theme);
    // 在重建图例前快照当前图例的禁用状态，setOption 后恢复用户的选择
    this.legendClickMap = this.getLegendClickMap();
    this.bgImageControl?.loadBackgroundImage();
    this.layout?.clear?.();

    this.swimLaneManager = new SwimLaneManager();
    this.layout = new VerticalFlexLayout({ eventHandler: this.eventHandler });
    this.selectManager.setLayout(this.layout);
    this.selectManager.setLayer(this.bottomLayer);
    this.layout.setHorizontalAlign(HorizontalAlign.LEFT);
    this.themeCache = theme;
    // 主题切换时让拓扑图节点重新应用 node.textStyle（label 样式随主题更新，
    // 对齐 v2 2d85eca6「主题切换，自动更新label样式」）。此时 optionManager
    // 已应用新主题，network 内部按主题名变化检测并全量 updateElement
    this.network?.onThemeChange?.(theme);

    this.paddings = Object.assign(this.paddings, this.optionManager.getGrid());
    if (!this.progressBar) {
      this.progressBar = this.createProgressBar();
    }
    // 设置ProgressBar的左值右值，范围0到1
    this.progressBar.setLeftBtnValue(0);
    this.progressBar.setRightBtnValue(1);

    // 初始化coordianteController
    this.coordinateControl.initCoordinate(this.optionManager, this.dataContainer, this.progressBar);
    // 全局 markLine 配置变化时，需要重绘
    const oldMarkLineOption = this.optionManager.getFromOption('markLine');
    if (oldMarkLineOption !== option?.markLine) {
      this.setOperateCanvasDirty(true);
    }

    this.setLegendOption();
    this.swimLaneManager.setOptionManager(this.optionManager);
    this.initCanvasTime = new Date().getTime(); // 初始化配置时间
    this.initPipelineTime = new Date().getTime(); // 初始化 pipeLine 时间
    const legendScroll = this.optionManager.getFromOption('legend.scroll', false);
    const legendType = this.optionManager.getFromOption('legend.type');
    this.legend.setType(legendType);
    this.legend.setScroll(legendScroll);
    const legendFontColor = this.optionManager.getFromOption('legend.color', false);
    this.legend.setFontColor(legendFontColor);
    this.initTopoInstance(this.type, this.container);
    this.initConvertors();
    this.initObject();
    this.initResetBtn();
    this.beginCalculate();

    this.animationManager.start();
    // 启动绘制图表的线程
    this.trigger(() => {
      if (this.sizeHasChange) {
        this.beginCalculate();
      }
      this.eventHandler.batchRun();


      if (this.needRefresh() || this.needRefreshFlag) {
        this.draw();
      }

      this.drawLayer();
      this.needRefreshFlag = false;
    });
  }

  public drawLayer() {
    if (this.barLayer.isDirty() || this.needRefreshFlag) {
      const ctx = getCtx(this.barCanvas);
      this.barLayer.draw(ctx, { x: 0, y: 0, width: this.width, height: this.height });
    }
    if (this.operatorLayer.isDirty() || this.needRefreshFlag) {
      const ctx = getCtx(this.operateCanvas);
      this.operatorLayer.draw(ctx, { x: 0, y: 0, width: this.width, height: this.height });
    }
  }

  /**
   * 数据驱动
   *
   * @param {ChartOption} option 驱动数据
   * @param {string} theme 主题
   * @memberof Chart
   */
  public setOption(option: ChartOption, theme: string) {
    this.initTooltipDom(this.parentDom, this.optionManager.getTooltip());
    this.startTime = new Date().getTime();
    // 数据更新，清除点击事件的
    this.posClick = null;
    this.clickIndex = undefined;
    // 缓存配置信息，调整窗口的时候再次调用setOption
    this.resetFieldWhileSetOption();
    // 数据更新，清除点击选中的高亮点与待定定时器（延迟清除 / 延迟弹出）
    this.clearPickedLeaveTimer();
    if (this.pickedShowTimer) {
      clearTimeout(this.pickedShowTimer);
      this.pickedShowTimer = null;
    }
    if (this.pickedElement) {
      this.pickedElement.setHoverPosition(null);
      this.pickedElement.setHoverData(null);
    }
    // P1-4：清除 series.emphasis.focus 的 hover 缓存，
    // 避免同名系列刷新后 hover 态与缓存不一致
    this.prevLineHoverName = null;
    this.prevLegendHoverName = null;
    this.updateOption(option, theme);
  }

  public calculateLegend(): ScrollLegend | PaginationLocalElement {
    this.buildLegendItems();
    const legendType = this.legend.getType();
    const legendParam = this.optionManager.getFromOption('legend');
    const tempPaddings: Paddings = getPaddingFromArray(legendParam?.paddings || legendParam?.padding);
    const tempWidth = this.width - tempPaddings.paddingLeft - tempPaddings.paddingRight;
    if (legendType === 'scroll') {
      const paginationLegend = new PaginationLocalElement();
      paginationLegend.horizontalAlign = HorizontalAlign.CENTER;
      paginationLegend.setLegend(this.legend);
      this.legend.setLocalElement(paginationLegend);
      paginationLegend.setTempWidth(tempWidth);
      paginationLegend.setEventHandler(this.eventHandler);
      paginationLegend.setLegendClick(this.legendClickAction);
      paginationLegend.setLegendHover(this.legendHoverAction);
      paginationLegend.setPaddings(tempPaddings);
      paginationLegend.setHeightGrow(0);
      paginationLegend.setHeightShrink(0);
      return paginationLegend;
    }

    const scrollRender = new ScrollLegend();
    if (['left', 'right'].indexOf(legendParam.align) < 0) {
      scrollRender.setTempWidth(tempWidth);
      const maxHeight = convertToNum(this.optionManager.getFromOption('legend.maxHeight'), 100);
      scrollRender.setMaxHeight(maxHeight);
    }
    // 滚动条样式优先使用显式配置，未指定的颜色跟随主题
    scrollRender.setScrollbarStyle(resolveScrollbarStyle(
      legendParam?.scrollbar,
      this.optionManager.isDarkTheme(),
    ));
    scrollRender.setLegend(this.legend);
    this.legend.setLocalElement(scrollRender);
    scrollRender.setLegendClick(this.legendClickAction);
    scrollRender.setLegendHover(this.legendHoverAction);
    scrollRender.setPaddings(tempPaddings);
    scrollRender.setHeightGrow(0);
    scrollRender.setHeightShrink(0);
    return scrollRender;
  }

  public initProgressBar() {
    this.progressBar.setHeightGrow(0);
    const dataZoom = this.optionManager.getDataZoom();
    this.progressBar.setVisible(!!dataZoom);
    if (dataZoom) {
      this.progressBar.setVisible(true);
      this.progressBar.setLeftBtnValue(dataZoom.start);
      this.progressBar.setRightBtnValue(dataZoom.end);
      const xAxis = this.optionManager.getXAxisCount();
      const xAxisSize = xAxis - 1;
      // 设置optionManager的index范围，chartLineConvertor生成ChartLine时会受到optionManager的影响。
      const startIndex = Math.round(xAxisSize * dataZoom.start);
      const endIndex = Math.round(xAxisSize * dataZoom.end);
      this.optionManager.setIndexRange(startIndex, endIndex);
    } else {
      this.progressBar.setVisible(false);
      // 设置ProgressBar的左值右值，范围0到1
      this.progressBar.setLeftBtnValue(0);
      this.progressBar.setRightBtnValue(1);
    }
  }

  public transformChart() {
    const convertors = this.convertors || {};
    Object.keys(convertors).forEach((chartType) => {
      // 应用坐标变换
      const convertor = convertors[chartType];
      convertor?.transformChart?.(this);
    });
  }

  public transformChartRadar() {
    const chartRadarArray: any = [];
    this.dataContainer.getPipelines().forEach((pipeline) => {
      if (pipeline instanceof ChartRadar) {
        chartRadarArray.push(pipeline);
      }
    });
    const radar = this.radarManager.getRadar();
    if (radar) {
      radar.transformChartRadar(chartRadarArray);
      radar.refresh();
    }
  }

  public buildLegendItems() {
    if (['sankey', 'topo'].indexOf(this.type) >= 0) {
      return;
    }
    const pipelines = this.dataContainer.getPipelines();
    let legendArray: any = [];
    pipelines.forEach((pipeline) => {
      if (pipeline instanceof Pipeline) {
        if (pipeline instanceof SwimLane) {
          const items: any = this.swimLaneManager.buildLegendItems();
          if (items instanceof Array) {
            legendArray = legendArray.concat(items);
          }
        } else {
          const name = pipeline.getName();
          let showName = pipeline.getName();
          const visibleNames = this.optionManager.getFromOption('legend.data', null);
          const nameFormatter = this.optionManager.getFromOption('legend.formatter', false);
          if (typeof nameFormatter === 'function') {
            showName = nameFormatter(name);
          }
          // 构建图例的icon类型并设置legendItem的option
          const legendItem = new TvisionLegendItem();
          const icon = legendItem.getIcon(pipeline);
          legendItem.setOption({ ...this.optionManager.getFromOption('legend'), icon });
          // 配置了name；如果配置了legend.data，则需要满足name是配置内的值
          if (name && (!visibleNames || visibleNames.includes(name))) {
            legendItem.setColor(pipeline.getColor());
            legendItem.setName(name);
            legendItem.setShowName(showName);
            legendItem.setId(pipeline.getId());
            legendArray.push(legendItem);
          }
        }
      }
    });
    this.legend.setLegends(legendArray);
    this.setLegendClickMap();
  }

  /**
   * 按快照恢复图例的禁用状态：updateOption 前被禁用的图例，重建后保持禁用，
   * 并触发一次 onClick 使关联内容（如 swimLane/pie 图例的 onClick 处理器）同步隐藏
   *
   * 历史背景与有意偏离：v2 原版（1214d769，v2.0/release 最终版同）此处条件是
   * `legendClickMap[name] === false`，即把快照中"未被禁用"（false）的项 setDisable(true)，
   * 而"已被禁用"（true）的项反而被跳过 —— 与 getLegendClickMap 的语义（name -> isDisable()）
   * 正好相反，实测会把用户的禁用状态"翻转"而非"恢复"。master 上按特性意图
   * （记录/恢复用户选择）修正为 `=== true`：只恢复用户确实禁用过的项。
   */
  private setLegendClickMap() {
    const itemList = this.legend.getLegendItemList() || [];
    itemList.forEach((item) => {
      const name = item.getName();
      if (name) {
        if (this.legendClickMap[name] === true) {
          item.setDisable(true);
          if (typeof item.onClick === 'function') {
            item.onClick();
          }
        }
      }
    });
  }

  /**
   * 快照当前图例的选中状态：name -> isDisable()
   * 注：首次 setOption 时 this.legend 尚未创建（initInnerObject 在 updateOption 流程中
   * 后置执行），这里做防御，返回空 map
   */
  public getLegendClickMap() {
    const legendItemLis = this.legend?.getLegendItemList?.() || [];
    const legendClickMap = {};
    legendItemLis.forEach((item) => {
      legendClickMap[item.getName()] = item.isDisable();
    });
    return legendClickMap;
  }

  public getSize() {
    return { width: this.width, height: this.height };
  }

  public destroy() {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    // 先注销实例表与 DOM 索引，保证外部无法再通过实例 ID 拿到半销毁的实例
    this.unregisterInstance();
    this.dependency.clear();
    if (this.loopTimer) {
      // 停止requestAnimationRequest循环
      cancelFrame(this.loopTimer);
      this.loopTimer = null;
    }

    removeEventListenerWrapper(window, 'resize', this.onresizeAction);
    this.clearTipContainerListener();
    this.backgroundAnimation?.destroy?.();
    this.backgroundAnimation = null;
    this.detachContainerListener();
    // 清除动画
    this.destroyAllAnimation();
    // 移动tipContainer
    this.detachTipContainer();
    if (this.instanceId) {
      Event.removeByInstanceId(this.instanceId);
    }
    if (this.observer && typeof this.observer.disconnect === 'function') {
      // 取消样式变化监听
      this.observer.disconnect();
      this.observer = null;
    }

    canvasNameArray.forEach((name) => {
      // 移除创建的canvas
      removeDom(this[name], this.container);
      delete this[name];
    });

    if (this.parentDom?.contains?.(this.container)) {
      this.parentDom.removeChild(this.container);
      this.topCanvas = null;
      this.middleCanvas = null;
      this.barCanvas = null;
      this.bottomCanvas = null;
      this.tipContainer = null;
      this.operateCanvas = null;
    }
    // 移除所有图形
    this.dataContainer.destroy();
    this.optionManager.destroy();
    if (this.chartLineViewClip) {
      this.chartLineViewClip.destroy();
    }
    // 删除隐藏的div
    clearShadowContainer();
    this.eventHandler.destroy();
    this.layout?.getChildren()?.forEach?.((item: BasicRenderItem) => {
      // 移除弹性布局子元素
      item?.destroy?.();
    });
    this.bgImageControl?.destroy();
    this.bottomLayer?.destroy?.();
    this.topLayer?.destroy?.();
    this.barLayer?.destroy?.();
    this.hoverLocalElement?.destroy?.();
    // review §6-P2-4：对称清理 click 态的待定定时器与高亮元素，
    // 避免「点击/移出后立即 destroy」时 setTimeout 回调引用已销毁对象
    this.clearPickedLeaveTimer();
    if (this.pickedShowTimer) {
      clearTimeout(this.pickedShowTimer);
      this.pickedShowTimer = null;
    }
    this.pickedElement?.destroy?.();
    this.network?.destroy();
    this.tooltip?.destroy?.();
    this.operatorLayer?.destroy();
  }

  /**
   * 创建滑动组件
   * @returns
   */
  public createProgressBar() {
    // const barHeight = 0;
    const barStartY = this.height;
    const barStartX = this.paddings.paddingLeft;
    const barWidth = this.width - this.paddings.paddingLeft - this.paddings.paddingRight;
    const bar = new ProgressBar({
      parentDom: this.parentDom,
      optionManager: this.optionManager,
      x: barStartX,
      y: barStartY,
      width: barWidth,
      value: [0, 1],
      onValueChange: () => {
        this.eventHandler.dispatchBatchEvent(EventNameEnum.xAxisChange, undefined);
      },
    });
    bar.setVisible(false);
    bar.setHeightShrink(0);
    return bar;
  }

  public handleXAxisChange() {
    const series = this.optionManager.getFromOption('series') || [];
    const maps = {};
    series.forEach((serie) => {
      const xAxisIndex = serie.xAxisIndex || 0;
      const yAxisIndex = serie.yAxisIndex || 0;
      maps[xAxisIndex] = maps[xAxisIndex] || {};
      maps[xAxisIndex][yAxisIndex] = maps[xAxisIndex][yAxisIndex] || [];
      const array = maps[xAxisIndex][yAxisIndex];
      array.push(serie.data || []);
    });
    this.coordinateControl.handleXAxisChange();
  }

  public clearOperateCanvas() {
    const operateCanvasCtx = getCtx(this.operateCanvas);
    if (operateCanvasCtx) {
      operateCanvasCtx.save();
      operateCanvasCtx.clearRect(0, 0, this.width, this.height);
      operateCanvasCtx.restore();
      operateCanvasCtx.save();
    }
  }

  // public clearBarCanvas() {
  //   const barCanvasCtx = getCtx(this.barCanvas);
  //   if (barCanvasCtx) {
  //     barCanvasCtx.save();
  //     barCanvasCtx.clearRect(0, 0, this.width, this.height);
  //     barCanvasCtx.restore();
  //     barCanvasCtx.save();
  //   }
  // }

  public setOperateCanvasDirty(flag) {
    this.operateCanvasDirty = !!flag;
  }
  public isOperateCanvasDirty() {
    return this.operateCanvasDirty === true;
  }

  public changeProgress(
    leftBtnValue,
    rightBtnValue,
    bottomPercent = undefined,
    topPercent = undefined,
    newStartIndex = undefined,
    newEndIndex = undefined,
  ) {
    let leftValue = leftBtnValue;
    let rightValue = rightBtnValue;
    if (leftBtnValue.left !== undefined && leftBtnValue.right) {
      if (!this.optionManager.showResetBtn()) {
        return;
      }
      if (this.coordinateControl == leftBtnValue.coordinateControl) {
        // 保存缩放的比例
        if (this.optionManager.showResetBtn()) {
          TCharts.setDataZoom(this.groupId, { start: leftValue, end: rightValue });
        }
        return;
      }
      leftValue = leftBtnValue.left;
      rightValue = leftBtnValue.right;
    }
    const oldLeftValue = this.progressBar.getLeftBtnValue();
    const oldRightValue = this.progressBar.getRightBtnValue();
    let hasChange = false;
    const coordinate = this.coordinateControl.coordinate;
    const horizontalAxis = coordinate.getHorizontalAxisByIndex(0);
    const verticalAxisForZoom = coordinate.getVerticalAxisByIndex(0);
    // 双数值轴（散点图）暂不支持 dataZoom：类目索引窗口与纵向数值缩放两种语义都不适用
    if (horizontalAxis?.isValueAxis() && verticalAxisForZoom?.isValueAxis()) {
      return;
    }
    // fix me
    const valueAxisReceiveZoom = horizontalAxis?.isValueAxis();
    let valueBeenZoom = false;
    // 类目的轴缩放的处理 valueAxisReceiveZoom为true
    if (!valueAxisReceiveZoom) {
      const zoomValueHasChange = () => (oldLeftValue !== leftBtnValue || oldRightValue !== rightBtnValue);
      if (zoomValueHasChange()) {
        hasChange = true;
        this.progressBar.setLeftBtnValue(leftValue);
        this.progressBar.setRightBtnValue(rightValue);
        const xAxis = this.optionManager.getXAxisCount();
        const xAxisSize = xAxis - 1;
        // 设置optionManager的index范围，chartLineConvertor生成ChartLine时会受到optionManager的影响。
        const startIndex = newStartIndex >= 0 ? newStartIndex : Math.round(xAxisSize * leftValue);
        const endIndex = newEndIndex >= 0 ? newEndIndex : Math.round(xAxisSize * rightValue);
        this.optionManager.setIndexRange(startIndex, endIndex);
        const xAxisData = this.optionManager.getXAxisData(0);
        if (xAxisData.length >= endIndex - 1) {
          const startValue = xAxisData[startIndex];
          const endValue = xAxisData[endIndex];
          const dataZoomHandle = this.dispatchActionHandler.getDataZoomHandle();
          dataZoomHandle?.({
            type: 'dataZoom',
            // 缩放的开始位置的百分比，0 - 100
            start: leftValue,
            // 缩放的结束位置的百分比，0 - 100
            end: rightValue,
            // 缩放的开始位置x轴的数值。
            startValue,
            // 缩放的结束位置x轴的数值
            endValue,
          });
        }
      }
    } else {
      // 数值轴的缩放的处理
      if (coordinate) {
        const oldTopPercent = coordinate.getTopPercent();
        const oldBottomPercent = coordinate.getBottomPercent();
        if (oldBottomPercent !== bottomPercent || oldTopPercent !== topPercent) {
          hasChange = true;
          coordinate.setTopPercent(topPercent);
          coordinate.setBottomPercent(bottomPercent);
        }
      }
      valueBeenZoom = coordinate.valueHasZoom();
      // 等待坐标轴缩放完毕，发送事件
      setTimeout(() => {
        const scaleInfo = horizontalAxis.getScaleInfo();
        if (scaleInfo) {
          const { maxSupport, minSupport } = scaleInfo;
          const dataZoomHandle = this.dispatchActionHandler.getDataZoomHandle();
          dataZoomHandle?.({
            type: 'dataZoom',
            // 缩放的开始位置的百分比，0 - 100
            start: leftValue,
            // 缩放的结束位置的百分比，0 - 100
            end: rightValue,
            // 缩放的开始位置x轴的数值。
            startValue: minSupport,
            // 缩放的结束位置x轴的数值
            endValue: maxSupport,
          });
        }
      }, 10);
    }

    // 在操作canvas中，增加一个重置按钮
    const hideBtn = () => (leftValue === 0 && rightValue === 1 && valueBeenZoom !== true);
    const resetBtn = this.getResetBtn();
    if (hideBtn()) {
      resetBtn?.setVisible(false);
    } else {
      resetBtn?.setVisible(true);
    }
    if (this.eventHandler && hasChange) {
      this.eventHandler.dispatchBatchEvent(EventNameEnum.xAxisChange, undefined);
    }
  }

  public initResetBtn() {
    if (!this.optionManager.showResetBtn()) {
      return;
    }
    this.dependency.effect('ChartCore_initResetBtn', () => {
      const resetLabel = this.optionManager.getDataZoomResetLabel();
      const resetBtn = new BtnNode(RESET_BTN_ID, resetLabel);
      this.dataContainer.addAttachment(resetBtn);
      this.operatorLayer.add(resetBtn);
      const valueHasZoom = this.coordinateControl?.coordinate?.valueHasZoom() || false;
      if (
        this.progressBar.getLeftBtnValue() == 0
      && this.progressBar.getRightBtnValue() === 1
      && valueHasZoom === false
      ) {
        resetBtn.setVisible(false);
      }
      return () => {
        this.operatorLayer.remove(resetBtn);
        this.dataContainer.removeAttachment(resetBtn);
      };
    });
  }

  public transformResetBtn() {
    // 绘制“重置按钮”
    const resetBtn: BtnNode = this.getResetBtn();

    if (resetBtn) {
      const btnRect = resetBtn.getRect();
      if (btnRect && this.coordinateControl.getCoordinate()) {
        const coordinateRect = this.coordinateControl.getCoordinate().getCoordinateRect();
        if (validateRect(coordinateRect)) {
          resetBtn.setLocation({ x: coordinateRect.x + coordinateRect.width - btnRect.width, y: coordinateRect.y });
          resetBtn.dirtyItself();
        }
      }
    }
  }

  /**
   * 获取坐标轴变换信息
   * @param xAxisIndex
   * @param yAxisIndex
   * @param max
   * @returns
   */
  public getCoordinateInfo(xAxisIndex, yAxisIndex) {
    return this.coordinateControl.getCoordinateInfo(xAxisIndex, yAxisIndex);
  }
  // 向图表发送事件
  public dispatchAction = function (action: any) {
    this.dispatchActionHandler.dispatchAction(action, {
      dataContainer: this.dataContainer,
      bottomCanvas: this.bottomCanvas,
      middleCanvas: this.middleCanvas,
      height: this.parentDom.clientHeight || this.height,
      width: this.parentDom.clientWidth || this.width,
      handleHoverListener: this.handleHoverListener,
      modifyClickPointHandle: this.modifyClickPointHandle,
      network: this.network,
    });
  };
  // 监听图表的事件, 绑定事件处理函数。
  public on = function (eventName, query, handler) {
    this.dispatchActionHandler.on(eventName, query, handler);
  };
  // 解绑事件处理 (eventName: string, handler?: Function)
  public off = function (eventName, handler) {
    this.dispatchActionHandler.off(eventName, handler);
  };

  public setGroupId = function (groupId) {
    this.groupId = groupId;
    this.coordinateControl.setGroupId(groupId);
    // Event.removeAll(EVENT_IDS.mousemove, this.groupMousemoveHandler.bind(this));
    Event.listen(
      EVENT_IDS.mousemove,
      (e) => {
        const rect = {
          top: this.topCanvas ? this.topCanvas.getBoundingClientRect().top : 0,
          height: this.topCanvas ? this.topCanvas.height : 0,
        };

        // 在viewPort中的图表才tooltip联动
        const isVisible = (rect.top + rect.height > 0 && rect.top + rect.height < window.innerHeight)
          || (rect.top > 0 && rect.top < window.innerHeight);
        if (!isVisible) {
          return;
        }
        this.groupMousemoveHandler(e);
      },
      groupId,
      this.instanceId,
    );
    const mouseleaveGroupId = 'mouseleaveGroupId';
    TCharts.connect(mouseleaveGroupId);
    // Event.remove(EVENT_IDS.mouseleave, this._clearTopCanvas.bind(this), mouseleaveGroupId);
    Event.listen(
      EVENT_IDS.mouseleave,
      (event) => {
        this.clearMarkPointAnimation();
        this.clearTopCanvas(event, this.tooltip, event.chartUniqId);
      },
      mouseleaveGroupId,
      this.instanceId,
    );
    const dataZoomGroupId = 'dataZoomGroupId';
    TCharts.connect(dataZoomGroupId);
    Event.listen(EVENT_IDS.dataZoom, this.changeProgress, dataZoomGroupId, this.instanceId);
    const dataZoomResetGroupId = 'dataZoomResetGroupId';
    TCharts.connect(dataZoomResetGroupId);
    Event.listen(EVENT_IDS.dataZoomReset, this.changeProgress, dataZoomResetGroupId, this.instanceId);
    TCharts.setDataZoom(dataZoomResetGroupId, { start: 0, end: 1 });
    if (this.groupId) {
      const datazoom = TCharts.getDataZoom(this.groupId);
      if (!datazoom) {
        return;
      }
      this.changeProgress(datazoom.start, datazoom.end);
    }
  };

  /**
   * 记录鼠标点击坐标
   * @param point
   */
  public modifyClickPointHandle = function (point) {
    this.posClick = new PrimitivePoint();
    this.posClick.x = point.x;
    this.posClick.y = point.y;
    this.triggerTopLayerRedraw();
  };

  public groupMousemoveHandler = function (data) {
    let xAxisIndex = 0;
    if (data.items?.length > 0 && data.count > 1) {
      const xAxis = this.optionManager.getXAxisCount();
      const xAxisSize = xAxis - 1;
      xAxisIndex = Math.round((xAxisSize * data.items[0].dataIndex) / (data.count - 1));
    }
    const pipelines = this.dataContainer.getPipelines();
    for (let j = 0; j < pipelines.length; j++) {
      const pipeline = pipelines[j];
      let haveFind = false;
      const chartType = pipeline?.getSeriesType?.();
      if (chartType === ChartTypeEnum.line.valueOf()) {
        const pointInfo = pipeline.getPointInfoByIndex(xAxisIndex);
        if (pointInfo) {
          const { point } = pointInfo;
          if (point) {
            if (data.chartUniqId !== this.chartUniqId && data.curGroupId === this.groupId) {
              this.handleHoverListener(null, point, true);
            }
            haveFind = true;
          }
        }
        if (haveFind) {
          break;
        }
      }
    }
  };

  hideTooltip() {
    // 通过setTimeout关闭tooltip（移出图表区域时隐藏；移到 tooltip 容器上由其 mouseenter 取消隐藏）
    this.tooltip?.mouseLeave();
    // 纯 click 模式：高亮点与 tooltip 同周期延迟清除，给鼠标移入 enterable tooltip 保活的机会
    if (
      this.optionManager?.isTooltipTriggerOnlyClick?.()
      && checkPoint(this.pickedElement?.getHoverPosition?.())
    ) {
      this.schedulePickedClear();
    }
  }
  stopHideTooltip() {
    // 取消关闭tooltip的setTimeout
    this.tooltip?.clearTimer();
    // 鼠标进入 tooltip 容器：同时取消高亮点的延迟清除
    this.clearPickedLeaveTimer();
  }

  /** 延迟清除点击选中的高亮点与 tooltip（延迟期间可被 stopHideTooltip 取消以保活）。 */
  private schedulePickedClear() {
    this.clearPickedLeaveTimer();
    this.pickedLeaveTimer = setTimeout(() => {
      this.pickedLeaveTimer = null;
      this.clearPickedElement();
    }, 300);
  }
  private clearPickedLeaveTimer() {
    if (this.pickedLeaveTimer) {
      clearTimeout(this.pickedLeaveTimer);
      this.pickedLeaveTimer = null;
    }
  }

  public initContainerListener() {
    addEventListenerWrapper(this.container, 'mousedown', this.eventHandler.mousedownListener);
    addEventListenerWrapper(this.container, 'mouseup', this.eventHandler.mouseupListener);
    addEventListenerWrapper(this.container, 'mouseleave', this.eventHandler.mouseleaveListener);
    addEventListenerWrapper(this.container, 'mousemove', this.eventHandler.mousemoveListener);
    addEventListenerWrapper(this.container, 'mousewheel', this.eventHandler.mousewheelListener);
    addEventListenerWrapper(this.container, 'mouseenter', this.eventHandler.mouseenterListener);
    addEventListenerWrapper(this.container, 'dblclick', this.handleDbclickListener);
    // click 不再监听原生事件：原生 click 在拖拽（mousedown+移动+mouseup）后同样会触发，
    // 导致拖拽被误判为点击。改为在 EventHandler.mouseupListener 中按位移/时长阈值合成
    // （对齐 v2 MR!359 feat(topo): 把节点的click逻辑与拖拽逻辑区分开）
    // addEventListenerWrapper(this.container, 'click', this.eventHandler.clickListener);
  }

  public detachContainerListener() {
    removeEventListenerWrapper(this.container, 'dblclick', this.handleDbclickListener);
    removeEventListenerWrapper(this.container, 'mousedown', this.eventHandler.mousedownListener);
    removeEventListenerWrapper(this.container, 'mouseup', this.eventHandler.mouseupListener);
    removeEventListenerWrapper(this.container, 'mouseleave', this.eventHandler.mouseleaveListener);
    removeEventListenerWrapper(this.container, 'mouseenter', this.eventHandler.mouseenterListener);
    removeEventListenerWrapper(this.container, 'mousemove', this.eventHandler.mousemoveListener);
    removeEventListenerWrapper(this.container, 'mousewheel', this.eventHandler.mousewheelListener);
    // 与 initContainerListener 对称：原生 click 已不再注册，无需移除
    // removeEventListenerWrapper(this.container, 'click', this.eventHandler.clickListener);
  }

  /**
   * 初始化事件监听
   */
  public initEventListener() {
    const array: Array<{ name: string; callback: (_event: any) => void }> = [];

    array.push({ name: 'mousedown', callback: event => this.progressBar?.mousedownListener(event) });
    array.push({ name: 'click', callback: this.handleMouseClickListener });
    array.push({ name: 'mousemove', callback: event => this.progressBar?.mousemoveListener(event) });
    array.push({ name: 'mouseup', callback: _event => this.progressBar?.mouseupListener() });
    array.push({ name: 'mouseleave', callback: _event => this.progressBar?.mouseleaveListener() });
    array.push({ name: 'mouseleave', callback: (event) => {
      this.clearMarkPointAnimation();
      const pipelines = this.dataContainer.getPipelines();
      TooltipControl.cancelConcert(pipelines, null);
      // visualMap hoverBold 已从 tooltip 链路剥离（P1-3 收口），mouseleave 独立清除
      clearAllVisualMapHoverBold(pipelines);
      this.clearTopCanvas(event, this.tooltip, this.chartUniqId);
      const x = ((event as any).offsetX || (event as any).layerX) + this.topCanvas.getBoundingClientRect().left;
      const y = ((event as any).offsetY || (event as any).layerY) + this.topCanvas.getBoundingClientRect().top;
      // const width = this.topCanvas.getBoundingClientRect().width;
      // 从底部移出时不触发回调
      Event.trigger(EVENT_IDS.leaveChart, { position: { x, y } });
      const getLeaverHandle = this.dispatchActionHandler.getLeaverHandle();
      getLeaverHandle?.();
      this.mouseoverTime && clearTimeout(this.mouseoverTime);
      if (this.groupId) {
        Event.trigger(EVENT_IDS.mouseleave, { chartUniqId: this.chartUniqId }, 'mouseleaveGroupId');
      }
    } });
    array.push({ name: 'mouseleave', callback: () => {
      this.leaveCanvas();
    } });
    array.push({ name: 'mouseleave', callback: event => this.toolbox?.handleMouseLeave(event) });
    // 图表的hover事件，处理tooltip等
    array.push({ name: 'mousemove', callback: this.handleHoverListener });
    // series.emphasis.focus 折线自身 hover 联动淡化（独立于 tooltip.triggerOn，对齐 ECharts 解耦）
    array.push({ name: 'mousemove', callback: event => this.handleSeriesFocusHover(event) });
    // visualMap.pieces[i].hoverBold 分段加粗（独立于 tooltip.triggerOn，P1-3 收口）
    array.push({ name: 'mousemove', callback: event => this.handleVisualMapHoverBold(event) });
    array.push({ name: 'mousemove', callback: event => this.toolbox?.handleMouseMove(event) });
    // this.eventHandler.registerListener('mousemove', this._handleHBMouseMove);
    // this.eventHandler.registerListener('mousedown', (event) => {
    //   this.legendClick(event);
    // });
    array.push({ name: 'mousedown', callback: (event) => {
      const pos = getEventPosition(event);
      this.swimLaneManager.tableRender.onMouseDown(pos.x, pos.y);
    } });
    array.push({ name: 'mousedown', callback: event => this.toolbox?.handleMouseDown(event) });
    // 移动端触摸开始：清理上一次 hover/tooltip，避免拖拽过程中残留悬浮高亮和提示框
    array.push({ name: 'touchstart', callback: () => this.handleTouchStart() });

    array.push({ name: 'propertyChange', callback: (param) => {
      this.onPropertyChange(param);
    } });
    const dataZoom = this.optionManager.getDataZoom();
    array.push({
      name: 'mousewheel', callback: (event) => {
        // HBar 虚拟滚动优先消费滚轮事件（对齐 v2 b6a0e452，v2 落在 chart.ts，
        // master 的鼠标事件注册全在 chart-core.ts，所以改这里）
        if (dispatchHBarScrollEvent(this.dataContainer.getPipelines(), 'wheel', event)) {
          setDomVisible(this.tipContainer, false);
          return;
        }
        if (dataZoom) {
          this.coordinateRegionWheelListener(event);
        }
        setDomVisible(this.tipContainer, false);
      },
    });
    // HBar 虚拟滚动：滚动条拖拽（对齐 v2 b6a0e452）
    array.push({ name: 'mousedown', callback: _event => dispatchHBarScrollEvent(this.dataContainer.getPipelines(), 'down', _event) });
    array.push({ name: 'mousemove', callback: _event => dispatchHBarScrollEvent(this.dataContainer.getPipelines(), 'move', _event) });
    array.push({ name: 'mouseup', callback: _event => dispatchHBarScrollEvent(this.dataContainer.getPipelines(), 'up', _event) });
    // 'leave'（不是 'up'）：移出图表时除了结束拖拽，还要清掉滚动条 hover 态
    // （对齐 v2 8e8981e3）
    array.push({ name: 'mouseleave', callback: _event => dispatchHBarScrollEvent(this.dataContainer.getPipelines(), 'leave', _event) });
    array.push({ name: 'mousedown', callback: event => this.coordinateControl?.handleMouseDownForDrag(event) });
    array.push({ name: 'mousemove', callback: event => this.coordinateControl?.handleMouseMoveForDrag(event) });
    array.push({ name: 'mouseup', callback: event => this.coordinateControl?.handleMouseUpForDrag(event) });
    array.push({ name: 'mouseleave', callback: _event => this.coordinateControl?.handleMouseLeaveForDrag() });


    array.push({ name: 'mousedown', callback: (event) => {
      handleClickForChart(this, event);
    } });


    this.dependency.effect('ChartCore_initEventListener', () => {
      array.forEach(item => this.eventHandler.registerListener(item.name, item.callback));
      return () => {
        array.forEach(item => this.eventHandler.unRegisterListener(item.name, item.callback));
      };
    });


    this.dependency.effect('bind_batch_event', () => {
      const batchArray = [];
      batchArray.push({
        eventName: EventNameEnum.sizeChange, listener: () => {
          this.afterSizeChange();
        },
      });
      batchArray.push({ eventName: EventNameEnum.xAxisChange, listener: () => {
        this.setOperateCanvasDirty(true);
        this.handleXAxisChange();
      },
      });
      batchArray.push({ eventName: EventNameEnum.coordinateChange, listener: () => {
        this.transformChart();
        this.initTopLayer();
      },
      });
      batchArray.push({ eventName: EventNameEnum.dirtyAll, listener: () => {
        this.refresh();
      },
      });

      batchArray.forEach((item) => {
        this.eventHandler.registerBatchEventListener(item.eventName, item.listener);
      });

      return () => {
        batchArray.forEach((item) => {
          this.eventHandler.unRegisterBatchEventListener(item.eventName, item.listener);
        });
      };
    }, [this.eventHandler]);
  }

  /**
   * 处理属性变更
   * @param param
   */
  public onPropertyChange(param) {
    if (param.type === 'dirtyAll') {
      // this.dataContainer.getPipelines().forEach((pipe) => {
      //   this.dataContainer.dirty(pipe);
      // });
      // this.dataContainer.layer.repaintAll();
    } else if (param) {
      this.propertyChangeHandler.handle(param);
    }
  }

  /**
   * 图例点击
   * @param event
   * @returns
   */

  public legendClickAction(event) {
    if (!event) {
      return;
    }
    const x = event.offsetX || event.layerX;
    const y = event.offsetY || event.layerY;
    const item = this.legend.getLegendItemByPos(x, y);
    if (item) {
      const name = item.getName();
      item.setDisable(!item.isDisable());
      if (typeof item.onClick === 'function') {
        item.onClick();
      }

      const chartLine = this.dataContainer.getPipelineByName(name);
      if (chartLine) {
        const inVisible = item.isDisable() == true;
        chartLine.setVisible(!inVisible);
      }
      this.legend.refresh();
    }
  }

  /**
   * emphasis.focus 联动淡化的通用 hover 总线。
   * core 侧只保留 name 进/name 出的入口；具体淡化逻辑下沉到
   * widget/chartLine/FocusHandler.ts（applySeriesFocus / detectSeriesFocusHover），
   * 避免 core 对 widget 内部字段的 instanceof 依赖继续扩散。
   */
  private prevLegendHoverName: string | null = null;
  private prevLineHoverName: string | null = null;

  public legendHoverAction(hoverName: string | null) {
    if (this.prevLegendHoverName === hoverName) return;
    this.prevLegendHoverName = hoverName;
    this.applySeriesFocus();
  }

  public lineHoverAction(hoverName: string | null) {
    if (this.prevLineHoverName === hoverName) return;
    this.prevLineHoverName = hoverName;
    this.applySeriesFocus();
  }

  /** 折线 hover 优先，图例 hover 兜底，调用下沉的 chartLine 侧实现。 */
  private applySeriesFocus() {
    chartLineApplySeriesFocus({
      optionManager: this.optionManager,
      dataContainer: this.dataContainer,
      hoverName: this.prevLineHoverName ?? this.prevLegendHoverName,
    });
  }

  /**
   * series.emphasis.focus === 'series' 的折线自身 hover 联动淡化（独立 mousemove 响应）。
   * 独立于 tooltip.triggerOn：无论 'mousemove' / 'click' / 'none'，折线 hover 都能触发淡化。
   * 对齐 ECharts 的 focus/triggerOn 解耦语义。
   */
  public handleSeriesFocusHover(event) {
    if (!chartLineHasSeriesEmphasisFocus(this.optionManager)) return;
    const pipelines = this.dataContainer?.getPipelines?.() || [];
    const ctx = getCtx(this.topCanvas);
    if (!ctx) return;
    const { x, y } = getEventPosition(event);
    // 移出坐标区：复位淡化
    const region = this.coordinateControl.getCoordinate()?.getCoordinateRect?.();
    if (region && !isInRect(region, x, y)) {
      this.lineHoverAction(null);
      return;
    }
    this.lineHoverAction(chartLineDetectSeriesFocusHover(pipelines, ctx, { x, y }));
  }

  /**
   * visualMap.pieces[i].hoverBold 分段加粗（独立 mousemove 响应，P1-3 收口）。
   * 从 tooltip 显示链路剥离：无论 tooltip.triggerOn 为 'mousemove' / 'click' / 'none',
   * 鼠标移动均能驱动 hoverBold 命中/清除，与 ECharts 的 focus/triggerOn 解耦语义一致，
   * 与 handleSeriesFocusHover 对齐。
   *
   * 短路优化：由 optionManager.hasVisualMapHoverBold() 聚合缓存驱动
   */
  public handleVisualMapHoverBold(event) {
    if (!this.optionManager?.hasVisualMapHoverBold?.()) return;
    const pipelines = this.dataContainer?.getPipelines?.() || [];
    const ctx = getCtx(this.topCanvas);
    if (!ctx) return;
    const { x, y } = getEventPosition(event);
    // 移出坐标区：清除所有折线的 hoverBold
    const region = this.coordinateControl.getCoordinate()?.getCoordinateRect?.();
    if (region && !isInRect(region, x, y)) {
      clearAllVisualMapHoverBold(pipelines);
      return;
    }
    detectVisualMapHoverBold(pipelines, ctx, { x, y });
  }

  /**
   * 点击触发 tooltip（对齐 ECharts tooltip.triggerOn='click'）：
   * 仅在"纯 click 模式"（triggerOn='click'，不含 mousemove）启用；
   * 'mousemove|click' 下 hover 已负责 tooltip，表现与 'mousemove' 一致，不走常驻。
   */
  private handleClickTriggerTooltip(
    pipelines: any[],
    x: number,
    y: number,
    event: any,
  ) {
    if (!this.optionManager.isTooltipTriggerOnlyClick()) {
      return;
    }
    this.clearPickedLeaveTimer();
    // 取消旧动画，避免旧高亮残留
    TooltipControl.cancelConcert(pipelines, null);
    const oldPos = this.pickedElement?.getHoverPosition?.();
    if (checkPoint(oldPos)) {
      this.pickedElement.setHoverPosition(null);
      this.pickedElement.setHoverData(null);
    }
    this.hoverLocalElement?.setHoverPosition?.(null);
    this.hoverLocalElement?.setHoverData?.(null);

    const ctx = getCtx(this.topCanvas);
    // 与 v2(5105498d) 的差异：v2 监听原生 click（在 mouseup 之后触发），此刻 coordinate 拖拽的
    // isPress 已被 mouseup 复位，needStopShowTip() 为 false，tooltip 能正常弹出；
    // master 对齐 MR!359（EventHandler.mouseupListener 中「先合成 click 再派发 mouseup」）后，
    // 合成 click 运行时 mouseup 尚未派发、isPress 仍为 true，needStopShowTip() 会抑制 tooltip。
    // 故延迟到下一 tick（mouseup 派发完成、isPress 已复位）再弹出，等价还原 v2 的行为。
    if (this.pickedShowTimer) {
      clearTimeout(this.pickedShowTimer);
    }
    this.pickedShowTimer = setTimeout(() => {
      this.pickedShowTimer = null;
      if (!this.topCanvas || !this.optionManager.isTooltipTriggerOnlyClick()) {
        return;
      }
      // 高亮数据点（常驻）+ 弹出 tooltip
      this.tooltipConcert(ctx, pipelines, x, y, false, true, {
        event,
        isClickTrigger: true,
        tooltip: this.optionManager.getFromOption('tooltip'),
      });
      this.triggerTopLayerRedraw();
    }, 0);
  }

  /**
   * 清除点击选中的高亮点与 tooltip
   */
  public clearPickedElement() {
    // 取消待定的延迟清除定时器，避免清除后 timer 残留再次触发
    this.clearPickedLeaveTimer();
    // 取消待定的延迟弹出，避免清除后 timer 残留把 tooltip 又弹回来
    if (this.pickedShowTimer) {
      clearTimeout(this.pickedShowTimer);
      this.pickedShowTimer = null;
    }
    // 取消可能仍在逐帧绘制高亮圆点的动画，避免关闭后旧点残留
    TooltipControl.cancelConcert(this.dataContainer?.getPipelines?.() || [], null);
    if (this.pickedElement) {
      this.pickedElement.setHoverPosition(null);
      this.pickedElement.setHoverData(null);
      this.triggerTopLayerRedraw();
    }
    if (!(this.tooltip as any).enterable) {
      this.tooltip?.hide?.();
    } else {
      this.tooltip?.hideEnterableTooltip?.();
    }
  }

  /**
   * 鼠标移动出chart容器DOM范围
   */
  public leaveCanvas() {
    this.hideTooltip();
    this.clearHoverState();
  }

  private clearHoverState() {
    // 鼠标离开 canvas 时，复位 series.emphasis.focus 的联动淡化
    this.lineHoverAction(null);
    this.legendHoverAction(null);
    this.hoverList.forEach((id) => {
      const pipeline = this.dataContainer.getPipelineById(id);
      if (pipeline?.onLeave) {
        pipeline.onLeave();
      }
    });
    this.hoverList = [];
  }

  /**
   * 移动端触摸开始：清理上一次 hover/tooltip。
   * 触摸拖拽不会派发 mousemove，因此不能依赖 mouseleave/mousemove 来清理，
   * 否则上一次点击的提示框会一直残留到本次拖拽结束。
   */
  public handleTouchStart() {
    this.clearTopCanvas(undefined, {}, undefined, true);
    this.clearHoverState();
  }
  /**
   * 处理鼠标双击
   * @param event
   */
  public handleDbclickListener(event) {
    const x = event.offsetX || event.layerX;
    const y = event.offsetY || event.layerY;
    this.clearTopCanvas();
    const pipelines = this.dataContainer.getPipelines();
    // 判断对象是否被选中
    ClickEventControl.concert(
      pipelines,
      {
        point: { x, y },
        groupId: this.dispatchActionHandler.getClickGroupId(),
        lineClickGroupId: this.dispatchActionHandler.getLineClickGroupId(),
        dataContainer: this.dataContainer,
        optionManager: this.optionManager,
        coordinateControl: this.coordinateControl,
        clearTopCanvas: this.clearTopCanvas,
        network: this.network,
      },
      'dbClick',
    );
  }

  public handlePieSelect(event) {
    const { x, y } = getEventPosition(event);
    const pipelines = this.dataContainer.getPipelines();
    quicklyForEach(pipelines, (pipe) => {
      if (pipe instanceof ChartPieGroup) {
        pipe.handSelected(x, y, (param: ChartPie[]) => {
          const pieDatas = [];
          param?.forEach((item) => {
            const data = item.getData() || {};
            pieDatas.push({ ...data });
          });
          this.dispatchActionHandler.selectchangeHandle?.(pieDatas);
        });
      }
    });;
  }

  private getResetBtn(): BtnNode | undefined {
    // 判断是否点击操作reset按钮
    const attachments = this.dataContainer.getAttachments();
    const btn = quicklyFindInArray(attachments, (item) => {
      if (item.id == RESET_BTN_ID) {
        return item;
      }
    });
    return btn;
  }

  /**
   * 处理鼠标click
   * @param event
   */
  public handleMouseClickListener(event) {
    const region = this.getCoordinateRegion();
    const { x, y } = getEventPosition(event);
    this.handlePieSelect(event);
    this.clearMarkPointAnimation();
    // this.clearTopCanvas();
    const pipelines = this.dataContainer.getPipelines();


    const resetBtn = this.getResetBtn();
    const btnRect = resetBtn?.getRect?.();
    if (isInRect(btnRect, x, y) && resetBtn?.isVisible?.()) {
      this.changeProgress(0, 1, 0, 1);
      resetBtn.setVisible(false);
      TCharts.setDataZoom(this.groupId, { start: 0, end: 1 });
      if (this.groupId) {
        Event.trigger(EVENT_IDS.dataZoomReset, { left: 0, right: 1, coordinateControl: this.coordinateControl });
      }
    }

    // 处理toplayer中元素的点击事件
    const list: List<IRenderItem> = this.topLayer.list.clone().inverse();
    quicklyFindInArray(list.data, (item) => {
      if (item?.isVisible?.() && isFun(item?.onClick) && item?.isHover?.({ x, y })) {
        item.onClick(item.data);
        return true;
      };
    });
    const pickedMarkArray = buildPickedMarkForBackground({ chart: this, pos: { x, y } });
    this.clickIndex = undefined;
    quicklyForEach(pickedMarkArray, (item: PickMark) => {
      if (item?.dataIndex >= 0) {
        this.clickIndex = item.dataIndex;
      }
    });

    if (region && isInRect(region, x, y) && this.optionManager.getFromOption('xAxis')) {
      const data = this.handleLineHoverData(x, y, pipelines);
      const datas: any = [];
      datas.push(data);
      if (
        pipelines
        && pipelines.length > 0
        && (Event.hasListen(EVENT_IDS.click) || Event.hasListen(EVENT_IDS.lineClick))
      ) {
        // 发送click事件
        if (Event.hasListen(EVENT_IDS.click)) {
          Event.trigger(EVENT_IDS.click, { ...data, groupId: this.dispatchActionHandler.getClickGroupId() });
        }
        ClickEventControl.concert(pipelines, {
          point: { x, y },
          // clearTopCanvasRect: this._clearTopCanvasRect.bind(this),
          clearTopCanvasRect: () => {
            // 仅修改重绘标志
            this.triggerTopLayerRedraw();
          },
          handleLineHoverData: this.handleLineHoverData.bind(this),
          groupId: this.dispatchActionHandler.getClickGroupId(),
          lineClickGroupId: this.dispatchActionHandler.getLineClickGroupId(),
          event,
          rect: {
            top: this.topCanvas.getBoundingClientRect().top,
            left: this.topCanvas.getBoundingClientRect().left,
            width: this.topCanvas.width,
            height: this.topCanvas.height,
          },
          dataContainer: this.dataContainer,
          optionManager: this.optionManager,
          coordinateControl: this.coordinateControl,
          clearTopCanvas: this.clearTopCanvas,
          network: this.network,
        });
      }
      // tooltip.triggerOn='click'：点击坐标区任意位置，弹出该 x 处的 tooltip 并常驻高亮数据点
      this.handleClickTriggerTooltip(pipelines, x, y, event);
    } else {
      // 点击坐标区外：纯 click 模式下清除点击选中的高亮与 tooltip
      if (this.optionManager.isTooltipTriggerOnlyClick()) {
        this.clearPickedElement();
      }
      ClickEventControl.concert(pipelines, {
        point: { x, y },
        groupId: this.dispatchActionHandler.getClickGroupId(),
        lineClickGroupId: this.dispatchActionHandler.getLineClickGroupId(),
        dataContainer: this.dataContainer,
        optionManager: this.optionManager,
        coordinateControl: this.coordinateControl,
        clearTopCanvas: this.clearTopCanvas,
        network: this.network,
      });
    }
  }

  /**
   * topLayer重绘
   */
  public triggerTopLayerRedraw() {
    this.topLayer.repaintAll();
  }

  /**
   * 处理鼠标在chart容器DOM 的hover事件
   * @param event
   * @param point
   * @param isFromConnect
   * @returns
   */

  public handleHoverListenerFun(event, point, isFromConnect = false) {
    const ctx = getCtx(this.topCanvas);
    if (!ctx) {
      return;
    }
    // P1-3：tooltip 显示门禁。triggerOn 不含 'mousemove'（即 'click' / 'none'）时，
    // 仅跳过 tooltip 的「显示」动作（markPoint / tooltipConcert 等）；
    // 非 tooltip 的 hover 维护（饼图 onEnter/Leave、swimLane、联动 mousemove、
    // topLayer hover 任务）仍恒执行，与 ECharts 的 focus/triggerOn 解耦语义一致。
    // 注：visualMap hoverBold / series.emphasis.focus 已拆为独立 mousemove 监听
    //    （handleVisualMapHoverBold / handleSeriesFocusHover），与本门禁解耦。
    const skipTooltipShow = !this.optionManager.isTooltipTriggerOnMousemove?.();

    const coordinateRect = this.coordinateControl.getCoordinate()?.getCoordinateRect?.();
    const coordinateRegion = coordinateRect;
    let x = 0;
    let y = 0;
    if (point) {
      x = point.x;
      y = point.y;
    } else {
      const eventPos = getEventPosition(event);
      x = eventPos.x;
      y = eventPos.y;
    }

    let isCancel = false;
    let singleData;
    let tooltipObj;
    const list = this.topLayer.list.clone();
    const newList = [];
    const hoveElement = quicklyFindInArray(list.data, (item) => {
      if (item) {
        if (isFun(item.isInHover) && item.isInHover({ x, y })) {
          return item;
        }
      }
    });

    if (hoveElement) {
      const data = hoveElement.data;
      singleData = data;
      tooltipObj = hoveElement.tooltipConfig;
      isCancel = true; // 判断是否阻止pipeline的默认tootlip,
    }

    const  { waitLeave: waitLeaveList, keep, waitHover: waitHoverList } = queryHoverData(
      newList,
      cloneArray(this.hoverElementTaskList),
      (element, item) => element.target == item.target,
    );

    const pipelines = this.dataContainer.getPipelines();
    const datas: any = [];
    // 如果之前鼠标在坐标轴区域内，那么允许handletooltip的范围大些(coordinateRegion > coordinateRect, 因为coordinateRegion包括文本)
    const rect = this.handleTooltipInCoordinateRegion ? coordinateRegion : coordinateRect;
    if (isInRect(rect, x, y) && this.optionManager.getFromOption('xAxis')) {
      this.handleTooltipInCoordinateRegion = true;
      const data = this.handleLineHoverData(x, y, pipelines);
      // 发送鼠标滑动事件。包含鼠标滑动位置 和 图表的groupId
      if (!point) {
        // 目前只有折线图，支持相同groupId 一起联动
        if (pipelines?.[0]?.getSeriesType?.() === ChartTypeEnum.line.valueOf()) {
          if (this.groupId && !isFromConnect) {
            Event.trigger(EVENT_IDS.mousemove, {
              ...data,
              count: this.optionManager.getXAxisCount(),
              chartUniqId: this.chartUniqId,
              curGroupId: this.groupId,
            });
          }
        }
      }
    } else {
      this.handleTooltipInCoordinateRegion = false;
    }
    /**
     * 饼图hover
     */
    const pieHoverHandle = () => {
      const list: Array<String> = [];
      const oldHoverList = this.hoverList.concat();
      pipelines.forEach((pipeline) => {
        if (pipeline instanceof ChartPieGroup) {
          const isHover = pipeline.getHover(x, y, datas);
          if (isHover) {
            const id = pipeline.getId();
            if (id) {
              list.push(id);
            }
          }
        }
      });
      const legendItem: any = (this.legend.localElement as any)?.getLegendItemByPos?.(event);
      if (legendItem) {
        // 鼠标悬浮在图例上时
        const id = legendItem.getId();
        const pipeline = this.dataContainer.getPipelineById(id);
        const data: any = { items: [] };
        if (pipeline instanceof ChartPie && pipeline.getParent()) {
          const parent = pipeline.getParent();
          parent.setLabelParam(null);
          const parentId = parent.getId();
          if (parentId && list.indexOf(parentId) < 0) {
            list.push(parentId);
          }
          if (!legendItem.isDisable()) {
            list.push(id);
            const info = pipeline.buildTooltipInfo();
            data.items.push(info);
            parent.setLabelParam(info);
            datas.push(data);
          }
        }
      }

      const tempHoverManager = new HoverManager();
      tempHoverManager.set(list, oldHoverList);
      tempHoverManager.calculate();
      tempHoverManager.callLeave((id) => {
        const pipeline = this.dataContainer.getPipelineById(id);
        if (pipeline?.onLeave) {
          pipeline.onLeave();
        }
      });
      tempHoverManager.callHover((id) => {
        const pipeline = this.dataContainer.getPipelineById(id);
        if (pipeline?.onEnter) {
          pipeline.onEnter();
        }
      });
      this.hoverList = list;
    };
    pieHoverHandle();

    this.swimLaneManager.onMouseMove(x, y);

    // ---- tooltip 显示门禁：'click' / 'none' 时跳过 tooltip/markPoint 显示，但保留 hover 任务更新 ----
    this.hoverElementTaskList = keep.concat(waitHoverList);
    waitLeaveList.forEach((ele) => {
      if (isFun(ele?.callback)) {
        ele.callback();
      }
    });
    if (skipTooltipShow) {
      this.stopHideTooltip();
      return;
    }

    if (this.markPointAnimation) {
      this.markPointAnimation.cancel();
      this.markPointAnimation = null;
    }
    this.clearMarkPointAnimation();
    this.clearTopCanvas(undefined, {}, undefined, true);

    let willCallback = true;
    if (!event && point && !isFromConnect) {
      willCallback = false;
    }
    if (this.type !== 'topo') {
      this.tooltipConcert(
        ctx,
        pipelines,
        x, y,
        isFromConnect,
        willCallback,
        { isCancel, data: singleData, tooltip: tooltipObj, event },
      );
    } else {
      // 如果是拓扑图，包含的节点链路会比较多，tooltip采用悬停显示的方式，提升fps
      clearTimeout(this.hoverSetTimeout);
      this.hoverSetTimeout = setTimeout(() => {
        const pipes = this.dataContainer.getPipelines();
        this.tooltipConcert(ctx, pipes, x, y, isFromConnect, willCallback);
      }, 100);
    }
  }

  public tooltipConcert(ctx, pipelines, x, y, isFromConnect, willCallback, otherParam: any = {}) {
    const { isCancel, data, tooltip, event, isClickTrigger = false } = otherParam;
    // 点击态：高亮点绘制在 pickedElement 上（常驻），不写入 hoverLocalElement（会被 hover 清理）
    // review §6-P2-13：isClickTrigger 仅用于本方法内选择高亮绘制目标；
    // 不向 TooltipControl.concert 透传——下游各 TooltipHandler 无消费者，透传纯死代码
    const targetElement = isClickTrigger ? this.pickedElement : this.hoverLocalElement;
    TooltipControl.concert(pipelines, {
      point: { x, y },
      isCancel,
      data,
      coordinateRect: this.coordinateControl?.coordinate?.getCoordinateRect(),
      swimLaneRect: this.swimLaneManager.tableRender.getRect(),
      handleLineHoverData: this.handleLineHoverData.bind(this),
      optionManager: this.optionManager,
      chartUniqId: this.chartUniqId,
      groupId: this.groupId,
      network: this.network,
      chart: this,
      dispatchAction: this.dispatchAction.bind(this),
      // clearTopCanvasRect: this._clearTopCanvasRect.bind(this),
      clearTopCanvasRect: () => {
        // 使悬浮点无效化
        this.hoverLocalElement.setHoverPosition({} as PrimitivePoint);
        this.triggerTopLayerRedraw();
      },
      // drawMarkPoints: this._drawMarkPoints.bind(this),
      drawMarkPoints: (x, y, data, radius) => {
        targetElement.setHoverData(data);
        targetElement.setHoverPosition({ x, y });
        targetElement.setPointRadius(radius);
        this.triggerTopLayerRedraw();
      },
      drawSymbols: (points) => {
        this.drawSymbols(points);
      },
      coordinateControl: this.coordinateControl,
      radarManager: this.radarManager,
      ctx,
      event,
      parentDom: this.parentDom,
      handleTooltip: (point, items: TooltipData[]) => {
        this.handleTooltip(
          point.x,
          point.y,
          items,
          this.optionManager,
          { width: this.topCanvas?.width || 0, height: this.topCanvas?.height || 0 },
          isFromConnect,
          willCallback,
          tooltip,
        );
      },
    });
  }

  /**
   *鼠标滚轮监听
   * @param event
   * @returns
   */
  public coordinateRegionWheelListener(event) {
    let region = this.getCoordinateRegion();
    if (this.progressBar?.isVisible()) {
      const barRegion = this.progressBar.getRegion();
      region = mergeRect(region, barRegion);
    }
    const { x, y } = getEventPosition(event);
    if (event.stopPropagation) {
      event.stopPropagation();
    }
    if (event.preventDefault) {
      event.preventDefault();
    }
    if (this.markPointAnimation) {
      this.markPointAnimation.cancel();
      this.markPointAnimation = null;
    }
    if (isInRect(region, x, y)) {
      const delta = event.wheelDelta;
      let value = 0;
      if (Math.abs(delta) > 10) {
        value = delta / 120;
      } else {
        value = delta / 3;
      }
      if (value != 0) {
        const percent = this.getProperty('mousewheelSpeed') || 0.01;
        const leftValue = this.progressBar.leftBtnValue;
        const rightValue = this.progressBar.rightBtnValue;
        this.progressBar.setLeftBtnValue(leftValue + percent * value);
        this.progressBar.setRightBtnValue(rightValue - percent * value);
        this.clearTopCanvas();
        this.handleXAxisChange();
      }
    }
    return false;
  }

  public clearTopCanvas(event = null, tooltip = {}, chartUniqId = '', notHideTip = false) {
    // hover状态无效化
    this.hoverLocalElement?.setHoverPosition?.(null);
    // toplayer需要重绘
    this.triggerTopLayerRedraw();
    if (!(tooltip as any).enterable) {
      notHideTip && this.tooltip?.hide();
    } else if (!!this.topCanvas) {
      const pos = getEventPosition(event);
      const x = pos.x + this.topCanvas.getBoundingClientRect().left;
      const y = pos.y + this.topCanvas.getBoundingClientRect().top;
      const rect = {
        x: this.tipContainer?.getBoundingClientRect().x,
        y: this.tipContainer?.getBoundingClientRect().y,
        width: this.tipContainer?.getBoundingClientRect().width,
        height: this.tipContainer?.getBoundingClientRect().height,
      };
      const isInTip = isInRect({ ...rect, y: rect.y - 5 }, x, y) || isInRect({ ...rect, y: rect.y + 15 }, x, y);
      if (!isInTip) {
        notHideTip && this.tooltip?.hideEnterableTooltip();
      }
    }
    if (!this.topCanvas) {
      return;
    }
    const tooltipHideHandle = this.dispatchActionHandler.getTooltipHideHandle();
    if (chartUniqId && chartUniqId !== this.chartUniqId) {
      tooltipHideHandle?.();
    } else if (event) {
      const eventPos = getEventPosition(event);
      const x = eventPos.x;
      const y = eventPos.y;
      const { width } = this.topCanvas.getBoundingClientRect();
      // 从底部移出时不触发回调
      if (x && y && !(y > 5 && x > 5 && x < width)) {
        tooltipHideHandle?.({
          position: {
            x: x + this.topCanvas.getBoundingClientRect().left,
            y: y + this.topCanvas.getBoundingClientRect().top,
          },
        });
      }
    }
    // this._clearTopCanvasRect();
    this.triggerTopLayerRedraw();
  }

  // public _clearTopCanvasRect() {
  //   const ctx = getCtx(this.topCanvas);
  //   if (!ctx) {
  //     return;
  //   }
  //   const width = parseInt(this.topCanvas.width, 10);
  //   const height = parseInt(this.topCanvas.height, 10);
  //   ctx.save();
  //   if (window.devicePixelRatio < 1) {
  //     ctx.clearRect(0, 0, width * 2, height * 2);
  //   } else {
  //     ctx.clearRect(0, 0, width, height);
  //   }
  //   if (this.type === 'bar') {
  //     // 只有柱状图才有选中
  //     buildAndDrawPickedMark(ctx, this);
  //   }
  //   ctx.restore();
  // }

  public clearMarkPointAnimation() {
    if (this.markPointAnimation instanceof Animation) {
      this.markPointAnimation.cancel();
    }
    if (this.markPointAnimation) {
      this.markPointAnimation = null;
    }
  }

  public handleTooltip(
    x, y, datas: TooltipData[], optionManager, rect, isFromConnect = false,
    willCallback = true, customTooltipObj = undefined,
  ) {
    if (this.topCanvas) {
      const offset = 20;
      if (this.needStopShowTip() === true) {
        if (this.tooltip.enterable) {
          this.tooltip.hideEnterableTooltip();
        } else {
          this.tooltip.hide();
        }
        const tooltipHideHandle = this.dispatchActionHandler.getTooltipHideHandle();
        willCallback && tooltipHideHandle && tooltipHideHandle();
      } else {
        this.tooltip.coordinateRect = this.coordinateControl.coordinate?.getCoordinateRect?.();
        this.tooltip.coordinateRegionRect = this.getCoordinateRegion();
        const tooltipShowHandle = this.dispatchActionHandler.getTooltipShowHandle();
        const chartDom = this.container;
        willCallback
          && tooltipShowHandle
          && tooltipShowHandle({
            x,
            y,
            datas,
            offset,
            rect: {
              ...rect,
              left: chartDom.getBoundingClientRect().left,
              top: chartDom.getBoundingClientRect().top,
              bottom: chartDom.getBoundingClientRect().bottom,
              coordinateRect: this.tooltip.coordinateRect,
            },
            optionManager,
            isFromConnect,
            ctx: getCtx(this.middleCanvas),
          });
        if (!(this.tooltip as any).enterable) {
          this.tooltip.show(x, y, datas, offset, rect, optionManager, customTooltipObj);
        } else {
          this.tooltip.showEnterableTooltip(x, y, datas, offset, rect, optionManager, this.type);
        }
      }
    }
  }

  public needStopShowTip() {
    if (this.coordinateControl?.dragActionHandler?.isPress()) {
      return true;
    }
    return false;
  }

  public getCoordinateRegion() {
    return this.coordinateControl.getCoordinateRegion();
  }

  public refresh() {
    this.middleLayer.repaintAll();
    this.topLayer.repaintAll();
    this.bottomLayer.repaintAll();
  }
  public handleLineHoverData(x, y, pipelines, isClick = false) {
    const tipData: any = {};
    const items: any[] = [];
    const selectedPoints: any[] = [];
    tipData.items = items;
    tipData.selectedPoints = selectedPoints;
    tipData.items = [];
    let array: Array<{ chartLine: Pipeline; pointInfos: Array<PointInfo>; serieIndex: number; }> = [];
    if (pipelines) {
      for (let i = 0; i < pipelines.length; i++) {
        const chartLine: any = pipelines[i];
        if (chartLine?.isVisible()) {
          const chartType = chartLine.getSeriesType();
          let pointInfos: any;
          if (chartType === ChartTypeEnum.line.valueOf() || chartType === ChartTypeEnum.bar.valueOf()) {
            pointInfos = chartLine.getPointInfo(x, y);
            if (!(pointInfos instanceof Array)) {
              pointInfos = [pointInfos];
            }
            const triggerType = this.optionManager.getFromOption('tooltip.trigger');
            if (triggerType == 'item') {
              // 处理单个chart
              if (checkPoint(getByPath(pointInfos, ['0', 'point']))) {
                if (array.length < 1) {
                  array = [{ chartLine, serieIndex: i, pointInfos }];
                } else {
                  if (!checkPoint(array[0].pointInfos[0]?.point)) {
                    return;
                  }
                  const newDistance = distance(pointInfos[0].point, { x, y });
                  const oldDistance = distance(array[0].pointInfos[0].point, { x, y });
                  if (newDistance <= oldDistance) {
                    // 找离鼠标最近的chart
                    array = [{ chartLine, serieIndex: i, pointInfos }];
                  }
                }
              } else {
                array = [{ chartLine, serieIndex: i, pointInfos }];
              }
            } else {
              array.push({ chartLine, serieIndex: i, pointInfos });
            }
          }
        }
      }
    }
    array.forEach((obj) => {
      const { chartLine, pointInfos, serieIndex } = obj;
      const color = chartLine.getColor();
      const plugin = (chartLine as any).getPlugin?.();
      for (let j = 0; j < pointInfos.length; j++) {
        const pointInfo = pointInfos[j];

        if (!pointInfo) {
          return;
        }
        const tooltipValue = plugin ? plugin.getTooltip({ data: pointInfo.yValue }) : pointInfo.yValue;
        const barRect = getByPath(pointInfo, ['additionalData', 'barRect']);
        let isSelected;
        if (barRect) {
          isSelected = isInRect(barRect, x, y);
        }
        if (tooltipValue != null || isClick) {
          const itemColor = pointInfo.getAdditionalDataByKey('color') || color;
          const item: GraphTooltipFormatterParam = {
            seriesType: chartLine.getSeriesType(),
            seriesIndex: serieIndex,
            seriesName: chartLine.getName(),
            dataIndex: pointInfo.index,
            name: pointInfo.xValue,
            data: tooltipValue, // 生成pointInfo时把series.data分量设置为 yValue
            value: tooltipValue,
            color: itemColor,
            marker: getDefaultTooltipMarker({
              seriesType: chartLine.getSeriesType(),
              color: itemColor,
            }),
            axisValueLabel: pointInfo.xValue,
            chartLineId: chartLine.getId(),
            serialIndex: serieIndex,
            yAxisIndex: (chartLine as any).yAxisIndex,
            rectInfo: {},
            isSelected,
            description: get(pointInfo.getAdditionalData(), 'description') || chartLine.getName(),
          };
          // 缓存柱状图的绘制rect
          if (chartLine instanceof ChartBar) {
            const isHWaterfall = chartLine.getProperty('isHWaterfall');
            const reactList = isHWaterfall ? chartLine.getRectList?.() : [];
            if (reactList) {
              item.rectInfo = reactList[item.dataIndex];
            }
            // 对齐 MR !417 code-review 2.4：走 resolveColor 单入口，启用阈值时 params.color 为命中档位色，
            // 与 marker 一致；无阈值时 resolveColor 原样返回 getColor(dataIndex)，行为与基线相同
            item.color = chartLine.resolveColor(pointInfo, item.dataIndex, chartLine.getColor(item.dataIndex));
          }
          tipData.items.push(item);
          selectedPoints.push({
            seriesName: chartLine.getName(),
            chartLineId: chartLine.getId(),
            point: pointInfo.point,
            color: get(chartLine, 'itemStyle.color', color),
            opacity: get(chartLine, 'itemStyle.opacity', 1),
          });
          if (!tipData.title) {
            tipData.title = pointInfo.xValue;
          }
        }
      }
    });
    return tipData;
  }

  public draw() {
    const drawStartTime = new Date().getTime();
    const bottomCtx = getCtx(this.bottomCanvas);
    if (this.type !== 'HBar') {
      this.bottomLayer.draw(
        bottomCtx,
        { x: 0, y: 0, width: this.width, height: this.height },
        this.network?.scrollView?.buildMatrix?.(),
      );
    }
    if (this.isOperateCanvasDirty()) {
      // // 绘制顶部的坐标轴
      this.drawTopFixActionAction();
      this.setOperateCanvasDirty(false);
    }

    const tDirty = this.topLayer.isDirty();

    if (tDirty) {
      this.topLayer.draw(
        getCtx(this.topCanvas),
        { x: 0, y: 0, width: this.width, height: this.height },
        this.network?.scrollView ? this.network?.scrollView.buildMatrix() : undefined,
        this.dataContainer.topLayerData,
      );
    }

    const isDirty = this.dataContainer.isDirty();
    if (isDirty) {
      try {
        this.refreshPipeline();
        const endTime = new Date().getTime();
        Event.trigger(EVENT_IDS.didMount, {
          initTime: this.transformChartTime - this.startTime,
          drawTime: endTime - drawStartTime,
          initCanvasTime: this.initCanvasTime - this.startTime, // 初始化 canvas
          initPipelineTime: this.initPipelineTime - this.initCanvasTime, // 初始化 pipeline
          initCoordinateTime: this.initCoordinateTime - this.initPipelineTime, // 初始化坐标轴
          transformChartTime: this.transformChartTime - this.initCoordinateTime, // 图表坐标转换
          drawCount: {
            lineCount: this.dataContainer?.pipelines?.length,
            valueCount: this.dataContainer?.pipelines?.[0]?.valueArray?.length || 0,
          },
          groupId: this.dispatchActionHandler.getRenderGroupId(),
        });
      } catch (e) {
        console.log(e);
      }
      // this.dataContainer.clearDirty();
    }
    if (this.network?.scrollView?.isNeedRepaint() || isDirty) {
      this.network?.scrollView?.draw(this.middleCanvas?.getContext?.('2d'));
    }
  }

  public getDrawedCanvasContext() {
    // 离线canvas begin
    const useOfflineCanvas = this.optionManager.getFromOption('useOfflineCanvas') != false;
    let canvas = this.middleCanvas;
    const pipelinesContainer = this.dataContainer.pipelines;
    if (useOfflineCanvas) {
      canvas = document.createElement('canvas');
      const width = this.parentDom.clientWidth || this.width;
      const height = this.parentDom.clientHeight || this.height;
      // 线的条数过多的情况下，不需要放大canvas进行绘制,提升性能
      if (pipelinesContainer.length > 500) {
        canvas.height = height;
        canvas.width = width;
      } else {
        setCanvasSize(canvas, parseInt(width, 10), parseInt(height, 10));
      }
    }
    return getCtx(canvas);
  }

  /**
   * 绘制画线区域
   *
   * @private
   * @param {CanvasRenderingContext2D} ctx
   * @param {*} pipelines
   * @memberof Chart
   */
  public drawLineArea(ctx: CanvasRenderingContext2D, pipelines) {
    const coordinateRect = this.coordinateControl.coordinate.getCoordinateRect();
    const drawTask = (ctx) => {
      for (let i = pipelines.length - 1; i >= 0; i--) {
        const pipeline = pipelines[i];
        if (pipeline?.isVisible()) {
          ctx.save();
          const chartType = pipeline.getSeriesType();
          if (chartType === ChartTypeEnum.line.valueOf()) {
            if (pipeline.getAreaStyle()) {
              if (pipeline.getAreaStyle()) {
                pipeline.drawArea(ctx, pipeline.drawPercent);
              }
            }
          }
          ctx.restore();
        }
      }
    };
    if (validateRect(coordinateRect)) {
      clipDrawRect(ctx, drawTask, coordinateRect);
    } else {
      drawTask(ctx);
    }
  }

  /**
   * 更新饼图线段
   *
   * @returns
   * @memberof Chart
   */
  public refreshPipeline() {
    if (this.middleCanvas) {
      const stat = this.optionManager.getFromOption('stat');
      const pipelinesContainer = this.dataContainer.pipelines;
      // 复制一个数组，对数组按level排序
      const pipelines = [...pipelinesContainer];
      // NOTE: level目前只是用来控制折线的聚焦和失焦，只是修改颜色，不需要排序
      // pipelines.sort((pipelineA, pipelineB) => pipelineA.level - pipelineB.level);
      pipelines.sort((pipelineA, pipelineB) => {
        let z1 = pipelineA.getZIndex();
        let z2 = pipelineB.getZIndex();
        z1 = isNaN(z1) ? 0 : z1;
        z2 = isNaN(z2) ? 0 : z2;
        return z1 - z2;
      });

      // 只有动画才使用到percent，其他情况，传空值
      const middleCtx = getCtx(this.middleCanvas);
      !this.network && clearRect(middleCtx, { x: 0, y: 0, width: this.width, height: this.height });
      // 离线canvas begin
      const useOfflineCanvas = this.optionManager.getFromOption('useOfflineCanvas') != false;
      let offlineCanvas;
      let tempCtx = middleCtx;
      if (useOfflineCanvas) {
        offlineCanvas = document.createElement('canvas');
        const width = this.parentDom.clientWidth || this.width;
        const height = this.parentDom.clientHeight || this.height;
        // 线的条数过多的情况下，不需要放大canvas进行绘制,提升性能
        if (pipelines.length > 500 && this.type !== 'topo') {
          offlineCanvas.height = height;
          offlineCanvas.width = width;
        } else {
          setCanvasSize(offlineCanvas, parseInt(width, 10), parseInt(height, 10));
        }
        tempCtx = getCtx(offlineCanvas);
      }

      const coordinateRect = this.coordinateControl.getCoordinate().getCoordinateRect();
      const statBackgroundInfo = stat?.background;
      // 把离线 canvas 的像素拷回 middleCtx。定义提升到这里（v2 eebaa904）：
      // stat 背景画完后需要立即拷贝一次 —— 否则下面 showArea === false 早退时，
      // 背景只存在于离线 canvas 上、永远不会显示出来（早退发生在原有拷贝点之前）。
      const copyPixelFromOfflineCanvas = () => {
        if (useOfflineCanvas && offlineCanvas && middleCtx) {
          const width = this.parentDom.clientWidth || this.width;
          const height = this.parentDom.clientHeight || this.height;
          if (isNum(width) && isNum(height) && width !== 0 && height !== 0) {
            middleCtx.drawImage(offlineCanvas, 0, 0, parseInt(width, 10), parseInt(height, 10));
          }
        }
      };
      if (statBackgroundInfo?.show) {
        fillRoundRect(
          tempCtx, coordinateRect.x,
          coordinateRect.y,
          coordinateRect.width,
          coordinateRect.height,
          statBackgroundInfo?.radius || 0,
          statBackgroundInfo?.fillColor,
          coordinateRect,
        );
        copyPixelFromOfflineCanvas();
      }
      // 数字统计组件的曲线绘制开关（对齐 v2 eebaa904「优化数字统计组件的显示效果」）：
      // 只有 stat.showArea 确切等于 false（显式要求隐藏）时才不画折线/面积 ——
      // true 或未配置都画。此前是 truthy 判断（showArea:true 即隐藏曲线），
      // 与 showArea「显示面积」的字面语义相反。背景绘制在早退之前，不受影响。
      if (stat?.showArea === false) {
        return;
      }
      this.drawLineArea(tempCtx, pipelines);

      Object.keys(this.convertors).forEach((chartType) => {
        const convertor = this.convertors[chartType];
        convertor.beforeDraw?.({
          chart: this,
          canvasContext: tempCtx,
        });
      });
      // const chartBarArray: ChartBar[] = [];
      if (equal(this.network, null)) {
        pipelines.forEach((pipeline: any) => {
          if (pipeline.isVisible()) {
            const chartType = pipeline.getSeriesType();
            const convertor = this.convertors[chartType];
            if (convertor) {
              convertor?.drawOneChart?.({
                pipeline,
                canvasContext: tempCtx,
                chart: this,
              });
            } else {
              pipeline.draw(tempCtx);
            }
            // draw调用之后，附加绘制的内容，内容展示在图形的最上面
            pipeline.drawAfter(tempCtx);
          }
        });
        // chartBarArray.forEach((bar) => {
        //   // 防止bar的label被遮挡
        //   bar.drawBarLabelsIndependency(offlineCtx);
        // });
        this.dataContainer.bLayer.clearDirtyList();
        this.dataContainer.tLayer.clearDirtyList();
        copyPixelFromOfflineCanvas();
      } else {
        this.drawForTopo(middleCtx);
      }
      // this.needRefreshFlag = false;
    }
  }

  private drawLayerByScrollView(
    ctx: CanvasRenderingContext2D,
    layer: Layer,
    scrollView: ScrollView,
    array: Pipeline[],
  ) {
    const r = scrollView?.getClipView();
    ctx.save();
    if (validateRect(r)) {
      const scrollViewDirtyRect = scrollView.getRect();
      const rangeRect = scrollViewDirtyRect;
      if (validateRect(rangeRect)) {
        layer.drawInDirty({ ctx,
          array,
          rangeRect,
          matrix: scrollView.buildMatrix(),
          needClip: true,
          needClear: true,
          needTransform: true,
        });
      }
    }
    ctx.restore();
    // layer.clearDirtyList();
  }

  public drawForTopo(ctx: CanvasRenderingContext2D) {
    const scrollView = this.network?.scrollView;
    if (scrollView) {
      let bottomLayerData = this.dataContainer.getPipelines();
      const tempData = this.dataContainer.topLayerData;
      if (tempData?.length > 0) {
        bottomLayerData = simpleFilter(bottomLayerData, (item) => {
          if (tempData.indexOf(item) < 0) {
            return item;
          }
        });
      }
      this.drawLayerByScrollView(ctx, this.middleLayer, scrollView, bottomLayerData);
      if (scrollView?.isNeedRepaint()) {
        scrollView.setDirtyViewRect(null);
      }
    }
  }

  public drawMarkPoints(x, y, data, circleRadius = 4) {
    if (this.animationArray) {
      this.animationArray.forEach((animation) => {
        if (animation instanceof Animation) {
          // 结束动画
          animation.done();
        }
      });
      this.animationArray = [];
    }
    const topCtx = getCtx(this.topCanvas);
    if (topCtx) {
      this.coordinateControl.drawMarkPoints(topCtx, x, y, data, circleRadius);
    }
  }
  /**
   * 给定一组坐标点，在坐标点上绘制symbol
   * @param points
   */
  public drawSymbols(points: Array<SymbolPoint>) {
    if (this.animationArray) {
      this.animationArray.forEach((animation) => {
        if (animation instanceof Animation) {
          // 结束动画
          animation.done();
        }
      });
      this.animationArray = [];
    }
    const topCtx = getCtx(this.topCanvas);
    if (topCtx) {
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        switch (point.type) {
          case 'arc': {
            const arcConfig = point.arcConfig;
            drawArc(topCtx, point.x, point.y, arcConfig.radius || 4, arcConfig.borderColor, arcConfig.fillColor);
            break;
          }
          case 'text': {
            const textConfig = point.textConfig;
            drawText(topCtx, textConfig.content, point.x, point.y, textConfig.color || '#000', textConfig.font || '12px sans-serif', 'start', 'middle', { needRotate: textConfig.needRotate, rotateAngle: textConfig.rotateAngle, textDistance: textConfig.textDistance });
            break;
          }
          default: {
            const arcConfig = point.arcConfig;
            drawArc(topCtx, point.x, point.y, arcConfig.radius || 4, arcConfig.borderColor, arcConfig.fillColor);
            break;
          }
        }
      }
    }
  }

  /**
   * 是否需要刷新
   *
   * @returns
   * @memberof Chart
   */
  public needRefresh() {
    return (
      this.dataContainer.isDirty()
      || this.bottomLayer.isDirty()
      || this.isOperateCanvasDirty()
      || this.topLayer.isDirty()
      || this.network?.scrollView?.isNeedRepaint()
    );
  }

  /**
   * 清除所有动画
   *
   * @memberof Chart
   */
  public destroyAllAnimation() {
    if (this.animationManager) {
      this.animationManager.destroy();
    }

    if (this.markPointAnimation) {
      this.markPointAnimation.cancel();
      this.markPointAnimation = null;
    }
    quicklyForEach(this.animationArray, (animation: Animation) => {
      if (animation) {
        animation?.cancel?.();
      }
    });
    this.animationArray = [];
  }

  /**
   * 绘制hbar的坐标轴
   */
  public drawTopFixActionAction() {
    const extendParam = {
      parentDom: this.parentDom,
      coordinate: this.coordinateControl.getCoordinate(),
      options: this.optionManager.getOption(),
      theme: this.themeCache,
      bottomCanvas: this.bottomCanvas,
    };
    const coordinate = this.coordinateControl.coordinate;
    if (!coordinate) {
      return;
    }
    const highPercent = coordinate.getTopPercent() || 1;
    const lowPercent = coordinate.getBottomPercent() || 0;
    const serieType = this.optionManager.getFromOption('series.0')?.type;
    if (serieType === ChartTypeEnum.HBar) {
      const xAxis = this.optionManager.getFromOption('xAxis.0');
      if (xAxis?.position == 'top') {
        this.dependency.effect('ChartCore_drawTopFixActionAction', () => {
          const topFixedAxis: TopFixedAxis = new TopFixedAxis(xAxis.containerDomId);
          topFixedAxis.addTopFixedDiv({ ...extendParam, xAxis });
          topFixedAxis.setHightPercent(highPercent);
          topFixedAxis.setLowPercent(lowPercent);
          topFixedAxis.drawAxis();
          return () => {
            topFixedAxis.destroy();
          };
        });
      }
    }
  }

  /**
   * 初始化toolbox
   *
   * @memberof Chart
   */
  public initToolbox() {
    const toolboxParam = this.optionManager.getFromOption('toolbox');
    this.toolbox.setToolboxParam(toolboxParam);
  }

  /**
   * 获取属性
   *
   * @param {*} key
   * @returns
   * @memberof Chart
   */
  public getProperty(key) {
    return this.properties[key];
  }

  /**
   * 设置属性
   *
   * @param {*} key
   * @param {*} value
   * @memberof Chart
   */
  public setProperty(key, value) {
    if (key != null) {
      this.properties[key] = value;
    }
  }

  /**
   * 设置背景颜色
   *
   * @param {*} backgroundColor
   * @memberof Chart
   */
  public setBackgrounColor(backgroundColor) {
    const oldBackgroundColor = this.optionManager.getFromOption('backgroundColor');
    if (
      this.container
      && (backgroundColor !== oldBackgroundColor
        || getByPath(this.container, ['style', 'background-color']) !== backgroundColor)
    ) {
      setByPath(this.optionManager, ['option', 'backgroundColor'], backgroundColor);
      this.container.style['background-color'] = backgroundColor;
    }
  }

  /**
   * 触发器
   *
   * @param {function} callback
   * @memberof Chart
   */
  public trigger(callback) {
    // const that = this;
    const loop = () => {
      if (this.loopTimer) {
        cancelFrame(this.loopTimer);
      }
      if (callback) {
        callback();
      }
      this.loopTimer = requestFrame(loop);
    };
    if (this.loopTimer) {
      cancelFrame(this.loopTimer);
      this.loopTimer = null;
    }
    this.loopTimer = requestFrame(loop);
  }

  public static connect(connectGroupId) {
    UserEvent.TCharts.connect(connectGroupId);
  }
  public static disconnect(connectGroupId) {
    UserEvent.TCharts.disconnect(connectGroupId);
  }
  public static registerMap(key, polygonJSON) {
    UserEvent.TCharts.registerMap(key, polygonJSON);
  }

  public static getChartMapMemory(key) {
    return  UserEvent.TCharts.getChartMapMemory(key);
  }

  public static setDataZoom(connectGroupId, dataZoom) {
    UserEvent.TCharts.setDataZoom(connectGroupId, dataZoom);
  }

  public static getDataZoom(connectGroupId) {
    return UserEvent.TCharts.getDataZoom(connectGroupId);
  }

  public static deleteDataZoom(connectGroupId) {
    return UserEvent.TCharts.deleteDataZoom(connectGroupId);
  }
}

/**
 * 创建画布
 * @returns
 */
function createCanvas() {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'absolute';
  canvas.style.left = '0px';
  canvas.style.top = '0px';
  return canvas;
}

/**
 * 检测DOM是否存在TG名
 *
 * @param {HTMLElement} dom
 * @param {string} name
 * @returns
 */
function checkDomTagName(dom: HTMLElement, name: string) {
  if (name && dom?.tagName?.toUpperCase?.() === name?.toUpperCase?.()) {
    return true;
  }
  return false;
}

