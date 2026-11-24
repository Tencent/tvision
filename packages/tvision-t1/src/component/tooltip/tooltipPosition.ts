import { isNum } from '../../utils/commonUtil';

// 对齐 v2 1060ee2f（feat: 当tooltip支持排序的情况下，支持左右自动调整位置，防止超出边界）。
// 与 v2 原文一致：纯函数模块，不依赖 DOM。

/** tooltip 距视口边缘的安全间距 */
export const TOOLTIP_EDGE_MARGIN = 8;
/** 箭头默认尺寸（三角外接半宽） */
export const DEFAULT_ARROW_SIZE = 8;
/** 箭头默认填充色（浅色主题浮层背景） */
export const DEFAULT_ARROW_COLOR = '#ffffff';
/** 箭头默认边框色（浅色主题浮层边框） */
export const DEFAULT_ARROW_BORDER_COLOR = '#cccccc';
/** 箭头距浮层左右内边缘的最小留白 */
export const ARROW_EDGE_PADDING = 6;

export interface ArrowConfig {
  show: boolean;
  size: number;
  /** 用户通过 tooltip.arrow.color 显式指定的颜色；未指定时为 undefined，由主题背景色回落 */
  color?: string;
}

/**
 * 将 tooltip 的理想左边距收敛到视口范围内，保证水平方向内容完整可见。
 * 当浮层宽度加安全间距超过可用视口宽度时，优先保证左侧内容可见。
 */
export function clampTooltipLeft(params: {
  idealLeft: number;
  width: number;
  viewportLeft: number;
  viewportRight: number;
  margin: number;
}): number {
  const { idealLeft, width, viewportLeft, viewportRight, margin } = params;
  const minLeft = viewportLeft + margin;
  const maxLeft = viewportRight - width - margin;
  if (maxLeft <= minLeft) {
    // 浮层比可用视口还宽，左侧优先
    return minLeft;
  }
  if (idealLeft < minLeft) {
    return minLeft;
  }
  if (idealLeft > maxLeft) {
    return maxLeft;
  }
  return idealLeft;
}

/**
 * 计算箭头箭尖相对浮层左边缘的水平偏移，使其对准数据点锚点；
 * 并将偏移约束在浮层内部有效范围内（不越过圆角/边缘）。
 */
export function calcArrowOffset(params: {
  anchorPageX: number;
  finalLeft: number;
  width: number;
  arrowHalf: number;
  edgePadding: number;
}): number {
  const { anchorPageX, finalLeft, width, arrowHalf, edgePadding } = params;
  const raw = anchorPageX - finalLeft;
  const min = edgePadding + arrowHalf;
  const max = width - edgePadding - arrowHalf;
  if (max <= min) {
    return width / 2;
  }
  if (raw < min) {
    return min;
  }
  if (raw > max) {
    return max;
  }
  return raw;
}

/**
 * 解析 tooltip.arrow 配置：
 * - false 强制关闭
 * - true / 对象 开启（对象可定制 size / color）
 * - 未配置：仅在可进入表格模式（enterable + sortable）默认开启
 */
export function resolveArrowConfig(tooltipObject: any): ArrowConfig {
  const arrow = tooltipObject?.arrow;
  const isTableMode = tooltipObject?.enterable === true && tooltipObject?.sortable === true;
  let show = isTableMode;
  let size = DEFAULT_ARROW_SIZE;
  let color: string | undefined;

  if (arrow === false) {
    show = false;
  } else if (arrow === true) {
    show = true;
  } else if (arrow && typeof arrow === 'object') {
    show = true;
    if (isNum(arrow.size)) {
      size = arrow.size;
    }
    if (arrow.color) {
      color = arrow.color;
    }
  }

  return { show, size, color };
}

/**
 * 从 CSS border 简写（如 'solid 1px #252F3D'）中提取颜色。
 * 支持 #hex 与 rgb()/rgba() 两种写法，无法解析时返回 undefined。
 */
export function extractColorFromBorder(border?: string): string | undefined {
  if (!border || typeof border !== 'string') {
    return undefined;
  }
  const match = border.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/);
  return match ? match[0] : undefined;
}

/** 获取当前视口在页面坐标系下的左右边界 */
export function getViewportBounds(): { left: number; right: number } {
  const scrollX = (typeof window !== 'undefined'
    && (window.pageXOffset || document.documentElement.scrollLeft)) || 0;
  const clientWidth = (typeof document !== 'undefined' && document.documentElement.clientWidth)
    || (typeof window !== 'undefined' && window.innerWidth) || 0;
  return { left: scrollX, right: scrollX + clientWidth };
}
