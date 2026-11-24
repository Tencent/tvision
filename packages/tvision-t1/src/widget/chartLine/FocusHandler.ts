/**
 * ChartLine 的 series.emphasis.focus === 'series' 联动淡化处理。
 *
 * 从 chart-core 下沉，沿用 TooltipHandler 的导出函数模式：
 * core 只保留通用的 hover 总线（legendHoverAction / lineHoverAction / handleSeriesFocusHover），
 * ChartLine 内部字段（focus / baseLineOpacity / applyFocusFactor）全部在本文件内处理，
 * 避免 core 对 widget 内部结构的 instanceof 依赖继续扩散。
 */
import ChartLine from './chartLine';
import PrimitivePoint from '../../interface/PrimitivePoint';
import { pointInChartLine } from './TooltipHandler';

/**
 * option.series 中是否存在 emphasis.focus === 'series' 的系列。
 * 直接读 option 判定，与 ChartLine.focus 的赋值链路一致（chartLineComponent.setFocus）。
 */
export function hasSeriesEmphasisFocus(optionManager: any): boolean {
  const series = optionManager?.getFromOption?.('series');
  if (!series) return false;
  if (Array.isArray(series)) {
    for (let i = 0; i < series.length; i++) {
      if (series[i]?.emphasis?.focus === 'series') return true;
    }
    return false;
  }
  return series?.emphasis?.focus === 'series';
}

/**
 * series-line.emphasis.focus === 'series' 的联动淡化。
 * 效果：命中者 opacity=baseLineOpacity，其它 focus='series' 的折线 opacity=baseLineOpacity×0.15。
 *
 * 性能收口（§6-P2-12）：
 * - 只对真正变化的 focus 折线做 clearRect + 重画
 * - 透明度变化不改变 pipeline 的 rect，脏矩形覆盖范围精确
 * 下一帧由 chartCore 已有的 needRefresh() 调度链触发（dataContainer.isDirty()）。
 */
export function applySeriesFocus(params: {
  optionManager: any;
  dataContainer: any;
  hoverName: string | null;
}): void {
  const { optionManager, dataContainer, hoverName } = params;
  if (!hasSeriesEmphasisFocus(optionManager)) return;
  const lines = dataContainer.getPipelines()
    .filter((p: any) => p instanceof ChartLine && p.getFocus?.() === 'series') as any[];
  if (!lines.length) return;
  lines.forEach((p) => {
    // P1-4：按因子应用（不覆盖 lineStyle.opacity 对应的 baseLineOpacity）
    // - 无 hover 或命中本系列 → factor=1，lineOpacity 复位到 baseLineOpacity
    // - 其它系列 → factor=0.15（对齐 ECharts blur 近似）
    const factor = !hoverName || p.name === hoverName ? 1 : 0.15;
    const expected = (p.baseLineOpacity ?? 1) * factor;
    if (p.lineOpacity === expected) return;
    p.applyFocusFactor(factor);
    // 入 middleLayer.dirtyList，下一帧走 Layer.drawInDirty 的脏矩形分支
    dataContainer.dirty(p);
  });
}

/**
 * 检测光标是否命中 focus='series' 的可见折线。
 * 命中返回其 name，未命中返回 null；由调用方丢给 lineHoverAction。
 */
export function detectSeriesFocusHover(
  pipelines: any[],
  ctx: CanvasRenderingContext2D,
  point: PrimitivePoint,
): string | null {
  for (let i = 0; i < pipelines.length; i++) {
    const p: any = pipelines[i];
    if (!(p instanceof ChartLine) || p.getFocus?.() !== 'series' || !p.isVisible?.()) continue;
    if (pointInChartLine(p, ctx, point, window.devicePixelRatio)) {
      return p.name ?? null;
    }
  }
  return null;
}
