/**
 * 鸟瞰图工具方法
 */
import ScrollView from '../../../view/scrollView';
import {
  equalRect,
  unionRect,
} from '../../../utils/commonUtil';

/**
 * 创建鸟瞰图的canvas
 */
export function createCanvas() {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'absolute';
  canvas.style.left = '0px';
  canvas.style.top = '0px';
  return canvas;
}
/**
 * 创建鸟瞰图的canvas所在的容器。
 * isDark：dark 主题下容器边框/背景用深色配色（对齐 v2 c7425648「topo图dark主题适配」）
 */
export function createOverviewContainer(width, height, isDark) {
  const div = document.createElement('div');
  setStyle(div, {
    position: 'absolute',
    bottom: '5px',
    left: '5px',
    height: `${height}px`,
    width: `${width}px`,
    whiteSpace: 'nowrap',
    display: 'none',
    opacity: 1,
    border: isDark ? '1px solid #2C2C2C' : '1px solid #E6E9EF',
    background: isDark ? '#2C2C2C' : '#F7F8FB',
    transition: 'left 0.4s cubic-bezier(0.23, 1, 0.32, 1), top 0.2s cubic-bezier(0.23, 1, 0.32, 1)',
    cursor: 'default',
  });
  return div;
}

/**
 * 鸟瞰图拖拽或者点击的响应事件
 */
export function changeViewRect(scrollView: ScrollView, rect, centerPoint) {
  const innerViewRect = scrollView.getInnerViewRect();
  const unitRectNew = unionRect(rect, innerViewRect);
  if (!equalRect(unitRectNew, innerViewRect)) {
    // eslint-disable-next-line no-param-reassign
    scrollView.setInnerViewRect(unitRectNew);
    scrollView.setViewCenter(centerPoint);
    scrollView.notifyChange();
  }
}
/**
 *  动态修改样式，用于设置容器的样式
 * @param dom div元素
 * @param objmap 样式
 */
function setStyle(dom: any, objmap) {
  // deprecate
  if (dom) {
    for (const id of Object.keys(objmap)) {
      // eslint-disable-next-line no-param-reassign
      dom.style[id] = objmap[id];
    }
  }
}
