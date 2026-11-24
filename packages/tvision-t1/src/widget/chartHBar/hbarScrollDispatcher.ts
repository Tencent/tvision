import { isInRect } from '../../utils/drawUtil';
import { getEventPosition } from '../../event/EventHandler';

export type HBarScrollEventType = 'wheel' | 'down' | 'move' | 'up' | 'leave';

/**
 * 分发 HBar 虚拟滚动事件（滚轮 / 滚动条拖拽）
 * 通过鸭子类型识别开启了虚拟滚动的 HBar pipeline（其 getScrollView 返回 ScrollView）
 *
 * 对齐 v2 b6a0e452「磁盘分区组件支持虚拟滚动」。与 v2 原文一致，未做改写：
 * 这里刻意用鸭子类型而不是 instanceof ChartHBar —— 调用方（chart-core）拿到的是
 * 流水线数组，若直接 import ChartHBar 会让 chart-core 依赖具体 widget 实现。
 *
 * @param pipelines 当前图表的所有 pipeline
 * @param type 事件类型：'wheel' | 'down' | 'move' | 'up'
 * @param event 原始鼠标事件
 * @returns 是否消费了该事件
 */
export function dispatchHBarScrollEvent(pipelines: any[], type: HBarScrollEventType, event): boolean {
  if (!pipelines || pipelines.length === 0) {
    return false;
  }
  let consumed = false;
  for (let i = 0; i < pipelines.length; i++) {
    const pipe: any = pipelines[i];
    // 鸭子类型判断：HBar 开启虚拟滚动后返回 ScrollView
    if (pipe && typeof pipe.getScrollView === 'function') {
      const scrollView = pipe.getScrollView();
      if (!scrollView) {
        continue;
      }
      const pos = getEventPosition(event);
      switch (type) {
        case 'wheel': {
          // 仅当鼠标在滚动区域内才消费
          const rect = scrollView.getRect?.();
          if (rect && pos && isInRect(rect, pos.x, pos.y)) {
            scrollView.onMouseWheel(event);
            consumed = true;
          }
          break;
        }
        case 'down':
          scrollView.onMouseDown(event);
          break;
        case 'move':
          scrollView.onMouseMove(event);
          // 更新滚动条悬停状态（用于 autoHide 显隐与 hover 变色）
          scrollView.updateScrollbarHover?.(pos);
          break;
        case 'up':
          scrollView.onMouseUp(event);
          break;
        case 'leave':
          // 鼠标移出图表：结束拖拽并清除悬停状态
          scrollView.onMouseUp(event);
          scrollView.clearScrollbarHover?.();
          break;
        default:
          break;
      }
    }
  }
  return consumed;
}
