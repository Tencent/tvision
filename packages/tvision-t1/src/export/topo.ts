/**
 * 拓扑图全局配置
 */

import { TextStyle } from './common';

/**
 * 拓扑节点配置
 */
export interface NodeOption {
  /** 配置节点label的最大长度。默认不限制长度 */
  maxLabelLen?: number,
  /** 是否隐藏label */
  hideLabel?: boolean,
  textStyle?: TextStyle;
}


/**
 * link.drawLabel 回调入参（对齐 v2 MR!371 feat/link-drawlabel）
 */
export interface LinkDrawLabelParam {
  /** 画布上下文，直接在其上绘制自定义 label */
  ctx: CanvasRenderingContext2D;
  /** label 锚点 = 连线中心点（画布坐标）。自环线/曲线各有取法，已由内部算好 */
  labelPoint: { x: number, y: number };
  /** 连线 id */
  id: string;
  /** 连线走向弧度，可用于让 label 随连线旋转。普通直线缺省 -PI/4 */
  angle: number;
}

/**
 * 拓扑链路配置
 */
export interface LinkOption {
  /** 配置链路label的最大长度。默认不限制长度 */
  maxLabelLen?: number,
  /** 是否隐藏label */
  hideLabel?: boolean,
  /** 链路类型定义 */
  curve?: LinkCurveOption,
  /**
   * 自定义渲染连线 label。传入后完全接管 label 绘制，内置文本渲染不再执行。
   *
   * 注意：它在内置的短路判断「之后」才执行，以下任一情况都不会被调用 ——
   * 该链路 `isShowLabel` 为 false、链路 label 为空串（即 edge 未配 `data.name`）、
   * 或 `link.hideLabel === true`。所以想画自定义 label，edge 仍需带 `name`。
   */
  drawLabel?: (param: LinkDrawLabelParam) => void,
}

/**
 * 拓扑hooks, 用于自定义节点的样式
 */
export interface HooksOption {
  draw: (ctx) => void;
  drawSelected?:  (ctx) => void;
  locationChanged?: (pipelines) => void;
}

/**
 * hover 联动配置（对齐 v2 MR!369 为 hoverToggle 补类型定义）
 *
 * 开启后，鼠标悬停节点/链路时会高亮其关联链路并播放蚂蚁线动画。
 *
 * 注意：此处只接受对象形式，不接受 `hoverToggle: true`。
 * 运行时是按 `hoverToggle.enable` 取值的，传布尔值会静默失效（不报错、功能不生效）。
 */
export interface HoverToggleOption {
  /** 是否开启 hover 联动动画。默认不开启 */
  enable?: boolean;
  /**
   * 蚂蚁线虚线样式，等价于 canvas 的 lineDash：
   * 数组元素依次为「实线像素、间隔像素」，如 `[4, 2]`。
   *
   * @defaultValue `[10, 5]`
   */
  dotted?: number[];
}


/**
 * 链路类型定义
 */
export interface LinkCurveOption {
  direction?: { x: 0, y: 1} & { x: 1, y: 0},
  // 曲线类型：二次贝塞尔曲线bazier， visio类型曲线
  type: string,
}

