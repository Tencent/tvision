import TopoLink from './TopoLink';
import TopoNode from './TopoNode';
import TopoGroup from './TopoGroup';
import Attachment from './Attachment';
import { addEventListenerWrapper, isInRect, removeEventListenerWrapper } from '../../utils/drawUtil';
import { NodeImage } from './NodeImage';
import ClickEventControl from '../../event/ClickEventControl';
import TooltipControl from '../../component/tooltip/TooltipControl';
import ClickHandler from './ClickHandler';
import TooltipHandler from './TooltipHandler';
import LayoutMgr from './layout/LayoutMgr';
import { changeViewRect, changeViewRectBatch, copy, isObj } from './TopoUtils';
import { dragStatus } from './TopoCommon';
import { distance } from '../../utils/vectorUtil';
import ScrollView from '../../view/scrollView';
import { getEventPosition } from '../../event/EventHandler';
import DataContainer from '../../dataContainer';
import BirdEye from './overview/birdEye';
import { INetwork, ITopoNode, ISvgPath, IAttribute, IAlign } from '../../export/api/topo';
import { addIfAbsent, clone, convertToNum, getByPath, isNum, isPercent, quicklyForEach, setByPath, unionRect } from '../../utils/commonUtil';
import { AnimationManager } from '../../animation/animationManager';
import { EventNameEnum } from '../../utils/constant';
import { Dependency } from '../../utils/dependency';

function isBoolean(val) {
  return val === true || val === false;
}
/**
 * 拓扑图，对外接口的实现类
 */
export default class NetworkManager implements INetwork {
  public eventHandler: any;
  public optionManager: any;
  public extendParam: {
    dataContainer?: any;
    middleCanvasCtx?: any;
    bottomCanvasCtx?: any;
    container?: any;
    parentDom?: any;
    animationManager?: AnimationManager;
    onresizeAction?: () => void;
  };
  // 缓存注册的svg图片信息
  public imageMap = {};
  // 缓存通过 URL 异步加载的图片对象（对齐 v2 ab402b65「拓扑分组支持折叠图标」）
  public imageUrlMap: Record<string, HTMLImageElement | 'loading'> = {};
  // 缓存内联 SVG 生成的 NodeImage，避免重复构造（对齐 v2 MR!407）
  private inlineSvgCache: Record<string, NodeImage> = {};
  // 画布的宽高
  public width: number;
  public height: number;
  // 整体缩放的比例
  public scaleTotal = 1;
  // 滚动条处理
  public scrollView: ScrollView = new ScrollView();
  // 缓存链路的信息，是否展示成聚合链路，是根据linkMap进行判断的
  public linkMap = {};
  // 布局管理器
  public layoutManager;
  // 缓存svg转化为base64后的字符串
  private base64ImageMap = {};
  // 缓存链路的定制化配置项 link: {curve:....}
  private lineSetting = {};
  // 拖拽网元的状态信息
  private dragInfo = {
    status: dragStatus.IDLE,
    dragTarget: null,
    lastEvtPos: { x: null, y: null },
  };
  private birdEye: BirdEye;
  // 缩放的最小值（低于该值时节点隐藏名称/图片，退化为实心圆）
  private minScaleValue = 0.2;
  // 缓存节点的信息（用于缩放隐藏/恢复）
  private nodeMap = {};
  // 当前主题名（主题切换检测用，对齐 v2 2d85eca6）
  private theme: string;
  // 最近一次 showOverview 的样式：主题切换重建 BirdEye 后按它恢复（对齐 v2）
  private birdEyeStyle;
  public constructor(optionManager, eventHandler, extendParam) {
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.eventHandler = eventHandler;
    this.scrollView.setOnDirty(() => {
      this.eventHandler.dispatchBatchEvent(EventNameEnum.dirtyAll);
    });
    this.optionManager = optionManager;
    this.extendParam = extendParam;
    ClickEventControl.registerHandler('topoNode', new ClickHandler());
    TooltipControl.registerHandler('topoNode', new TooltipHandler());
    this.scrollView.setEventHandler(eventHandler);
    /**
     * 设置真实canvas画布的起始位置，也就是鼠标在canvas的真实位置。
     * 与this.scrollView.setWidth和this.scrollView.setHeight一起决定真实canvas画布的区域
     */
    this.scrollView.setPosition(0, 0);
    // 让 scrollView 能在滚轮缩到 minZoom 时回调本实例（退化实心圆/恢复）
    this.scrollView.setNetworkManager(this);
    this.layoutManager = new LayoutMgr({
      getElements: this.getElements.bind(this),
      getElementById: this.getElementById.bind(this),
      scrollView: this.scrollView,
      getZoom: this.getZoom.bind(this),
    });
    this.birdEye = new BirdEye({
      ...extendParam,
      scrollView: this.scrollView,
      isDark: this.optionManager.isDarkTheme(),
    });
    // 记录初始主题：network 创建于首次 setOption 流程中，可能晚于 updateOption 的
    // onThemeChange 调用点（可选链跳过）→ theme 漏记，之后切主题会被误判为首次
    // 而不触发刷新。构造时从 optionManager 读一次当前主题兜底；若与首次
    // setOption 的主题不同，onThemeChange 会多触发一次空刷新，无害。
    this.theme = this.optionManager?.getTheme?.();
  }


  public setZoom(scaleTotal, refresh = false) {
    this.scaleTotal = scaleTotal;
    this.scrollView.setZoom(this.scaleTotal);
    // refresh=true 时同步刷新视图（对齐 v2 1ed1333c feat: 支持设置缩放比例）
    // 注：v2 此处调用 resetViewRangeRect + notifyChange；master 的对应方法是
    // setViewRangeRect，且按 master 自身 zoom('reset') 的既有刷新序列补 resetInnerViewRect
    if (refresh) {
      this.setViewRangeRect();
      this.scrollView.resetInnerViewRect();
      this.scrollView.notifyChange();
    }
  }

  public getZoom() {
    return this.scaleTotal;
  }

  /**
   * 主题切换通知（对齐 v2 1023d674「拓扑图支持深色模式」 + 2d85eca6
   * 「主题切换，自动更新label样式」）。主题变化时做两件事：
   * 1. 重建 BirdEye —— 缩略图配色（isDark）跟随新主题；
   * 2. 逐个 pipeline 走 updateElement（带 {id, name} 合成数据）—— 节点重新应用
   *    node.textStyle（新主题的 label 颜色）。
   * v2 的机制是 initTopoInstance 的 effect 依赖 [type, theme]：主题变化重跑 init
   * （network 复用，内部 new BirdEye + 主题检测刷新 label）。master 的 network 是
   * 构造器注入 + 单例缓存（effect 依赖 [type]），故改由 chart-core.updateOption
   * （setOption 主流程、themeCache 更新处）调用本方法等价实现。
   * 注意：须在 optionManager.setOption 之后调用，此时 getFromOption /
   * isDarkTheme 读到的已是新主题的配置。
   */
  public onThemeChange(theme: string) {
    if (this.theme && this.theme !== theme) {
      // 主题变化：重建 BirdEye，让缩略图配色跟随新主题的 isDark
      // （对齐 v2 1023d674「拓扑图支持深色模式」—— v2 通过 effect 依赖 [type, theme]
      // 重跑 init、每次 init 都 new BirdEye 实现；master 走 onThemeChange 路线，
      // 故在此等价重建。已开启的话按缓存的样式恢复显示）
      if (this.birdEye) {
        // showOverview 被调用过（birdEyeStyle 已记录）才需要恢复显示
        const overviewShown = this.birdEyeStyle !== undefined;
        this.birdEye.destroy?.();
        this.birdEye = new BirdEye({
          ...this.extendParam,
          scrollView: this.scrollView,
          isDark: this.optionManager.isDarkTheme(),
        });
        if (overviewShown) {
          this.showOverview(this.birdEyeStyle);
        }
      }
      const dataContainer = this.extendParam.dataContainer;
      if (dataContainer) {
        dataContainer.pipelines.forEach((pipeline) => {
          this.updateElement(
            { data: { id: pipeline.id, name: pipeline.label } },
            pipeline instanceof TopoNode ? 'nodes' : 'edges',
          );
        });
      }
    }
    this.theme = theme;
  }

  /**
   * 处理分组折叠状态变化（对齐 v2 21443fbd「拓扑分组展开折叠」）。
   * 折叠：隐藏子节点；从分组外连到分组内节点的链路重定向到分组节点
   * （原始端点存入链路的 virtualFromNode/virtuaToNode）；分组内部链路隐藏。
   * 展开：恢复子节点显示，链路按缓存的虚拟节点恢复原始连接。
   * v2 用 link.setInvalidate(true) 触发重绘；master 的 Pipeline 无该方法，
   * 等价用 setNeedRecalculate(true)（下次 draw 重算几何）+ 末尾显式 render。
   * @param groupNode 分组节点
   * @param collapsed 是否折叠
   */
  private handleGroupCollapseChange(groupNode: any, collapsed: boolean) {
    if (!groupNode || !groupNode.children) {
      return;
    }

    // 1. 处理子节点的显示/隐藏，并收集子节点关联的所有链路
    const allLinkIds = [];
    const childrenList = groupNode.getChildren();
    childrenList.forEach((childNode: any) => {
      if (childNode && typeof childNode.setVisible === 'function') {
        // 折叠时隐藏子节点，展开时显示子节点
        childNode.setVisible(!collapsed);
      }
      const links = childNode.getBundleLinks();
      links.forEach((linkId: any) => {
        if (!allLinkIds.includes(linkId)) {
          allLinkIds.push(linkId);
        }
      });
    });
    // 重要：折叠时我们会把 bundleLinks 从子节点迁移到 groupNode，上一次折叠留下的链路也可能在 groupNode 上
    // 因此这里需要把 groupNode 自身的 bundleLinks 也纳入处理，否则“收起再展开”时链路无法恢复原样
    const groupLinks = groupNode.getBundleLinks?.() || [];
    groupLinks.forEach((linkId: any) => {
      if (!allLinkIds.includes(linkId)) {
        allLinkIds.push(linkId);
      }
    });
    // 2. 处理连接到分组内节点的链路
    allLinkIds.forEach((linkId: any) => {
      const link = this.getElementById(linkId);
      if (!link) {
        return;
      }
      const fromNodeId = link.fromNode?.getId?.();
      const toNodeId = link.toNode?.getId?.();

      // 检查链路是否连接到分组内的节点
      const isFromNodeInGroup = childrenList.some((child: any) => child.id === fromNodeId);
      const isToNodeInGroup = childrenList.some((child: any) => child.id === toNodeId);

      if (collapsed) {
        // 折叠：连接到分组内节点的链路重定向到分组节点
        // 同时把 bundleLinks 关系迁移到 groupNode，避免多条链路端点/中段汇聚成一条
        if (isFromNodeInGroup && !isToNodeInGroup) {
          const oldFrom = link.fromNode;
          link.setVirtualFromNode(oldFrom);
          oldFrom?.deleteBundleLink?.(linkId);
          groupNode?.settBundleLink?.(linkId, 'fromNode');
          link.fromNode = groupNode;
          link.update();
        }
        if (isToNodeInGroup && !isFromNodeInGroup) {
          const oldTo = link.toNode;
          link.setVirtualToNode(oldTo);
          oldTo?.deleteBundleLink?.(linkId);
          groupNode?.settBundleLink?.(linkId, 'toNode');
          link.toNode = groupNode;
          link.update();
        }
        if (isFromNodeInGroup && isToNodeInGroup) {
          // 分组内部的链路，隐藏
          if (typeof link.setVisible === 'function') {
            link.setVisible(false);
          }
        }
      } else {
        // 展开：恢复链路的原始连接。
        // 前置条件 link.fromNode/toNode === groupNode：只恢复"当前确实连接在本分组上"的一端，
        // 防止跨分组链路在另一分组仍折叠时被提前恢复（端点指向隐藏节点 + 对端 bundleLinks 残留）
        const virtualFromNode = link.getVirtualFromNode();
        if (virtualFromNode && virtualFromNode instanceof TopoNode && link.fromNode === groupNode) {
          groupNode?.deleteBundleLink?.(linkId);
          virtualFromNode?.settBundleLink?.(linkId, 'fromNode');
          link.fromNode = virtualFromNode;
          link.setVirtualFromNode(null);
        }
        const virtualToNode = link.getVirtualToNode();
        if (virtualToNode && virtualToNode instanceof TopoNode && link.toNode === groupNode) {
          groupNode?.deleteBundleLink?.(linkId);
          virtualToNode?.settBundleLink?.(linkId, 'toNode');
          link.toNode = virtualToNode;
          link.setVirtualToNode(null);
        }
        // 显示所有相关链路
        if (typeof link.setVisible === 'function') {
          link.setVisible(true);
        }
      }

      // 标记链路几何需要重算（v2 的 setInvalidate 等价物）
      link.setNeedRecalculate?.(true);
    });

    // 3. 分组自身重算 + 触发整体重绘（v2 的 groupNode.setInvalidate 等价物）
    groupNode.setNeedRecalculate?.(true);
    this.extendParam?.dataContainer?.render?.();
  }

  public updateParentDom(dom: HTMLElement) {
    this.birdEye?.setParentDom?.(dom);
  }

  /**
   * Add elements to the graph and return them.
   * els 可以为对象或者数组
   */
  public add(els: ITopoNode[] | ITopoNode) {
    if (Array.isArray(els)) {
      els.forEach((element) => {
        if (this.getElementById(element.data?.id)) {
          this.updateElement(element, element.group);
        } else {
          this.createElement(element, true);
        }
      });
      els.forEach((element) => {
        const id = element?.data?.id;
        if (id) {
          const pipe = this.getElementById(id);
          if (pipe instanceof TopoLink) {
            const linkId = id;
            const fromId = pipe.fromNode.id;
            const toId = pipe.toNode.id;
            const canShow = (pipe.fromNode.isVisible() && pipe.toNode.isVisible()) || pipe.isVisible();
            if (canShow) {
              this.addRelationToLinkMap(linkId, fromId, toId);
            }
          }
        }
      });
    } else {
      if (this.getElementById(els.data?.id)) {
        this.updateElement(els, els.group);
      } else {
        this.createElement(els, true);
      }
    }
    // 添加之后，计算最小缩放比例
    this.calcMinScaleValue();
    // 添加之后，根据zIndex排序
    this.extendParam?.dataContainer?.sortPipeline();
    const hideScroll = this.optionManager.getFromOption('hideScroll');
    if (hideScroll !== true) {
      changeViewRectBatch(this.scrollView, this.extendParam?.dataContainer?.pipelines);
      this.birdEye.update();
    }
  }
  /**
   * 注册svg图片
   * @param images 图表列表
   */
  public registerImages(images: ISvgPath[]) {
    if (images && Array.isArray(images)) {
      images.forEach((image) => {
        if (image) {
          const { id, path, color, width, height, fillRule } = image;
          const nodeImage = new NodeImage({ path, color, width, height, fillRule });
          this.imageMap[id] = nodeImage;
        }
      });
    }
  }
  /**
   * 保存位置
   */
  public save() {
    const elements = this.getElements();
    const resultArray = [];
    elements.forEach((els) => {
      if (els instanceof TopoNode) {
        resultArray.push({
          group: 'nodes',
          data: { id: els.getId() },
          position: els.location,
        });
      }
    });
    return resultArray;
  }

  /**
   * 注册svg图片
   * @param images 图表列表
   */
  public registerBase64Images(images: any[]) {
    if (images && Array.isArray(images)) {
      images.forEach((image) => {
        const { id } = image;
        this.base64ImageMap[id] = image;
      });
    }
  }
  public destroy() {
    this.birdEye?.destroy?.();
  }

  /**
   * 删除node或者link
   */
  public remove(ids: string | string[]) {
    if (Array.isArray(ids)) {
      ids.forEach((id) => {
        this.removeElement(id);
      });
    } else {
      this.removeElement(ids);
    }
    // 删除之后，计算最小缩放比例
    this.calcMinScaleValue();
  }
  public removeElement(id: any) {
    const pipeline = this.getElementById(id);
    if (!pipeline) {
      return;
    }
    // 清掉 nodeMap 缓存（对齐 v2 ef251f32「修改节点更新的缓存没有清空的问题」）。
    // nodeMap 是 add 时建立的元素缓存，hideNodeImages/retNodeImages/setNodeStyle/
    // calcMinScaleValue 都遍历它；此前只 destroy 了 pipeline —— dataContainer 会经
    // destroy 事件联动清掉 pipelinesMap，但 nodeMap 的条目一直残留，删除/ removeAll
    // 之后这些迭代器仍会碰到已销毁的元素（比如 minScaleValue 会按已删除节点计算）。
    delete this.nodeMap[id];
    if (pipeline instanceof TopoLink) {
      this.removeRelationFromLinkMap(
        pipeline.getId(),
        pipeline.fromNode?.getId(),
        pipeline.toNode?.getId(),
      );
      this.removeRelationBundleLink(pipeline.getId(), pipeline.fromNode?.getId(),  pipeline.toNode?.getId());
    } else {
      this.removeRelationFromLinkMapByNodeId(pipeline.getId());
    }
    pipeline.destroy?.();
    // 删除相关的链路
    const pipelines = this.extendParam?.dataContainer?.pipelines;
    if (!pipelines) {
      return;
    }
    pipelines.forEach((els) => {
      if (els instanceof TopoLink) {
        if (els.fromNode.id === id || els.toNode.id === id) {
          els.destroy();
        }
      }
    });
  }

  /**
   * 删除所有的node和link。
   * 逐个走 removeElement（对齐 v2 ef251f32）：这样每个元素都会清 nodeMap 缓存、
   * 清 linkMap 关系并派发 destroy 事件（dataContainer 经事件联动清 pipelinesMap），
   * 而旧的 dataContainer.removeAll() 只是一刀切清容器数组，nodeMap/linkMap 全都
   * 清不到 —— 这正是「节点更新的缓存没有清空」的根因之一。
   * 必须迭代快照：destroy 事件是同步派发的（propertyChangeHandler →
   * dataContainer.moveElement → removeFromPipelines 当场 splice 正在迭代的数组），
   * 直接遍历原数组会跳过被删元素之后左移的元素 —— 实测 6 个元素只能删掉一半，
   * 被跳过的元素连 unRegisterPropertyChangeListener 等清理逻辑都没执行。
   * 已被前面元素连带销毁的链路会在 removeElement 里因 getElementById
   * 查不到而自然早退，无副作用。
   */
  public removeAll() {
    const pipelines = this.extendParam?.dataContainer?.pipelines;
    if (!pipelines) {
      return;
    }
    pipelines.slice().forEach((els) => {
      this.removeElement(els.id);
    });
    // 兜底清空容器：逐个 removeElement 后 pipelines/pipelinesMap 已由 destroy 事件
    // 联动清空，这里主要收尾 topLayerData 等旁路数据
    this.extendParam?.dataContainer?.removeAll?.();
  }

  public updateNode(els: any[]) {
    if (Array.isArray(els)) {
      els.forEach((element) => {
        // group 数据也要走 'groups' 分支（折叠状态切换，对齐 v2 21443fbd）
        this.updateElement(element, element.group || 'nodes');
      });
    } else {
      this.updateElement(els, 'nodes');
    }
    // 更新之后，计算最小缩放比例
    this.calcMinScaleValue();
    // 添加之后，根据zIndex排序
    this.extendParam?.dataContainer?.sortPipeline();
  }

  public layout(type: string, attribute: IAttribute, align: IAlign) {
    if (!align?.scrollFixed) {
      this.scrollView.setWidth(this.width);
      this.scrollView.setHeight(this.height);
      // 设置可视范围的中心坐标为画布的中心位置
      this.scrollView.setViewCenter({
        x: this.width / 2,
        y: this.height / 2,
      });
      this.scrollView.notifyChange();
      this.scrollView.setInnerViewRect({
        x: 0,
        y: 0,
        width: this.width,
        height: this.height,
      });
    }

    this.layoutManager.layout(type, attribute, align, () => {
      this.birdEye.update();
      if (align?.focusNodeId) {
        const node = this.getElementById(align.focusNodeId);
        if (node) {
          const canvasPosition = this.scrollView.getPositionFromCanvas(node.location);
          this.scrollView.setViewCenter({
            x: canvasPosition?.x,
            y: canvasPosition?.y,
          });
          this.scrollView.notifyChange();
        }
      } else if (align?.centerPoint) {
        this.scrollView.setViewCenter({
          x: align.centerPoint?.x,
          y: align.centerPoint?.y,
        });
        this.scrollView.notifyChange();
      }
    });
  }

  public showOverview(style = {}) {
    // 记录样式：主题切换重建 BirdEye 后按它恢复显示（对齐 v2 的 birdEyeStyle 字段）
    this.birdEyeStyle = style;
    this.birdEye.show(style);
  }

  public setSize(width, height) {
    this.width = width;
    this.height = height;
    this.layoutManager.setSize(width, height);
    this.scrollView.setWidth(width);
    this.scrollView.setHeight(height);
    this.scrollView.setViewCenter({ x: width / 2, y: height / 2 });
    const hideScroll = this.optionManager.getFromOption('hideScroll');
    if (hideScroll === true) {
      this.scrollView.setShowScrollbar(false);
    }
  }

  public getCurMaxScale() {
    const NOT_SCALE = 1;
    // 清空需要清空上一次的大小，上一次最多是当前的2倍
    return this.scaleTotal > NOT_SCALE ? this.scaleTotal * 2 : NOT_SCALE * 2;
  }

  /**
   * 获取所有元素
   */
  public getElements() {
    return this.extendParam?.dataContainer.pipelines;
  }
  /**
   * 快速的查询元素。 根据id，获取缓存中的pipeline对象
   * @param id
   */
  public getElementById(id) {
    if (this.extendParam?.dataContainer) {
      return this.extendParam?.dataContainer.getPipelineById(id);
    }
    return null;
  }
  public zoomOut() {
    this.zoom('out', null);
  }
  public zoomIn() {
    this.zoom('in', null);
  }

  public zoomReset() {
    this.zoom('reset', null);
  }
  private setViewRangeRect() {
    const nodes = this.extendParam?.dataContainer?.pipelines;
    let newRect;
    quicklyForEach(nodes, (item) => {
      const nodeRect = item.getRect();
      newRect = unionRect(newRect, nodeRect);
    });
    this.scrollView.setInnerViewRect(null);
    this.scrollView.setRangeRect(newRect);
    this.scrollView.resetInnerViewRect();
  }
  private zoom(type, step) {
    // 记录整体的缩放比例
    const scaleStep = step || 0.1;
    // 滚轮缩放直接改的是 scrollView.zoom，不走这里的 scaleTotal；
    // 先同步一次，避免后续阈值判断用到过期的 scaleTotal（对齐 v2 285a2c91）
    this.scaleTotal = this.scrollView.getZoom();
    // const { middleCanvasCtx, bottomCanvasCtx } = this.extendParam;
    if (type === 'out') {
      if (this.scaleTotal >= 2) {
        return;
      }
      this.scaleTotal = this.scaleTotal + scaleStep;
      this.scrollView.setZoom(this.scaleTotal);
      this.setViewRangeRect();
      this.scrollView.resetInnerViewRect();
      this.scrollView.notifyChange();
    } else if (type === 'in') {
      if (this.scaleTotal <= 0.2) {
        return;
      }
      // 缩小到最小缩放比例以下时，隐藏节点的名称/图片（退化为实心圆）
      // toFixed(2) 处理浮点累计误差（如 0.7000000000000001），否则阈值判断会误判（对齐 v2 285a2c91）
      if (Number(this.scaleTotal.toFixed(2)) <= this.minScaleValue) {
        this.hideNodeImages();
        return;
      }
      this.scaleTotal = this.scaleTotal - scaleStep;
      this.scrollView.setZoom(this.scaleTotal);
      this.scrollView.notifyChange();
    } else if (type === 'reset') {
      // 恢复缩放大小
      this.scaleTotal = 1;
      this.scrollView.setZoom(this.scaleTotal);
      this.setViewRangeRect();
      this.scrollView.notifyChange();
    }
    // 缩放后恢复节点显示（'in' 分支低于阈值时已 early return，不会走到这里）
    this.retNodeImages();
    this.birdEye.update();
  }

  /**
   * 求节点缩小的比例：所有节点中（imageNodeMiniSize / 节点最短边）的最大值，
   * 且不低于 0.2。缩放低于该值时节点隐藏名称/图片。
   */
  private calcMinScaleValue() {
    this.minScaleValue = 0.2;
    Object.entries(this.nodeMap).forEach(([key]) => {
      const node = this.getElementById(key);
      if (!(node instanceof TopoNode)) {
        return;
      }
      const width = node.size.width;
      const height = node.size.height;
      const minValue = Math.min(width, height);
      const scaleValue = node.imageNodeMiniSize / minValue;
      this.minScaleValue = Number(
        Math.max(scaleValue, this.minScaleValue).toFixed(1),
      );
    });
    // 同步给 scrollView，作为滚轮缩放的下限（对齐 v2 285a2c91）
    this.scrollView.setMinZoom(this.minScaleValue);
  }

  /**
   * 隐藏所有缓存节点的图片与名称（缩放过小时退化为实心圆）。
   * public：scrollView 滚轮缩到 minZoom 时回调（对齐 v2 285a2c91）
   */
  public hideNodeImages() {
    Object.entries(this.nodeMap).forEach(([key]) => {
      const node = this.getElementById(key);
      if (node instanceof TopoNode) {
        node.setShowImage(false);
        node.setShowLabel(false);
      }
    });
  }

  /**
   * 按节点自身配置恢复图片与名称显示。
   * public：scrollView 滚轮放大离开 minZoom 区间时回调（对齐 v2 285a2c91）
   */
  public retNodeImages() {
    Object.keys(this.nodeMap).forEach((key) => {
      const node = this.getElementById(key);
      if (!(node instanceof TopoNode)) {
        return;
      }
      const { style = {}, showLabel } = this.nodeMap[key];
      const isHideImage = style.performanceFirst === true;
      node.setShowImage(!isHideImage);
      let labelShow = isBoolean(style?.hideLabel)
        ? !style?.hideLabel
        : undefined;
      labelShow = isBoolean(showLabel) ? showLabel : labelShow;
      node.setShowLabel(labelShow);
    });
  }

  private updateElement(element, type) {
    switch (type) {
      case 'nodes':
      // groups 走与 nodes 相同的更新逻辑，外加折叠状态处理（对齐 v2 21443fbd）
      case 'groups':
        const node = this.getElementById(element.data?.id);
        if (!node) {
          return;
        }
        const width = element.style?.width;
        const height = element.style?.height;
        if (width && height) {
          if (!node.isShowImage) {
            node.setSize({ width: width / 2, height: height / 2 });
          } else {
            node.setSize({ width, height });
          }
        }
        // 添加节点的卫星（空值防御：主题切换的合成数据不带 attachments，
        // 避免重复创建，对齐 v2 2d85eca6）
        element.attachments && this.creatAttachments(node, element.attachments);
        const color = element.style?.color;
        color && node.setColor(color);
        node.setLabelOffset(element.style?.labelOffset);
        element.data?.name ? node.setLabel(element.data.name) : node.setLabel('');
        const property = element.property;
        if (property) {
          node.properties = property;
        }
        const border = element.style?.border;
        border && node.setBorder(border);

        // 更新节点 hover 鼠标指针样式（对齐 v2 MR!399）
        node.setCursor?.(element.style?.cursor);

        const location = element.position;
        location && node.setLocation(location);

        // 是否展示节点图标
        const isHideImage = element.style?.performanceFirst === true;
        node.setShowImage(!isHideImage);
        // 是否展示节点label
        let labelShow = isBoolean(element.style?.hideLabel) ? !(element.style?.hideLabel) : undefined;
        labelShow = isBoolean(element.showLabel) ? element.showLabel : labelShow;
        node.setShowLabel(labelShow);
        node.setShowLabels(element.showLabels);
        // 主题切换的合成数据只有 {id, name}，不带 labels/attachments ——
        // 空值防御，避免把已有配置清掉（对齐 v2 2d85eca6）
        element.labels && node.setLabels(element.labels);
        if (type === 'groups') {
          // TopoGroup 类型节点：折叠状态切换 —— 子节点隐藏/显示，
          // 从分组外连到分组内的链路重定向到分组节点（对齐 v2 21443fbd）
          const wasCollapsed = node.isCollapsed();
          const newCollapsed = element.data?.collapsed;
          node.setCollapsed(newCollapsed);

          // 如果折叠状态发生变化，需要处理子节点的显示/隐藏和链路的重新连接
          if (wasCollapsed !== newCollapsed) {
            this.handleGroupCollapseChange(node, newCollapsed);
          }
        }
        // 更新缓存与最小尺寸配置
        this.nodeMap[element.data?.id] = element;
        node.setImageNodeMiniSize(this.optionManager.getFromOption('node.imageNodeMiniSize'));
        // 更新节点时也应用 node.textStyle（对齐 v2 c75993aa「支持动态切换节点label样式」：
        // 此前 labelStyle 只在 createNode 里设置，更新节点/切换主题时不会跟着变）
        const labelStyle = this.optionManager.getFromOption('node.textStyle');
        node.setLabelStyle(labelStyle);
        // 节点主题色与填充色（对齐 v2 3e2170a9：topo 深色模式适配）
        const nodeColor = this.optionManager.getFromOption('node.style.color');
        const fillColor = this.optionManager.getFromOption('node.style.fillColor');
        nodeColor && node.setColor(nodeColor);
        fillColor && node.setFillColor(fillColor);

        node.update();
        break;
      case 'edges':
        const link = this.getElementById(element.data?.id);
        if (!link) {
          return;
        }
        const linkColor = element.style?.color;
        linkColor && link.setColor(linkColor);
        // 链路 label 样式（对齐 v2 68662598「支持定制label样式」：主题 link.textStyle，
        // dark 主题下链路文字默认黑不可读 —— 与节点级 node.textStyle 机制同款）
        const linkLabelStyle = this.optionManager.getFromOption('link.textStyle');
        link.setLabelStyle(linkLabelStyle);
        // 数据驱动的高亮蚂蚁线动画（对齐 v2 b3592828「拓扑图支持高亮展示蚂蚁线动画」）：
        // edge 数据带 animation: true 时开启，与节点级 node.showAnimation(data.animation === true) 对齐
        link.showAnimation(element.data?.animation === true);
        // name 未配置（undefined）时不动已有 label：更新链路时只传部分字段，
        // 不会把已设置的 label 清掉（对齐 v2 b3592828）
        if (element.data?.name !== undefined) {
          element.data?.name
            ? link.setLabel(element.data.name)
            : link.setLabel('');
        }
        break;
      default:
        break;
    }
  }

  private createNode(element: any = {}, notFire) {
    const {
      data = {},
      style = {},
    } = element;
    let node: TopoNode;
    if (element.group === 'nodes') {
      node = new TopoNode(data.id, this.eventHandler);
    } else if (element.group === 'groups') {
      const tempNode = new TopoGroup(data.id, this.eventHandler);
      if (element.style?.lineDash) {
        tempNode.setLineDash(style.lineDash);
      }
      if (element.style?.paddings) {
        tempNode.setPaddings(style.paddings);
      }
      // 分组背景色与透明度（对齐 v2 073c4d5f「拓扑分组支持设置背景色」）
      if (element.style?.backgroundColor) {
        tempNode.setBackgroundColor(element.style?.backgroundColor);
      }
      if (element.style?.backgroundOpacity !== undefined) {
        tempNode.setBackgroundOpacity(element.style?.backgroundOpacity);
      }
      tempNode.setCollapsed(!!data.collapsed);
      node = tempNode;
    }
    if (!node) {
      return;
    }
    node.setBackground(style.background);
    node.setNetworkManager(this);
    node.setName(getByPath(data, ['id'], 'node'), notFire);
    node.setLabel(getByPath(data, ['name'], ''), notFire);
    node.setData(data);
    node.setIsFocus(getByPath(data, ['focus'], false));
    node.setShape(style.shape);
    node.setLabelOffset(style.labelOffset);
    node.setAnimationManager(this.extendParam?.animationManager);
    element.position && node.setLocation(element.position);
    node.setNameSuffix(data.nameSuffix);
    node.setLabels(element.labels);
    node.setCluster(element.data?.cluster);
    const maxLabelLen = this.optionManager.getFromOption('node.maxLabelLen');
    const labelPosition = this.optionManager.getFromOption('node.labelPosition');
    // 节点文字样式（对齐 v2 c7425648「topo图dark主题适配」）：主题里的
    // node.textStyle.color 会经此设到节点 label 上（dark 主题为 90% 白）
    const labelStyle = this.optionManager.getFromOption('node.textStyle');
    node.setLabelStyle(labelStyle);
    node.setLabelPosition(element.style?.labelPosition || labelPosition);
    node.setMaxLabelLen(maxLabelLen || -1);
    // 节点最小尺寸配置（缩放隐藏阈值）
    const imageNodeMiniSize = this.optionManager.getFromOption('node.imageNodeMiniSize');
    node.setImageNodeMiniSize(imageNodeMiniSize);
    // 节点主题色与填充色（对齐 v2 3e2170a9：topo 深色模式适配）
    const nodeColor = this.optionManager.getFromOption('node.style.color');
    const fillColor = this.optionManager.getFromOption('node.style.fillColor');
    nodeColor && node.setColor(nodeColor);
    fillColor && node.setFillColor(fillColor);
    // 缓存节点信息，供缩放隐藏/恢复使用
    this.nodeMap[data.id] = element;
    // 是否展示节点图标
    const isHideImage = style.performanceFirst === true;
    node.setShowImage(!isHideImage);
    // 是否展示节点label
    let labelShow = isBoolean(element.style?.hideLabel) ? !(element.style?.hideLabel) : undefined;
    labelShow = isBoolean(element.showLabel) ? element.showLabel : labelShow;
    node.setShowLabel(labelShow);
    node.setShowLabels(element.showLabels);
    const width = style.width;
    const height = style.height;
    if (width && height) {
      if (isHideImage) {
        node.setSize({ width: width / 2, height: height / 2 });
      } else {
        node.setSize({ width, height });
      }
    }
    // node.setProperty(element.property || {});
    // node的优先级为1，link的优先级为0。先绘制链路，再绘制node，让node显示再link的上面
    node.setZIndex(1, notFire);
    const image = style.image;
    if (image && this.imageMap[image]) {
      node.setImage(this.imageMap[image]);
      const imageStyle = style.imageStyle;
      node.setImageStyle(imageStyle);
    }
    const color = style.color;
    color && node.setColor(color);
    const property = element.property;
    if (property) {
      node.properties = property;
    }
    const border = style.border;
    border && node.setBorder(border);
    // 节点 hover 鼠标指针样式（对齐 v2 MR!399）
    node.setCursor(element.style?.cursor);
    node.showAnimation(data.animation === true);
    const parentNode = this.getElementById(data.parentId);
    if (data.parentId && parentNode) {
      if (parentNode.isCollapsed()) {
        node.setVisible(false);
      }
      parentNode.addChildren(node);
    }
    // 添加节点的卫星
    this.creatAttachments(node, element.attachments);
    node.beforeAdd();
    this.extendParam?.dataContainer?.addPipeline(node);
  }

  public creatAttachments(node, attachments) {
    const nodeAttachments = [];
    if (attachments && attachments.length > 0) {
      attachments.forEach((attachment) => {
        const newAttachment = this.buildAttachment(attachment);
        if (newAttachment) {
          nodeAttachments.push(newAttachment);
        }
      });
    }
    node.addAttachments(nodeAttachments);
  }

  // 将卫星配置对象转换为 Attachment 实例（对齐 v2 MR!407）
  private buildAttachment(attachment): Attachment | null {
    if (!attachment) {
      return null;
    }
    const newAttachment = new Attachment(attachment.id);

    // 通用配置：offset / layout / imageStyle / size / status / tooltip / name / property
    newAttachment.setOffet(attachment.position?.offset);
    newAttachment.setImageStyle(attachment.imageStyle);
    newAttachment.setLayout(attachment.position?.layout);
    if (attachment.size) {
      newAttachment.setSize(attachment.size);
    }
    if (attachment.status) {
      newAttachment.setStatus(attachment.status);
    }
    if (attachment.tooltip !== undefined) {
      newAttachment.setTooltip(attachment.tooltip);
    }
    if (attachment.name) {
      newAttachment.setName(attachment.name);
    }
    if (attachment.property) {
      newAttachment.setProperty(attachment.property);
    }

    // 支持三种方式：1. image（imageMap 预注册） 2. svg（内联 SVG，免注册） 3. imageUrl（异步加载）
    if (attachment.image && this.imageMap[attachment.image]) {
      newAttachment.setImage(this.imageMap[attachment.image]);
      return newAttachment;
    }
    // 内联 SVG：与 registerImages 单个 item 的格式一致。
    if (attachment.svg) {
      const nodeImage = this.buildInlineSvgImage(attachment.svg);
      if (nodeImage) {
        newAttachment.setImage(nodeImage);
        return newAttachment;
      }
    }
    if (attachment.imageUrl) {
      // imageUrl 异步加载：先占位 'loading'，onload 后落图片对象并触发重绘
      const imageId = `url-${attachment.id}`;
      if (!this.imageUrlMap) {
        this.imageUrlMap = {};
      }
      if (!this.imageUrlMap[imageId]) {
        const image = new Image();
        image.src = attachment.imageUrl;
        image.onload = () => {
          this.imageUrlMap[imageId] = image;
          this.extendParam?.dataContainer?.render?.();
        };
        image.onerror = () => {
          console.error(`Failed to load image: ${attachment.imageUrl}`);
        };
        this.imageUrlMap[imageId] = 'loading';
      }
      // 保存 imageUrl 信息到 attachment（保留原有行为）
      newAttachment.setProperty({
        ...attachment,
        imageId,
      });
      return newAttachment;
    }
    // 三种来源都未命中，返回 null 忽略该配置
    return null;
  }

  // 由内联 SVG 配置构造 NodeImage（带缓存，对齐 v2 MR!407）。
  // svgConfig 支持：
  //   - 字符串: 'M12 2L1 21...'（单条 path）
  //   - 对象: { path, color?, width?, height?, fillRule? }，path 可为字符串或 [{d, fill?}]
  //   - 数组: [{d, fill?}, ...]，等价于 { path: [...] }
  private buildInlineSvgImage(svgConfig: any): NodeImage | null {
    if (!svgConfig) {
      return null;
    }
    // 归一化到 registerImages 单项的形态
    let normalized: { path: any; color?: string; width?: number; height?: number; fillRule?: string };
    if (typeof svgConfig === 'string') {
      normalized = { path: svgConfig };
    } else if (Array.isArray(svgConfig)) {
      normalized = { path: svgConfig };
    } else if (typeof svgConfig === 'object' && svgConfig.path !== undefined) {
      normalized = svgConfig;
    } else {
      return null;
    }
    // 用序列化后的配置做 cache key，相同配置只构造一次
    let cacheKey: string;
    try {
      cacheKey = JSON.stringify(normalized);
    } catch (e) {
      cacheKey = '';
    }
    if (cacheKey && this.inlineSvgCache[cacheKey]) {
      return this.inlineSvgCache[cacheKey];
    }
    const nodeImage = new NodeImage({
      path: normalized.path,
      color: normalized.color,
      width: normalized.width,
      height: normalized.height,
      fillRule: normalized.fillRule,
    });
    if (cacheKey) {
      this.inlineSvgCache[cacheKey] = nodeImage;
    }
    return nodeImage;
  }

  // 动态给节点新增一个卫星（对齐 v2 MR!407）
  public addAttachment(nodeId: string, attachment: any): boolean {
    const node = this.getElementById(nodeId);
    if (!node || !attachment) {
      return false;
    }
    const newAttachment = this.buildAttachment(attachment);
    if (!newAttachment) {
      return false;
    }
    // appendAttachment 内部会 dispatchPropertyChange('attachments') 触发重绘
    node.appendAttachment?.(newAttachment);
    return true;
  }

  // 动态删除节点上指定卫星（对齐 v2 MR!407）
  public removeAttachment(nodeId: string, attachmentId: string): boolean {
    const node = this.getElementById(nodeId);
    if (!node) {
      return false;
    }
    // removeAttachment 内部会 dispatchPropertyChange('attachments') 触发重绘
    const ok = node.removeAttachment?.(attachmentId);
    return !!ok;
  }

  // 更新卫星状态（对齐 v2 MR!407）
  public updateAttachmentStatus(nodeId: string, attachmentId: string, status): boolean {
    const node = this.getElementById(nodeId);
    if (!node) {
      return false;
    }
    const attachment = node.getAttachmentById?.(attachmentId);
    if (!attachment) {
      return false;
    }
    attachment.setStatus?.(status);
    // 手动触发节点重绘：Attachment 本身没接入事件总线，只能靠所属节点 update
    node.update?.();
    return true;
  }

  // 更新卫星 tooltip 数据（只影响下次 hover，无需重绘，对齐 v2 MR!407）
  public updateAttachmentTooltip(nodeId: string, attachmentId: string, tooltip: any): boolean {
    const node = this.getElementById(nodeId);
    if (!node) {
      return false;
    }
    const attachment = node.getAttachmentById?.(attachmentId);
    if (!attachment) {
      return false;
    }
    attachment.setTooltip?.(tooltip);
    return true;
  }

  public updatePipelineSetting() {
    const linkObj = this.optionManager.getFromOption('link', {});
    const settings = JSON.parse(JSON.stringify(linkObj));
    const offsetValue = getByPath(settings, ['curve', 'offset', 'value']);
    const offsetMax = convertToNum(getByPath(settings, ['curve', 'offset', 'max']));
    const linkSettings: any = clone(linkObj, true);
    if (isPercent(offsetValue)) {
      setByPath(linkSettings, ['curve', 'offset', 'percent'], offsetValue);
    } else if (isNum(offsetValue)) {
      setByPath(linkSettings, ['curve', 'offset', 'value'], convertToNum(offsetValue));
    }
    if (isNum(offsetMax)) {
      setByPath(linkSettings, ['curve', 'offset', 'max'], offsetMax);
    }
    this.lineSetting = linkSettings;
  }

  /**
   * 更新链路
   * @param els 支持单个链路或数组
   */
  public updateLink(els: any[]) {
    if (Array.isArray(els)) {
      els.forEach((element) => {
        this.updateElement(element, 'edges');
      });
    } else {
      this.updateElement(els, 'edges');
    }
    // 添加之后，根据zIndex排序
    this.extendParam?.dataContainer?.sortPipeline();
  }


  private removeRelationBundleLink(linkId, fromId, toId) {
    if (fromId && toId) {
      const fromPipeline = this.getElementById(fromId);
      if (fromPipeline) {
        fromPipeline.deleteBundleLink(linkId);
      }
      const toPipeline = this.getElementById(toId);
      if (toPipeline) {
        toPipeline.deleteBundleLink(linkId);
      }
    }
  }

  public getLinkSettings() {
    return this.lineSetting;
  }

  private addRelationToLinkMap(linkId, fromId, toId) {
    if (linkId && fromId && toId) {
      const [bigId, smallId] = toId > fromId ? [toId, fromId] : [fromId, toId];
      let array = getByPath(this.linkMap, [bigId, smallId]);
      if (!array) {
        array = [];
        setByPath(this.linkMap, [bigId, smallId], array);
      }
      addIfAbsent(array, linkId);
    }
  }

  private removeRelationFromLinkMap(linkId, fromId, toId) {
    if (linkId && fromId && toId) {
      const [bigId, smallId] = toId > fromId ? [toId, fromId] : [fromId, toId];
      const array = getByPath(this.linkMap, [bigId, smallId]);
      if (array instanceof Array) {
        const index = array.indexOf(linkId);
        if (index >= 0) {
          array.splice(index, 1);
        }
      }
    }
  }

  private removeRelationFromLinkMapByNodeId(nodeId) {
    // fix me
    const pathArray = [];

    if (this.linkMap) {
      Object.keys(this.linkMap).forEach((bigId) => {
        const firstFloor = this.linkMap[bigId];
        if (nodeId === bigId) {
          pathArray.push([bigId]);
        } else if (firstFloor) {
          Object.keys(firstFloor).forEach((smallId) => {
            if (nodeId === smallId) {
              pathArray.push([bigId, smallId]);
            }
          });
        }
      });
    }
    pathArray.forEach((path: Array<string>) => {
      if (path.length === 1) {
        delete this.linkMap[path[0]];
      } else if (path.length === 2) {
        const prePath = path.slice(0, path.length - 1);
        const target = getByPath(this.linkMap, prePath);
        if (target) {
          delete target[path[path.length - 1]];
        }
      }
    });
  }

  public classify() {
    const dataContainer: DataContainer = this.extendParam?.dataContainer;
    const map = {};
    if (dataContainer) {
      dataContainer.getPipelines().forEach((pipe) => {
        if (pipe instanceof TopoLink) {
          const linkId = pipe.getId();
          const fromId = pipe.fromNode.id;
          const toId = pipe.toNode.id;
          const [bigId, smallId] = toId > fromId ? [toId, fromId] : [fromId, toId];
          const canShow = (pipe.fromNode.isVisible() && pipe.toNode.isVisible()) || pipe.isVisible();
          if (bigId && smallId && bigId !== smallId && canShow) {
            let array = getByPath(map, [bigId, smallId]);
            if (!array) {
              array = [];
              setByPath(map, [bigId, smallId], array);
            }
            addIfAbsent(array, linkId);
          }
        }
      });
    }
    this.linkMap = map;
  }

  private createElement(element: any = {}, notFire) {
    const { data = {}, style = {} } = element;
    switch (element.group) {
      case 'nodes':
        this.createNode(element, notFire);
        break;

      case 'groups':
        this.createNode(element, notFire);
        break;
      case 'edges':
        const fromNode = this.extendParam?.dataContainer?.getPipelineById(element.data?.source);
        const toNode = this.extendParam?.dataContainer?.getPipelineById(element.data?.target);
        if (!fromNode || !toNode) {
          return;
        }
        const link = new TopoLink(data.id, this.eventHandler);
        link.setNetworkManager(this);
        link.setAnimationManager(this.extendParam.animationManager);
        link.setName(data.id || '', notFire);
        link.setLabel(data.name || '');
        link.setData(data);
        link.setFromNode(fromNode);
        // 创建链路时也应用 link.textStyle（对齐 v2 68662598）
        const linkLabelStyle = this.optionManager.getFromOption('link.textStyle');
        linkLabelStyle && link.setLabelStyle(linkLabelStyle);
        // 设置节点关联的链路
        fromNode?.settBundleLink?.(data?.id, 'fromNode');
        link.setToNode(toNode);
        if (!fromNode?.isVisible?.() || !fromNode?.isVisible?.()) {
          link.setVisible(false);
        }
        // 设置节点关联的链路
        toNode?.settBundleLink?.(data.id, 'toNode');
        link.setZIndex(0, notFire);
        link.setLabelRotate(style.rotate);
        const linkColor = style.color;
        linkColor && link.setColor(linkColor);
        const linkWidth = style.width;
        if (linkWidth) {
          link.width = linkWidth;
        }
        if (style.lineDash) {
          link.setLineDash(style.lineDash);
        }
        // link.setColor('#')
        const curveStyle = style.curveStyle || this.optionManager.getFromOption('link.curveStyle', 'straight');
        link.setStyle('edgeType', curveStyle);
        // 对齐 v2 383dcaa2：visio/taxi 链路新增三个样式字段
        // - cornerRadius：控制拐角圆角（visio 且 >0 时使用二次贝塞尔圆角折线）
        // - portGap：多条链路同侧出线时的端口分散间距（默认 12）
        // - overlapShrinkStep：水平段重叠时"从中间开始依次渐短"的步长（默认 8）
        if (style.cornerRadius !== undefined) {
          link.setStyle('cornerRadius', style.cornerRadius);
        }
        if (isNum(style.portGap)) {
          link.setStyle('portGap', style.portGap);
        }
        if (isNum(style.overlapShrinkStep)) {
          link.setStyle('overlapShrinkStep', style.overlapShrinkStep);
        }
        const slotDistance = style.slotDistance || this.optionManager.getFromOption('link.slotDistance', 20);
        link.setStyle('slotDistance', slotDistance);
        const escapeDistance = style.escapeDistance || this.optionManager.getFromOption('link.escapeDistance', 10);
        link.setStyle('escapeDistance', escapeDistance);
        link.showAnimation(data.animation === true);
        const attachments = element.attachments;
        const linkAttachments = [];
        quicklyForEach(attachments, (attachment) => {
          if (attachment.image && this.imageMap[attachment.image]) {
            linkAttachments.push({ image: this.imageMap[attachment.image] });
          } else if (attachment.imageBase64 && this.base64ImageMap[attachment.id]) {
            linkAttachments.push({ ...attachment, ...this.base64ImageMap[attachment.id] });
          }
        });
        link.addAttachments(linkAttachments);
        const linkProperty = element.property;
        if (linkProperty) {
          link.properties = linkProperty;
        }
        // node.setColor("#228B22");
        this.extendParam?.dataContainer?.addPipeline(link);
        break;
      default:
        break;
    }
  }

  public initListener(dependency: Dependency) {
    dependency.effect('NetworkManager_initListener', () => {
      if (!this.eventHandler) {
        return;
      }

      const array: Array<{ eventName: string; listener: any }> = [];
      array.push({ eventName: 'mousedown', listener: this.onMouseDown });
      array.push({ eventName: 'mousemove', listener: this.scrollView.onMouseMove });
      // 移动端触摸拖拽：touchmove 单独派发，避免走 mousemove 触发 hover/tooltip
      array.push({ eventName: 'touchmove', listener: this.scrollView.onMouseMove });
      array.push({ eventName: 'mouseup', listener: this.scrollView.onMouseUp });
      array.push({ eventName: 'mousewheel', listener: this.scrollView.onMouseWheel });
      array.forEach((item) => {
        this.eventHandler.registerListener(item.eventName, item.listener);
      });
      // 移动端触摸事件：touchstart/touchmove 单独派发，拖拽复用 mousedown/mouseup/touchmove 链路
      const container = this.extendParam?.container;
      const touchListeners = [
        { eventName: 'touchstart', listener: this.eventHandler.touchstartListener },
        { eventName: 'touchmove', listener: this.eventHandler.touchmoveListener },
        { eventName: 'touchend', listener: this.eventHandler.touchendListener },
        { eventName: 'touchcancel', listener: this.eventHandler.touchcancelListener },
      ];
      const registeredTouchListeners: Array<{ eventName: string; listener: any }> = [];
      const previousTouchAction = container?.style?.touchAction;
      if (container) {
        if (container.style) {
          container.style.touchAction = 'none';
        }
        touchListeners.forEach((item) => {
          if (typeof item.listener === 'function') {
            addEventListenerWrapper(container, item.eventName, item.listener);
            registeredTouchListeners.push(item);
          }
        });
      }
      return () => {
        array.forEach((item) => {
          this.eventHandler.unRegisterListener(item.eventName, item.listener);
        });
        registeredTouchListeners.forEach((item) => {
          removeEventListenerWrapper(container, item.eventName, item.listener);
        });
        if (container?.style) {
          container.style.touchAction = previousTouchAction ?? '';
        }
      };
    }, [this.eventHandler]);
  }


  private onMouseUp(event?: { preventDefault?: () => void }) {
    // preventDefault 从 onMouseDown 移到这里（对齐 v2 MR!359）：
    // 在 mousedown 阶段阻止默认行为会连带压掉原生 click 的产生链路，
    // 而 click 现已改为在 mouseup 中按阈值合成，故改到 mouseup 阻止即可。
    event?.preventDefault?.();
    if (this.dragInfo.status === dragStatus.DRAGGING) {
      this.dragInfo.status = dragStatus.IDLE;
    }
    if (!this.extendParam) {
      return;
    }
    const { container } = this.extendParam;
    this.dragInfo.dragTarget = null;
    this.dragInfo.lastEvtPos = null;
    if (!container) {
      return;
    }
    this.eventHandler.unRegisterListener('mouseup', this.onMouseUp);
    this.eventHandler.unRegisterListener('mousemove', this.onMouseMove);
    this.eventHandler.unRegisterListener('touchmove', this.onMouseMove);
  }

  private onMouseMove(event: { offsetX: any; layerX: any; offsetY: any; layerY: any; preventDefault: any }) {
    event.preventDefault();
    const pos = getEventPosition(event);
    const canvasPosition = this.scrollView.getPositionFromCanvas(pos);
    if (this.dragInfo.status === dragStatus.DRAG_START
      && (!this.dragInfo.lastEvtPos || distance(canvasPosition, this.dragInfo.lastEvtPos))) {
      this.dragInfo.status = dragStatus.DRAGGING;
    } else if (this.dragInfo.status === dragStatus.DRAGGING) {
      const node: TopoNode = this.getElementById(this.dragInfo.dragTarget?.id) as TopoNode;
      if (node) {
        const data = node.getData();
        if (data.grabbable !== false) {
          node.setLocation(canvasPosition);
          const locationChanged = this.optionManager.getFromOption('hooks.locationChanged');
          locationChanged?.([node]);
          const hideScroll = this.optionManager.getFromOption('hideScroll');
          if (hideScroll !== true) {
            changeViewRect(this.scrollView, node);
            this.birdEye.update();
          }
        }
      }
    }
  }
  private onMouseDown(event: { offsetX: any; layerX: any; offsetY: any; layerY: any; preventDefault: any; pointerType?: string; type?: string; originalEvent?: { type?: string } }) {
    // 此处不再 preventDefault（对齐 v2 MR!359），已移到 onMouseUp
    const pipelines = this.extendParam.dataContainer.pipelines;
    const { container } = this.extendParam;
    if (!container) {
      return;
    }
    const pos = getEventPosition(event);
    const canvasPosition = this.scrollView.getPositionFromCanvas(pos);
    const inScrollbar = this.scrollView.inScrollBarRect(pos);
    // 触摸拖拽时监听 touchmove，鼠标拖拽仍监听 mousemove
    const isTouch = event.pointerType === 'touch'
      || event.type?.startsWith('touch')
      || event.originalEvent?.type?.startsWith('touch');
    const moveEventName = isTouch ? 'touchmove' : 'mousemove';
    let count = 0;
    !inScrollbar && pipelines.forEach((els) => {
      if (!(els instanceof TopoNode)) {
        return;
      }
      if (isInRect(els.getRect(), canvasPosition.x, canvasPosition.y)) {
        // 记录选中的对象并修改拖拽的状态
        this.dragInfo.dragTarget = copy(els, isObj);
        this.dragInfo.status = dragStatus.DRAG_START;
        // 记录mouse开始的坐标
        this.dragInfo.lastEvtPos = canvasPosition;
        els.setSelected(true);
        this.eventHandler.registerListener('mouseup', this.onMouseUp);
        this.eventHandler.registerListener(moveEventName, this.onMouseMove);
        count = count + 1;
      } else {
        els.setSelected(false);
      }
    });
    if (count == 0) {
      this.scrollView.canDragView = function () {
        return true;
      };
    } else {
      this.scrollView.canDragView = function () {
        return false;
      };
    }
    this.scrollView.onMouseDown(event);
  }
}
