import type { Chart } from 'tvision-charts'
import type { ChartOption } from 'tvision-charts/dist/types/export/options'

type Options = Record<string, unknown>

export interface ChartDemoReplay {
  options: Partial<ChartOption>
  draw?: (chart: Chart) => void | Promise<void>
}

interface DemoConfig {
  loadOptions?: (signal: AbortSignal, options: Options) => Options | null | Promise<Options | null>
  draw?: ChartDemoReplay['draw']
}

export async function replayDemo (
  demo: { loadConfig: () => Promise<DemoConfig> } | undefined,
  options: Options,
  signal: AbortSignal
): Promise<ChartDemoReplay> {
  // 完整分享链接在当前站点没有对应示例时，仍可直接预览配置。
  const { loadOptions, draw } = await demo?.loadConfig() ?? {}
  signal.throwIfAborted()
  const prepared = loadOptions ? await loadOptions(signal, options) : options
  signal.throwIfAborted()
  if (!prepared) throw new Error('无法加载示例数据。')
  return { options: prepared, draw }
}
