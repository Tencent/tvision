export enum Alpha {
  // 不透明
  OPACITY = 1,
  ALPHA_LEVEL_1 = 0.3,
  ALPHA_LEVEL_2 = 0.1,
}

/**
 * topo元素尺寸枚举
 */
export enum NodeSize {
  // 最小高度
  MIN_HEIGHT = 2,
  // 最小宽度
  MIN_WIDTH = 2,
  // 最大高度
  MAX_HEIGHT = 120,
  // 最大宽度
  MAX_WIDTH = 120,
  // 默认宽度
  DEFAULT_WIDTH = 60,
  // 默认高度
  DEFAULT_HEIGHT = 60,
}

/**
 * 拖动状态枚举
 */
export const dragStatus = {
  IDLE: 0,
  DRAG_START: 1,
  DRAGGING: 2,
};

/**
 * topo元素边框类型
 */
export const nodeShape = {
  // 圆角矩形
  ROUNDED_RECTANGLE: 'rounded-rectangle',
  // 矩形
  RECTANGLE: 'rectangle',
  // 多边形形
  POLYGON: 'polygon',
};

// 连线命中检测的默认额外宽度(px)，用于扩大 hover/点击的可交互区域（对齐 v2 MR!407）
export const DEFAULT_LINE_APPEND_WIDTH = 10;
