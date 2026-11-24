/* eslint-disable max-len */
/**
 * 拓扑图对外接口
 * 包括添加节点和链路，注册svg图片，保存节点位置，删除节点，自动化布局等
 */

import { TextStyle } from '../common';

/** 卫星（Attachment）状态 */
export type AttachmentStatus = 'normal' | 'warning' | 'error' | 'disabled';

/**
 * 卫星相对节点的方位布局。
 * ⚠️ 注意：left / right 的语义与直觉相反（对齐 v2 既有行为，向后兼容），
 * 实际映射关系如下：
 * - `top`    → 卫星位于节点上方，水平居中
 * - `bottom` → 卫星位于节点下方，水平居中
 * - `left`   → 卫星位于节点【右侧】（沿节点右边缘外侧，缺省值）
 * - `right`  → 卫星位于节点【左侧】（沿节点左边缘外侧）
 * 如需更细的定位，配合 `position.offset` 微调。
 */
export type AttachmentLayout = 'top' | 'right' | 'bottom' | 'left';

/** 内联 SVG 的单个 path 段（对齐 v2 MR!407） */
export interface ISvgPathSegment {
  /** SVG path 指令 */
  d: string;
  /** 该段的填充色 */
  fill?: string;
  /** 该段的描边色 */
  stroke?: string;
}

/** 内联 SVG 配置（免注册），与 registerImages 单项同构（对齐 v2 MR!407） */
export interface IInlineSvg {
  /** SVG path，可为单条字符串或多段数组 */
  path: string | ISvgPathSegment[];
  /** 默认填充色 */
  color?: string;
  /** 图标宽度 */
  width?: number;
  /** 图标高度 */
  height?: number;
  /** 填充方式：evenodd 等 */
  fillRule?: string;
}

/** 节点/链路的卫星（Attachment）配置（对齐 v2 MR!407） */
export interface IAttachment {
  /** 卫星 id，全局唯一 */
  id: string;
  /** 图标的 id，对应 registerImages 注册的 id（image / svg / imageUrl 三选一） */
  image?: string;
  /** 内联 SVG（免注册），字符串 / 段数组 / 完整配置均可 */
  svg?: string | ISvgPathSegment[] | IInlineSvg;
  /** 通过 URL 异步加载的图片 */
  imageUrl?: string;
  /** 图标大小与节点大小一致 */
  imageStyle?: string;
  /** 卫星相对节点的位置 */
  position?: {
    /**
     * 方位布局。⚠️ left / right 语义与直觉相反（对齐 v2，向后兼容）：
     * left → 节点右侧，right → 节点左侧，top / bottom → 上 / 下居中。
     * 详见 {@link AttachmentLayout}。
     */
    layout?: AttachmentLayout;
    /** 位置微调偏移 */
    offset?: IPointer;
  };
  /** 卫星尺寸 */
  size?: { width: number; height: number };
  /** 卫星状态 */
  status?: AttachmentStatus;
  /** 卫星专属 tooltip 数据（透传给 tooltip.formatter） */
  tooltip?: { [key: string]: any };
  /** 卫星名称 */
  name?: string;
  /** 用户自定义属性 */
  property?: IAttribute;
}

export interface INetwork {
  /**
   * Add elements to the graph.
   * els 可以为对象或者数组
  * @example
   * 注册svg图片，添加节点和链路
   * ```js
   *        chart.network.registerImages([
   *         {
   *             id:'application',
   *             path:'M48.872727 446.836364C23.272727 446.836364 0 425.890909 0 397.963636v-349.090909C0 20.945455 20.945455 0 48.872727 0h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 446.836364c-25.6 0-48.872727-20.945455-48.872727-48.872728v-349.090909c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c27.927273 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091zM48.872727 1024C20.945455 1024 0 1003.054545 0 975.127273V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 1024c-25.6 0-48.872727-20.945455-48.872727-48.872727V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091z',
   *             color:'#AAAAAA',
   *
   *          },
   *         {
   *              id:'database',
   *              path:'M170.666667 798.464V262.101333C170.666667 235.178667 192.512 213.333333 219.434667 213.333333h585.130666C831.488 213.333333 853.333333 235.178667 853.333333 262.101333v536.362667c0 26.922667-21.845333 48.768-48.768 48.768H219.434667A48.768 48.768 0 0 1 170.666667 798.464z m48.768-146.261333v146.261333h585.130666v-146.261333H219.434667z m0-48.768h585.130666v-146.304H219.434667v146.304z m0-195.072h585.130666V262.101333H219.434667V408.32z m73.130666-97.493334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 1 1 0-48.768z m0 195.029334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 0 1 0-48.768z m0 195.072h97.536a24.362667 24.362667 0 0 1 0 48.725333H292.565333a24.362667 24.362667 0 0 1 0-48.725333z',
   *              color:'#AAAAAA',
   *          }
   *      ]);
   *      const nodeAndLink = [
   *          { group: 'nodes', data: { id: 'n0', name:'skywalking-watch', selectable: true, animation: false }, position: { x: 100, y: 100 }, style:{width:40, height:40, image:'application', color:'#D2514C', borer:2, imageStyle:'auto'} },
   *          { group: 'nodes', data: { id: 'n1', name:'skywalking-agent',  selectable:true }, position: { x: 300, y: 300 }, style:{width:60, height:60, image:'database', color:'#D2514C', border:2, imageStyle:'auto', background:{}} },
   *          { group: 'edges', data: { id: 'e0', source: 'n0', target: 'n1', selectable: true }, style:{ color:'#B22222', width:1}},
   *      ];
   *     chart.network.add(nodeAndLink);
   *
   * ```
   */
  add(els: ITopoNode[] | ITopoNode);

  /**
   * update elements to the graph.
   * els 可以为对象或者数组
   */
  updateNode(els: ITopoNode[]);
  /**
   * 注册svg图片
   * @param images 图表列表
   */
  registerImages(images: ISvgPath[]);

  /**
   * 保存节点位置
   */
  save();

  /**
   * 删除node或者link
   */
  remove(id: string);

  /**
   * 删除所有的node和link
   */
  removeAll();

  /**
   * 动态给指定节点追加一个卫星（对齐 v2 MR!407）
   * @param nodeId     节点 id
   * @param attachment 卫星配置
   * @returns 是否追加成功
   */
  addAttachment(nodeId: string, attachment: IAttachment): boolean;

  /**
   * 动态删除指定节点上的某个卫星（对齐 v2 MR!407）
   * @param nodeId       节点 id
   * @param attachmentId 卫星 id
   * @returns 是否删除成功（找不到时返回 false）
   */
  removeAttachment(nodeId: string, attachmentId: string): boolean;

  /**
   * 更新卫星状态（对齐 v2 MR!407）
   * @param nodeId       节点 id
   * @param attachmentId 卫星 id
   * @param status       目标状态
   * @returns 是否更新成功
   */
  updateAttachmentStatus(nodeId: string, attachmentId: string, status: AttachmentStatus): boolean;

  /**
   * 更新卫星 tooltip 数据（只影响下次 hover，不触发重绘，对齐 v2 MR!407）
   * @param nodeId       节点 id
   * @param attachmentId 卫星 id
   * @param tooltip      新的 tooltip 数据
   * @returns 是否更新成功
   */
  updateAttachmentTooltip(nodeId: string, attachmentId: string, tooltip: { [key: string]: any }): boolean;

  /**
   * 拓扑自动化布局
   * @example
   * 自动布局
   * ```js
   *
   *  chart.network.layout('dagre', {rankDir:'LR'}, {alignHCenter: false, alignVCenter: true});
   *
   * ```
   */
  layout(type: string, attribute: IAttribute, align: IAlign);

  /**
   * 释放内存
   */
  destroy();
}

export interface IAttribute {
  [key: string]: string,
}

export interface IAlign {
  alignHCenter: boolean,
  alignVCenter: boolean,
  onLayoutEnd: Function,
  scrollFixed?: boolean,
  centerPoint?: IPointer,
  focusNodeId?: string,
}

export interface ITopoNode {
  /** 拓扑节点类型*/
  group: 'nodes',
  /** 拓扑节点数据，id和name是必须输入的*/
  data: ITopoNodeData,
  /** 拓扑节点在画布中的位置 */
  position: IPointer,
  /** 拓扑节点的样式 */
  style: ITopoNodeStyle;
  /** 拓扑自定义labels */
  labels?: ITopoLabels[];
  /** 节点卫星列表（对齐 v2 MR!407） */
  attachments?: IAttachment[];
}

export interface ITopoLink {
  /** 拓扑链路类型 */
  group: 'edges',
  /** 拓扑链路数据，id,name, source和target是必须输入的*/
  data: ITopoLinkData,
  /** 拓扑链路的样式 */
  style: ITopoLinkStyle;
}

export interface ITopoNodeData {
  /** 拓扑对象id，需要保持全局唯一 */
  id: string,
  /** 拓扑节点名称 */
  name: string,
  /** 节点是否可选中，默认是true */
  selectable?: boolean,
  /** 节点是否展示动画 */
  animation?: boolean,
  /** 节点是否可拖拽 */
  grabbable?: boolean,
}

export interface IPointer {
  /** 画布的x轴坐标 */
  x: number,
  /** 画布的y轴坐标 */
  y: number
}
export interface ITopoNodeStyle {
  /** 节点的宽度 */
  width: number,
  /** 节点的高度 */
  height: number,
  /** 图标的id。对应 id通过registerImages函数注册到图表中 */
  image?: string,
  /** 图标的大小与节点大小一致 */
  imageStyle?: 'auto',
  /** 定制节点的背景 */
  background?: IAttribute,
  /** 节点的颜色 */
  color?: string,
  /** 节点的边框 */
  border?: number,
  /** 节点 hover 时的鼠标指针样式，对应 CSS cursor 取值（如 'pointer'、'crosshair'）。对齐 v2 MR!399 */
  cursor?: string,
  /** 用户自定义属性，点击或tooltip的时候可以获取到该属性 */
  property?: IAttribute,
}

export interface ITopoLinkData {
  /** 拓扑对象id，需要保持全局唯一 */
  id: string,
  /** 拓扑链路的名称 */
  name: string,
  /** 链路对应From节点的id */
  source: string,
  /** 链路对应To节点的id */
  target: string,
  /** 链路是否支持选中，默认为true */
  selectable?: boolean,
}

export interface ITopoLinkStyle {
  /** 链路的颜色 */
  color?: string,
  /** 链路的宽度 */
  width?: number,
  /** 用户自定义属性，点击或tooltip的时候可以获取到该属性 */
  property?: { [key: string]: string },
}

export interface ITopoLabels {
  /** 自定义label的文本 */
  text: string,
  /** 自定义label的样式 */
  textStyle?: TextStyle,
  /** 自定义label的颜色 */
  color?: string,
}

export interface ISvgPath {
  /** 注册图标的id，用户自定义。注册的多个图表的id需要全局唯一 */
  id: string,
  /** svg图标的path，如果svg有多个path需要合并在一起 */
  path: string,
  /** 注册图标的颜色 */
  color?: string,
  /** 图标的宽度 */
  width?: number,
  /** 图标的高度 */
  height?: number,
  /** 图标的填充方式：evenodd等 */
  fillRule?: string,
}
