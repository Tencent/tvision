// 对齐 v2 1060ee2f（feat: 当tooltip支持排序的情况下，支持左右自动调整位置，防止超出边界）。
// 与 v2 原文一致：CSS border 三角箭头生成与定位。

export type ArrowDirection = 'up' | 'down';

/** 标记属性，便于查找/清理箭头元素 */
export const ARROW_DATA_ROLE = 'tvision-tooltip-arrow';

/** 箭头基座叠进浮层的像素数，用于用填充色盖住浮层边框，实现一体化（无底边横线） */
const ARROW_OVERLAP = 1;

/**
 * 生成 tooltip 指示箭头（CSS border 三角）。
 * 采用「边框三角 + 填充三角」双层叠加提供两条斜边描边；
 * 同时让三角基座向浮层内部叠进 ARROW_OVERLAP 像素，用填充色盖住浮层边框，
 * 使箭头与浮层背景/边框连为一体，底边不出现割裂横线。
 * 返回的元素默认未定位，需由 positionArrow 设置水平偏移。
 */
export function createTooltipArrow(params: {
  size: number;
  color: string;
  borderColor?: string;
  direction: ArrowDirection;
}): HTMLElement {
  const { size, color, direction, borderColor = '#cccccc' } = params;

  const wrapper = document.createElement('div');
  wrapper.setAttribute('data-role', ARROW_DATA_ROLE);
  wrapper.style.position = 'absolute';
  wrapper.style.width = '0';
  wrapper.style.height = '0';
  wrapper.style.pointerEvents = 'none';
  wrapper.style.zIndex = '1';

  const borderTriangle = document.createElement('div');
  const fillTriangle = document.createElement('div');
  [borderTriangle, fillTriangle].forEach((el) => {
    el.style.position = 'absolute';
    el.style.width = '0';
    el.style.height = '0';
  });

  const outer = size + 1;
  // 基座相对浮层边缘的位置：负值表示突出到浮层外，叠进量让基座落到浮层内部
  const fillEdge = ARROW_OVERLAP - size;
  const borderEdge = ARROW_OVERLAP - outer;

  if (direction === 'up') {
    // 浮层在锚点下方，箭头位于浮层顶边、朝上；基座向下叠进浮层
    wrapper.style.top = '0';

    borderTriangle.style.top = `${borderEdge}px`;
    borderTriangle.style.marginLeft = `${-outer}px`;
    borderTriangle.style.borderLeft = `${outer}px solid transparent`;
    borderTriangle.style.borderRight = `${outer}px solid transparent`;
    borderTriangle.style.borderBottom = `${outer}px solid ${borderColor}`;

    fillTriangle.style.top = `${fillEdge}px`;
    fillTriangle.style.marginLeft = `${-size}px`;
    fillTriangle.style.borderLeft = `${size}px solid transparent`;
    fillTriangle.style.borderRight = `${size}px solid transparent`;
    fillTriangle.style.borderBottom = `${size}px solid ${color}`;
  } else {
    // 浮层在锚点上方，箭头位于浮层底边、朝下；基座向上叠进浮层
    wrapper.style.bottom = '0';

    borderTriangle.style.bottom = `${borderEdge}px`;
    borderTriangle.style.marginLeft = `${-outer}px`;
    borderTriangle.style.borderLeft = `${outer}px solid transparent`;
    borderTriangle.style.borderRight = `${outer}px solid transparent`;
    borderTriangle.style.borderTop = `${outer}px solid ${borderColor}`;

    fillTriangle.style.bottom = `${fillEdge}px`;
    fillTriangle.style.marginLeft = `${-size}px`;
    fillTriangle.style.borderLeft = `${size}px solid transparent`;
    fillTriangle.style.borderRight = `${size}px solid transparent`;
    fillTriangle.style.borderTop = `${size}px solid ${color}`;
  }

  // 填充三角在描边三角之上，盖住基座横线，仅保留两条斜边描边
  wrapper.appendChild(borderTriangle);
  wrapper.appendChild(fillTriangle);
  return wrapper;
}

/** 设置箭头箭尖相对浮层左边缘的水平位置 */
export function positionArrow(arrowEl: HTMLElement, offsetLeft: number): void {
  arrowEl.style.left = `${offsetLeft}px`;
}
